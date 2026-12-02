import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { Firestore, getFirestore } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { Resend } from 'resend';

const REGION = 'europe-west8';
const STAFF_EMAILS = new Set(['giradischi666@gmail.com', 'mea.astra.ceramic@gmail.com']);
const STUDIO_LOCATION = 'Via Giuseppe Cei 23, 00176 Roma RM, Italia';
const DEFAULT_FROM_EMAIL = 'MEA ASTRA Studio <noreply@mea-astra.com>';

interface AdditionalLessonDate {
  dateIso: string;
  startTime: string;
  endTime: string;
}

interface BookingRecord {
  bookingCode: string;
  courseId: string;
  courseTitleIt?: string;
  courseTitleEn?: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  seats: number;
  totalEur: number;
  bookingStatus: string;
  paymentStatus: string;
  pieceStatus: string;
  allergies?: string;
  additionalDates?: AdditionalLessonDate[];
  lang?: 'it' | 'en';
  customer: {
    fullName: string;
    email: string;
    phone: string;
    notes?: string;
  };
}

function ensureAdminApp() {
  return getApps().length > 0 ? getApp() : initializeApp();
}

function getDbForEnv(envParam: unknown): Firestore {
  const app = ensureAdminApp();
  return envParam === 'dev' ? getFirestore(app, 'mea-astra-dev') : getFirestore(app);
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsLocalTimestamp(dateIso: string, timeHm: string): string {
  const d = dateIso.replace(/-/g, '');
  const t = timeHm.replace(/:/g, '').padEnd(4, '0');
  return `${d}T${t}00`;
}

function toIcsUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function buildVEvent(opts: {
  uid: string;
  summary: string;
  description: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  status?: string;
}): string {
  const stamp = toIcsUtcStamp(new Date());
  const dtStart = toIcsLocalTimestamp(opts.dateIso, opts.startTime);
  const dtEnd = toIcsLocalTimestamp(opts.dateIso, opts.endTime);

  return [
    'BEGIN:VEVENT',
    `UID:${opts.uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Europe/Rome:${dtStart}`,
    `DTEND;TZID=Europe/Rome:${dtEnd}`,
    `SUMMARY:${escapeIcsText(opts.summary)}`,
    `DESCRIPTION:${escapeIcsText(opts.description)}`,
    `LOCATION:${escapeIcsText(STUDIO_LOCATION)}`,
    `STATUS:${opts.status ?? 'CONFIRMED'}`,
    'END:VEVENT',
  ].join('\r\n');
}

function wrapCalendar(events: string[], calName: string): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MEA ASTRA//Pottery Studio Calendar//IT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
    'X-WR-TIMEZONE:Europe/Rome',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

function buildBookingIcs(booking: BookingRecord, bookingId: string): string {
  const title = booking.courseTitleIt || 'Corso di Ceramica MEA ASTRA';
  const desc = [
    `Codice: ${booking.bookingCode}`,
    `Partecipanti: ${booking.seats}`,
    `Allievo: ${booking.customer.fullName} (${booking.customer.phone})`,
    booking.allergies ? `Allergie/Intolleranze: ${booking.allergies}` : '',
    booking.customer.notes ? `Note: ${booking.customer.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const events: string[] = [
    buildVEvent({
      uid: `${bookingId}-main@mea-astra.com`,
      summary: `MEA ASTRA — ${title} (${booking.customer.fullName})`,
      description: desc,
      dateIso: booking.dateIso,
      startTime: booking.startTime,
      endTime: booking.endTime,
    }),
  ];

  (booking.additionalDates ?? []).forEach((extra, idx) => {
    events.push(
      buildVEvent({
        uid: `${bookingId}-pack-${idx + 2}@mea-astra.com`,
        summary: `MEA ASTRA — ${title} [Lezione ${idx + 2}] (${booking.customer.fullName})`,
        description: desc,
        dateIso: extra.dateIso,
        startTime: extra.startTime,
        endTime: extra.endTime,
      }),
    );
  });

  return wrapCalendar(events, `MEA ASTRA — ${title}`);
}

/**
 * Token-protected live iCal feed compatible with Apple Calendar & Google Calendar.
 */
export const icalFeed = onRequest({ region: REGION, cors: true }, async (req, res) => {
  try {
    const envParam = req.query['env'] === 'dev' ? 'dev' : 'prod';
    const token = typeof req.query['token'] === 'string' ? req.query['token'].trim() : '';

    if (!token) {
      res.status(401).send('Missing calendar token');
      return;
    }

    const db = getDbForEnv(envParam);
    const notifSnap = await db.doc('app_config/notifications').get();
    const expectedToken = notifSnap.exists ? notifSnap.get('icalFeedToken') : null;

    if (typeof expectedToken !== 'string' || expectedToken !== token) {
      res.status(401).send('Invalid calendar token');
      return;
    }

    const bookingsSnap = await db.collection('bookings').orderBy('dateIso', 'asc').get();
    const events: string[] = [];

    for (const docSnap of bookingsSnap.docs) {
      const b = docSnap.data() as BookingRecord;
      if (b.bookingStatus === 'cancelled') {
        continue;
      }
      const title = b.courseTitleIt || 'Corso MEA ASTRA';
      const desc = [
        `Codice: ${b.bookingCode}`,
        `Allievo: ${b.customer.fullName}`,
        `Tel: ${b.customer.phone} | Email: ${b.customer.email}`,
        `Posti: ${b.seats} | Totale: ${b.totalEur}€ (${b.paymentStatus})`,
        b.allergies ? `Allergie: ${b.allergies}` : '',
        b.customer.notes ? `Note: ${b.customer.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      events.push(
        buildVEvent({
          uid: `${docSnap.id}-main@mea-astra.com`,
          summary: `${title} · ${b.customer.fullName} (${b.seats}p)`,
          description: desc,
          dateIso: b.dateIso,
          startTime: b.startTime,
          endTime: b.endTime,
          status: b.bookingStatus === 'confirmed' ? 'CONFIRMED' : 'TENTATIVE',
        }),
      );

      (b.additionalDates ?? []).forEach((extra, idx) => {
        events.push(
          buildVEvent({
            uid: `${docSnap.id}-pack-${idx + 2}@mea-astra.com`,
            summary: `${title} [Lez. ${idx + 2}] · ${b.customer.fullName}`,
            description: desc,
            dateIso: extra.dateIso,
            startTime: extra.startTime,
            endTime: extra.endTime,
            status: 'CONFIRMED',
          }),
        );
      });
    }

    const calName = envParam === 'dev' ? 'MEA ASTRA Corsi (DEV)' : 'MEA ASTRA Corsi Studio Roma';
    const ics = wrapCalendar(events, calName);

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="mea-astra-corsi.ics"');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).send(ics);
  } catch (err) {
    console.error('icalFeed error:', err);
    res.status(500).send('Internal Server Error');
  }
});

/**
 * Sends transactional booking confirmation emails (client + configurable admin list)
 * via Resend with `.ics` calendar attachment.
 */
export const notifyBooking = onRequest({ region: REGION, cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    const body = (req.body ?? {}) as { env?: string; bookingId?: string };
    const envParam = body.env === 'dev' ? 'dev' : 'prod';
    const bookingId = typeof body.bookingId === 'string' ? body.bookingId.trim() : '';

    if (!bookingId) {
      res.status(400).json({ ok: false, error: 'Missing bookingId' });
      return;
    }

    const db = getDbForEnv(envParam);
    const [bookingSnap, notifSnap] = await Promise.all([
      db.doc(`bookings/${bookingId}`).get(),
      db.doc('app_config/notifications').get(),
    ]);

    if (!bookingSnap.exists) {
      res.status(404).json({ ok: false, error: 'Booking not found' });
      return;
    }

    const booking = bookingSnap.data() as BookingRecord;
    const resendApiKey = process.env['RESEND_API_KEY'];
    if (!resendApiKey) {
      res.status(200).json({
        ok: true,
        emailSent: false,
        reason: 'RESEND_API_KEY not configured yet',
      });
      return;
    }

    const rawAdmins = notifSnap.exists ? notifSnap.get('adminNotificationEmails') : null;
    const adminEmails: string[] = Array.isArray(rawAdmins)
      ? rawAdmins.filter((e): e is string => typeof e === 'string' && e.includes('@'))
      : ['mea.astra.ceramic@gmail.com'];

    if (adminEmails.length === 0) {
      adminEmails.push('mea.astra.ceramic@gmail.com');
    }

    const fromEmail =
      notifSnap.exists && typeof notifSnap.get('senderEmail') === 'string'
        ? (notifSnap.get('senderEmail') as string)
        : DEFAULT_FROM_EMAIL;

    const resend = new Resend(resendApiKey);
    const icsContent = buildBookingIcs(booking, bookingId);
    const attachment = {
      filename: `mea-astra-${booking.bookingCode}.ics`,
      content: Buffer.from(icsContent, 'utf-8').toString('base64'),
    };

    const isEn = booking.lang === 'en';
    const courseName = isEn
      ? booking.courseTitleEn || booking.courseTitleIt || 'Pottery Workshop'
      : booking.courseTitleIt || 'Corso di Ceramica';

    await resend.emails.send({
      from: fromEmail,
      to: [booking.customer.email],
      subject: isEn
        ? `MEA ASTRA — Booking received (${booking.bookingCode})`
        : `MEA ASTRA — Richiesta prenotazione ricevuta (${booking.bookingCode})`,
      html: `
        <div style="font-family:Helvetica,Arial,sans-serif;max-width:600px;color:#000000;border:1px solid #000000;padding:24px;">
          <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555555;">MEA ASTRA · ROMA</p>
          <h1 style="font-size:22px;margin:8px 0 16px;">${courseName}</h1>
          <p>${isEn ? `Hi ${booking.customer.fullName},` : `Ciao ${booking.customer.fullName},`}</p>
          <p>${
            isEn
              ? 'We have registered your booking request. Please find the calendar invite attached.'
              : 'Abbiamo registrato la tua richiesta di prenotazione. In allegato trovi il promemoria per Apple Calendar / Google Calendar.'
          }</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;background:#f3f3f3;">
            <tr><td style="padding:8px 12px;"><strong>Codice</strong></td><td style="padding:8px 12px;">${booking.bookingCode}</td></tr>
            <tr><td style="padding:8px 12px;"><strong>Data &amp; Ora</strong></td><td style="padding:8px 12px;">${booking.dateIso} · ${booking.startTime}–${booking.endTime}</td></tr>
            <tr><td style="padding:8px 12px;"><strong>Posti</strong></td><td style="padding:8px 12px;">${booking.seats}</td></tr>
            <tr><td style="padding:8px 12px;"><strong>Totale</strong></td><td style="padding:8px 12px;">${booking.totalEur} €</td></tr>
            <tr><td style="padding:8px 12px;"><strong>Studio</strong></td><td style="padding:8px 12px;">${STUDIO_LOCATION}</td></tr>
          </table>
          <p style="font-size:13px;color:#555555;">Instagram @mea.astra · WhatsApp +39 389 551 9583</p>
        </div>
      `,
      attachments: [attachment],
    });

    await resend.emails.send({
      from: fromEmail,
      to: adminEmails,
      subject: `[${envParam.toUpperCase()}] Nuova prenotazione ${booking.bookingCode} — ${courseName}`,
      html: `
        <div style="font-family:Helvetica,Arial,sans-serif;max-width:600px;color:#000000;border:1px solid #000000;padding:24px;">
          <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555555;">BACKOFFICE NOTIFICA (${envParam.toUpperCase()})</p>
          <h2 style="margin:8px 0;">${courseName} — ${booking.bookingCode}</h2>
          <p><strong>Allievo:</strong> ${booking.customer.fullName}<br/>
          <strong>Email:</strong> ${booking.customer.email}<br/>
          <strong>Telefono:</strong> ${booking.customer.phone}<br/>
          <strong>Data/Ora:</strong> ${booking.dateIso} · ${booking.startTime}–${booking.endTime}<br/>
          <strong>Posti:</strong> ${booking.seats} · <strong>Totale:</strong> ${booking.totalEur} €</p>
          ${booking.allergies ? `<p><strong>Allergie / Intolleranze:</strong> ${booking.allergies}</p>` : ''}
          ${booking.customer.notes ? `<p><strong>Note:</strong> ${booking.customer.notes}</p>` : ''}
        </div>
      `,
      attachments: [attachment],
    });

    res.status(200).json({ ok: true, emailSent: true });
  } catch (err) {
    console.error('notifyBooking error:', err);
    res.status(500).json({ ok: false, error: 'Failed to send booking notification' });
  }
});

/**
 * Staff-authenticated endpoint notifying a student via Resend that their ceramic piece
 * is "Pronto per il ritiro" at the Rome studio.
 */
export const notifyPiecePickup = onRequest({ region: REGION, cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    ensureAdminApp();
    const authHeader = req.headers.authorization ?? '';
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!idToken) {
      res.status(401).json({ ok: false, error: 'Missing Bearer token' });
      return;
    }

    const decoded = await getAuth().verifyIdToken(idToken);
    const email = (decoded.email ?? '').toLowerCase();
    if (!decoded.email_verified || !STAFF_EMAILS.has(email)) {
      res.status(403).json({ ok: false, error: 'Forbidden' });
      return;
    }

    const body = (req.body ?? {}) as { env?: string; bookingId?: string };
    const envParam = body.env === 'dev' ? 'dev' : 'prod';
    const bookingId = typeof body.bookingId === 'string' ? body.bookingId.trim() : '';
    if (!bookingId) {
      res.status(400).json({ ok: false, error: 'Missing bookingId' });
      return;
    }

    const db = getDbForEnv(envParam);
    const [bookingSnap, notifSnap] = await Promise.all([
      db.doc(`bookings/${bookingId}`).get(),
      db.doc('app_config/notifications').get(),
    ]);

    if (!bookingSnap.exists) {
      res.status(404).json({ ok: false, error: 'Booking not found' });
      return;
    }

    const booking = bookingSnap.data() as BookingRecord;
    const resendApiKey = process.env['RESEND_API_KEY'];
    if (!resendApiKey) {
      res.status(200).json({
        ok: true,
        emailSent: false,
        reason: 'RESEND_API_KEY not configured yet',
      });
      return;
    }

    const fromEmail =
      notifSnap.exists && typeof notifSnap.get('senderEmail') === 'string'
        ? (notifSnap.get('senderEmail') as string)
        : DEFAULT_FROM_EMAIL;

    const resend = new Resend(resendApiKey);
    const isEn = booking.lang === 'en';

    await resend.emails.send({
      from: fromEmail,
      to: [booking.customer.email],
      subject: isEn
        ? `MEA ASTRA — Your ceramic piece is ready for pickup (${booking.bookingCode})`
        : `MEA ASTRA — La tua ceramica è pronta per il ritiro! (${booking.bookingCode})`,
      html: `
        <div style="font-family:Helvetica,Arial,sans-serif;max-width:600px;color:#000000;border:1px solid #000000;padding:24px;">
          <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555555;">MEA ASTRA · ROMA</p>
          <h1 style="font-size:22px;margin:8px 0 16px;">${
            isEn ? 'Your ceramic piece is ready!' : 'La tua ceramica è pronta per il ritiro!'
          }</h1>
          <p>${isEn ? `Hi ${booking.customer.fullName},` : `Ciao ${booking.customer.fullName},`}</p>
          <p>${
            isEn
              ? 'Kiln firings are complete and your handmade piece is waiting for you at our studio in Rome. Reply on WhatsApp to arrange your pickup time.'
              : 'Le cotture sono terminate e il tuo pezzo fatto a mano ti aspetta in studio a Roma. Scrivici su WhatsApp al +39 389 551 9583 per concordare giorno e orario di ritiro.'
          }</p>
          <p><strong>Studio:</strong> ${STUDIO_LOCATION}</p>
        </div>
      `,
    });

    res.status(200).json({ ok: true, emailSent: true });
  } catch (err) {
    console.error('notifyPiecePickup error:', err);
    res.status(500).json({ ok: false, error: 'Failed to send pickup email' });
  }
});

async function assertStaffBearer(req: { headers: { authorization?: string } }): Promise<string | null> {
  ensureAdminApp();
  const authHeader = req.headers.authorization ?? '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) return null;
  const decoded = await getAuth().verifyIdToken(idToken);
  const email = (decoded.email ?? '').toLowerCase();
  return decoded.email_verified && STAFF_EMAILS.has(email) ? email : null;
}

/**
 * 1-click GDPR newsletter unsubscribe endpoint.
 */
export const unsubscribeNewsletter = onRequest({ region: REGION, cors: true }, async (req, res) => {
  try {
    const envParam = req.query['env'] === 'dev' ? 'dev' : 'prod';
    const token = typeof req.query['token'] === 'string' ? req.query['token'].trim() : '';
    if (!token) {
      res.status(400).send('<h1>MEA ASTRA</h1><p>Token non valido.</p>');
      return;
    }

    const db = getDbForEnv(envParam);
    const snap = await db
      .collection('newsletter_subscribers')
      .where('unsubscribeToken', '==', token)
      .limit(1)
      .get();

    if (snap.empty) {
      res.status(404).send('<h1>MEA ASTRA</h1><p>Iscrizione non trovata o link scaduto.</p>');
      return;
    }

    const docRef = snap.docs[0].ref;
    await docRef.update({
      status: 'unsubscribed',
      unsubscribedAt: new Date(),
    });

    res.status(200).send(`
      <!doctype html>
      <html lang="it">
        <body style="font-family:Helvetica,Arial,sans-serif;max-width:520px;margin:60px auto;padding:24px;border:1px solid #000000;color:#000000;">
          <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555;">MEA ASTRA · ROMA</p>
          <h1 style="font-size:22px;">Disiscrizione confermata</h1>
          <p>Il tuo indirizzo è stato rimosso dalla mailing list di MEA ASTRA. Non riceverai altre comunicazioni promozionali.</p>
          <a href="${envParam === 'dev' ? 'https://mea-astra-dev.web.app' : 'https://www.mea-astra.com'}" style="display:inline-block;margin-top:12px;padding:10px 18px;background:#000;color:#fff;text-decoration:none;">Torna al sito</a>
        </body>
      </html>
    `);
  } catch (err) {
    console.error('unsubscribeNewsletter error:', err);
    res.status(500).send('Errore interno.');
  }
});

/**
 * Staff-authenticated endpoint to send a Newsletter / Seasonal Promo campaign via Resend
 * with automatic 1-click unsubscribe footer.
 */
export const sendNewsletterCampaign = onRequest({ region: REGION, cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    const staff = await assertStaffBearer(req);
    if (!staff) {
      res.status(403).json({ ok: false, error: 'Forbidden' });
      return;
    }

    const body = (req.body ?? {}) as {
      env?: string;
      subject?: string;
      bodyText?: string;
      targetLang?: 'all' | 'it' | 'en';
      targetSource?: 'all' | 'standalone' | 'order' | 'course';
    };

    const envParam = body.env === 'dev' ? 'dev' : 'prod';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const bodyText = typeof body.bodyText === 'string' ? body.bodyText.trim() : '';

    if (!subject || !bodyText) {
      res.status(400).json({ ok: false, error: 'Oggetto e testo obbligatori' });
      return;
    }

    const db = getDbForEnv(envParam);
    const [subsSnap, notifSnap] = await Promise.all([
      db.collection('newsletter_subscribers').where('status', '==', 'subscribed').get(),
      db.doc('app_config/notifications').get(),
    ]);

    const targets = subsSnap.docs
      .map((d) => d.data() as { email: string; lang?: string; source?: string; unsubscribeToken?: string })
      .filter((s) => (body.targetLang && body.targetLang !== 'all' ? s.lang === body.targetLang : true))
      .filter((s) => (body.targetSource && body.targetSource !== 'all' ? s.source === body.targetSource : true));

    const resendApiKey = process.env['RESEND_API_KEY'];
    if (!resendApiKey) {
      res.status(200).json({
        ok: true,
        emailSent: false,
        recipientCount: targets.length,
        reason: 'RESEND_API_KEY not configured yet',
      });
      return;
    }

    const fromEmail =
      notifSnap.exists && typeof notifSnap.get('senderEmail') === 'string'
        ? (notifSnap.get('senderEmail') as string)
        : DEFAULT_FROM_EMAIL;
    const baseUrl = envParam === 'dev' ? 'https://mea-astra-dev.web.app' : 'https://www.mea-astra.com';
    const resend = new Resend(resendApiKey);
    const safeHtmlBody = bodyText.replace(/\r?\n/g, '<br/>');

    let sentCount = 0;
    for (const sub of targets) {
      const unsubUrl = `${baseUrl}/api/unsubscribe?env=${envParam}&token=${encodeURIComponent(sub.unsubscribeToken ?? '')}`;
      await resend.emails.send({
        from: fromEmail,
        to: [sub.email],
        subject,
        html: `
          <div style="font-family:Helvetica,Arial,sans-serif;max-width:600px;color:#000000;border:1px solid #000000;padding:24px;">
            <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555555;">MEA ASTRA · ROMA</p>
            <h1 style="font-size:22px;margin:8px 0 16px;">${subject}</h1>
            <div style="font-size:15px;line-height:1.6;">${safeHtmlBody}</div>
            <hr style="margin:24px 0;border:none;border-top:1px solid #e2e2dd;" />
            <p style="font-size:12px;color:#666666;">
              MEA ASTRA · Via Giuseppe Cei 23, Roma · <a href="${baseUrl}">${baseUrl}</a><br/>
              <a href="${unsubUrl}" style="color:#000000;">Disiscriviti dalla mailing list con 1 click</a>
            </p>
          </div>
        `,
      });
      sentCount += 1;
    }

    res.status(200).json({ ok: true, emailSent: true, recipientCount: sentCount });
  } catch (err) {
    console.error('sendNewsletterCampaign error:', err);
    res.status(500).json({ ok: false, error: 'Failed to send newsletter campaign' });
  }
});

/**
 * Staff-authenticated endpoint to email a customized Gift Card ticket draft via Resend.
 */
export const sendGiftCardTicket = onRequest({ region: REGION, cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    const staff = await assertStaffBearer(req);
    if (!staff) {
      res.status(403).json({ ok: false, error: 'Forbidden' });
      return;
    }

    const body = (req.body ?? {}) as { env?: string; giftCardId?: string; targetEmail?: string };
    const envParam = body.env === 'dev' ? 'dev' : 'prod';
    const giftCardId = typeof body.giftCardId === 'string' ? body.giftCardId.trim() : '';

    if (!giftCardId) {
      res.status(400).json({ ok: false, error: 'Missing giftCardId' });
      return;
    }

    const db = getDbForEnv(envParam);
    const [cardSnap, notifSnap] = await Promise.all([
      db.doc(`gift_cards/${giftCardId}`).get(),
      db.doc('app_config/notifications').get(),
    ]);

    if (!cardSnap.exists) {
      res.status(404).json({ ok: false, error: 'Gift Card not found' });
      return;
    }

    const card = cardSnap.data() as {
      code: string;
      experienceTitle: string;
      amountEur: number;
      recipientName: string;
      recipientEmail?: string;
      buyerEmail: string;
      ticketDraftText?: string;
    };

    const toEmail =
      (typeof body.targetEmail === 'string' && body.targetEmail.includes('@')
        ? body.targetEmail.trim()
        : card.recipientEmail && card.recipientEmail.includes('@')
          ? card.recipientEmail.trim()
          : card.buyerEmail);

    const resendApiKey = process.env['RESEND_API_KEY'];
    if (!resendApiKey) {
      res.status(200).json({
        ok: true,
        emailSent: false,
        targetEmail: toEmail,
        reason: 'RESEND_API_KEY not configured yet',
      });
      return;
    }

    const fromEmail =
      notifSnap.exists && typeof notifSnap.get('senderEmail') === 'string'
        ? (notifSnap.get('senderEmail') as string)
        : DEFAULT_FROM_EMAIL;
    const resend = new Resend(resendApiKey);
    const draftHtml = (card.ticketDraftText ?? `${card.experienceTitle} (${card.amountEur} €) — Codice: ${card.code}`).replace(
      /\r?\n/g,
      '<br/>',
    );

    await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      subject: `MEA ASTRA — Buono Regalo ${card.code} per ${card.recipientName}`,
      html: `
        <div style="font-family:Helvetica,Arial,sans-serif;max-width:600px;color:#000000;border:2px solid #000000;padding:28px;background:#ffffff;">
          <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555555;">MEA ASTRA · BUONO REGALO</p>
          <h1 style="font-size:24px;margin:8px 0 18px;">${card.experienceTitle}</h1>
          <div style="padding:18px;background:#f3f3f3;border:1px solid #000000;font-size:15px;line-height:1.6;">
            ${draftHtml}
          </div>
          <p style="margin-top:18px;font-size:13px;color:#555555;">
            Studio MEA ASTRA · Via Giuseppe Cei 23, Roma · WhatsApp +39 389 551 9583
          </p>
        </div>
      `,
    });

    await cardSnap.ref.update({
      status: 'sent',
      sentAt: new Date(),
    });

    res.status(200).json({ ok: true, emailSent: true, targetEmail: toEmail });
  } catch (err) {
    console.error('sendGiftCardTicket error:', err);
    res.status(500).json({ ok: false, error: 'Failed to send gift card email' });
  }
});

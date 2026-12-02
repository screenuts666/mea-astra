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

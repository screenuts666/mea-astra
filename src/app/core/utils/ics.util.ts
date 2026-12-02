import { BookingDoc } from '../models/courses.models';

const STUDIO_LOCATION = 'Via Giuseppe Cei 23, 00176 Roma RM, Italia';

function escapeIcs(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsLocal(dateIso: string, timeHm: string): string {
  const d = dateIso.replace(/-/g, '');
  const t = timeHm.replace(/:/g, '').padEnd(4, '0');
  return `${d}T${t}00`;
}

function toIcsUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function createVEvent(opts: {
  uid: string;
  summary: string;
  description: string;
  dateIso: string;
  startTime: string;
  endTime: string;
}): string {
  return [
    'BEGIN:VEVENT',
    `UID:${opts.uid}`,
    `DTSTAMP:${toIcsUtcStamp(new Date())}`,
    `DTSTART;TZID=Europe/Rome:${toIcsLocal(opts.dateIso, opts.startTime)}`,
    `DTEND;TZID=Europe/Rome:${toIcsLocal(opts.dateIso, opts.endTime)}`,
    `SUMMARY:${escapeIcs(opts.summary)}`,
    `DESCRIPTION:${escapeIcs(opts.description)}`,
    `LOCATION:${escapeIcs(STUDIO_LOCATION)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
  ].join('\r\n');
}

export function buildBookingIcs(input: {
  bookingCode: string;
  courseTitle: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  seats: number;
  customerName: string;
}): string {
  const event = createVEvent({
    uid: `${input.bookingCode}@mea-astra.com`,
    summary: `MEA ASTRA — ${input.courseTitle}`,
    description: `Prenotazione ${input.bookingCode}\nPartecipanti: ${input.seats}\nAllievo: ${input.customerName}\nStudio MEA ASTRA — WhatsApp +39 389 551 9583`,
    dateIso: input.dateIso,
    startTime: input.startTime,
    endTime: input.endTime,
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MEA ASTRA//Pottery Studio//IT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(`MEA ASTRA — ${input.courseTitle}`)}`,
    'X-WR-TIMEZONE:Europe/Rome',
    event,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function buildMultiBookingIcs(bookings: readonly BookingDoc[]): string {
  const events: string[] = [];

  for (const b of bookings) {
    if (b.bookingStatus === 'cancelled') continue;
    const desc = `Codice: ${b.bookingCode}\nAllievo: ${b.customer.fullName} (${b.customer.phone})\nPosti: ${b.seats}`;

    events.push(
      createVEvent({
        uid: `${b.id}-main@mea-astra.com`,
        summary: `${b.courseTitleIt} · ${b.customer.fullName} (${b.seats}p)`,
        description: desc,
        dateIso: b.dateIso,
        startTime: b.startTime,
        endTime: b.endTime,
      }),
    );

    b.additionalDates.forEach((extra, idx) => {
      events.push(
        createVEvent({
          uid: `${b.id}-pack-${idx + 2}@mea-astra.com`,
          summary: `${b.courseTitleIt} [Lez. ${idx + 2}] · ${b.customer.fullName}`,
          description: desc,
          dateIso: extra.dateIso,
          startTime: extra.startTime,
          endTime: extra.endTime,
        }),
      );
    });
  }

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MEA ASTRA//Backoffice Calendar Export//IT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:MEA ASTRA Corsi Studio Roma',
    'X-WR-TIMEZONE:Europe/Rome',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadIcsFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

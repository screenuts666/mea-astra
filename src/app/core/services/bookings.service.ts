import { Injectable, inject, signal } from '@angular/core';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { environment } from '../../../environments/environment';
import { AppLang } from '../i18n/translations';
import {
  AdditionalLessonDate,
  BookingCustomer,
  BookingDoc,
  BookingPaymentMethod,
  BookingPaymentStatus,
  BookingStatus,
  CourseDoc,
  CourseSlotDoc,
  PiecePickupStatus,
} from '../models/courses.models';
import { buildBookingIcs } from '../utils/ics.util';
import { CoursesService } from './courses.service';
import { FirebaseService } from './firebase.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CreateBookingResult {
  readonly ok: boolean;
  readonly bookingCode?: string;
  readonly totalEur?: number;
  readonly whatsappUrl?: string;
  readonly icsContent?: string;
  readonly icsFilename?: string;
  readonly emailDispatched?: boolean;
  readonly errorCode?: 'slot_full' | 'validation' | 'failed';
}

/**
 * Handles course bookings (atomic seat reservation transactions, Resend notifications,
 * .ics generation, and Backoffice "Pronto per il ritiro" student workflow).
 */
@Injectable({ providedIn: 'root' })
export class BookingsService {
  private readonly firebase = inject(FirebaseService);
  private readonly coursesService = inject(CoursesService);

  readonly bookings = signal<readonly BookingDoc[]>([]);
  readonly loading = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);

  async createBooking(input: {
    course: CourseDoc;
    slot: CourseSlotDoc;
    seats: number;
    paymentMethod: BookingPaymentMethod;
    allergies?: string;
    customer: BookingCustomer;
    newsletterOptIn: boolean;
    lang: AppLang;
  }): Promise<CreateBookingResult> {
    const email = input.customer.email.trim().toLowerCase();
    const fullName = input.customer.fullName.trim();
    const phone = input.customer.phone.trim();
    const seats = Math.max(1, Math.round(input.seats));

    if (fullName.length < 2 || !EMAIL_PATTERN.test(email) || phone.length < 6) {
      return { ok: false, errorCode: 'validation' };
    }

    this.submitting.set(true);
    try {
      const bookingCode = this.generateBookingCode();
      const totalEur = input.course.priceEur * seats;
      const newBookingRef = doc(collection(this.firebase.db, 'bookings'));

      await runTransaction(this.firebase.db, async (tx) => {
        const slotRef = doc(this.firebase.db, 'course_slots', input.slot.id);
        const slotSnap = await tx.get(slotRef);
        if (!slotSnap.exists()) {
          throw new Error('SLOT_UNAVAILABLE');
        }
        const sData = slotSnap.data();
        const status = sData['status'];
        const maxCap = typeof sData['maxCapacity'] === 'number' ? sData['maxCapacity'] : 0;
        const booked = typeof sData['bookedCount'] === 'number' ? sData['bookedCount'] : 0;

        if (status !== 'open' || booked + seats > maxCap) {
          throw new Error('SLOT_FULL');
        }

        tx.update(slotRef, {
          bookedCount: booked + seats,
          updatedAt: serverTimestamp(),
        });

        tx.set(newBookingRef, {
          bookingCode,
          courseId: input.course.id,
          courseTitleIt: input.course.title.it,
          courseTitleEn: input.course.title.en,
          lessonsCount: input.course.lessonsCount,
          slotId: input.slot.id,
          dateIso: input.slot.dateIso,
          startTime: input.slot.startTime,
          endTime: input.slot.endTime,
          additionalDates: [],
          seats,
          totalEur,
          paymentMethod: input.paymentMethod,
          paymentStatus: 'pending',
          bookingStatus: 'pending',
          pieceStatus: 'working',
          allergies: input.allergies?.trim() ?? '',
          newsletterOptIn: input.newsletterOptIn,
          lang: input.lang,
          customer: {
            fullName,
            email,
            phone,
            notes: input.customer.notes?.trim() ?? '',
          },
          createdAt: serverTimestamp(),
        });
      });

      // Best-effort mailing list opt-in
      if (input.newsletterOptIn) {
        try {
          await addDoc(collection(this.firebase.db, 'newsletter_subscribers'), {
            email,
            name: fullName,
            status: 'subscribed',
            source: 'course',
            lang: input.lang,
            consentVersion: '1.0',
            unsubscribeToken: this.createToken(),
            createdAt: serverTimestamp(),
          });
        } catch {
          // Ignore mailing list write hiccup
        }
      }

      // Best-effort Resend email + .ics notification via Cloud Function v2
      let emailDispatched = false;
      try {
        const res = await fetch('/api/notify-booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            env: environment.envName === 'DEV' ? 'dev' : 'prod',
            bookingId: newBookingRef.id,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { emailSent?: boolean };
          emailDispatched = json.emailSent === true;
        }
      } catch {
        // Non-blocking if Cloud Functions are not reachable locally
      }

      await this.coursesService.refresh();

      const courseTitle = input.lang === 'en' ? input.course.title.en : input.course.title.it;
      const icsContent = buildBookingIcs({
        bookingCode,
        courseTitle,
        dateIso: input.slot.dateIso,
        startTime: input.slot.startTime,
        endTime: input.slot.endTime,
        seats,
        customerName: fullName,
      });

      const waMsg =
        input.lang === 'en'
          ? `Hi MEA ASTRA! I booked "${courseTitle}" on ${input.slot.dateIso} (${input.slot.startTime}-${input.slot.endTime}) for ${seats} guest(s). Code: ${bookingCode}.`
          : `Ciao MEA ASTRA! Ho prenotato "${courseTitle}" per il ${input.slot.dateIso} (${input.slot.startTime}-${input.slot.endTime}), ${seats} post${seats > 1 ? 'i' : 'o'}. Codice: ${bookingCode}.`;

      return {
        ok: true,
        bookingCode,
        totalEur,
        whatsappUrl: `https://wa.me/393895519583?text=${encodeURIComponent(waMsg)}`,
        icsContent,
        icsFilename: `mea-astra-${bookingCode}.ics`,
        emailDispatched,
      };
    } catch (err: unknown) {
      if (err instanceof Error && (err.message === 'SLOT_FULL' || err.message === 'SLOT_UNAVAILABLE')) {
        await this.coursesService.refresh();
        return { ok: false, errorCode: 'slot_full' };
      }
      return { ok: false, errorCode: 'failed' };
    } finally {
      this.submitting.set(false);
    }
  }

  async loadBookings(): Promise<void> {
    this.loading.set(true);
    try {
      const snap = await getDocs(
        query(collection(this.firebase.db, 'bookings'), orderBy('createdAt', 'desc')),
      );
      const list: BookingDoc[] = snap.docs.map((d) => {
        const raw = d.data();
        const cust = (raw['customer'] as Record<string, unknown> | undefined) ?? {};
        const created = raw['createdAt'] as { toMillis?: () => number } | undefined;
        const additionalRaw = Array.isArray(raw['additionalDates']) ? raw['additionalDates'] : [];
        const additionalDates: AdditionalLessonDate[] = additionalRaw
          .map((item) => {
            const rec = item as Record<string, unknown>;
            if (typeof rec['dateIso'] !== 'string') return null;
            return {
              dateIso: rec['dateIso'],
              startTime: typeof rec['startTime'] === 'string' ? rec['startTime'] : '18:00',
              endTime: typeof rec['endTime'] === 'string' ? rec['endTime'] : '20:00',
            };
          })
          .filter((x): x is AdditionalLessonDate => x !== null);

        return {
          id: d.id,
          bookingCode: typeof raw['bookingCode'] === 'string' ? raw['bookingCode'] : d.id,
          courseId: typeof raw['courseId'] === 'string' ? raw['courseId'] : '',
          courseTitleIt: typeof raw['courseTitleIt'] === 'string' ? raw['courseTitleIt'] : 'Corso MEA ASTRA',
          courseTitleEn: typeof raw['courseTitleEn'] === 'string' ? raw['courseTitleEn'] : 'MEA ASTRA Course',
          lessonsCount: typeof raw['lessonsCount'] === 'number' ? raw['lessonsCount'] : 1,
          slotId: typeof raw['slotId'] === 'string' ? raw['slotId'] : '',
          dateIso: typeof raw['dateIso'] === 'string' ? raw['dateIso'] : '',
          startTime: typeof raw['startTime'] === 'string' ? raw['startTime'] : '18:00',
          endTime: typeof raw['endTime'] === 'string' ? raw['endTime'] : '20:00',
          additionalDates,
          seats: typeof raw['seats'] === 'number' ? raw['seats'] : 1,
          totalEur: typeof raw['totalEur'] === 'number' ? raw['totalEur'] : 0,
          paymentMethod: (raw['paymentMethod'] as BookingPaymentMethod) ?? 'in_studio',
          paymentStatus: (raw['paymentStatus'] as BookingPaymentStatus) ?? 'pending',
          bookingStatus: (raw['bookingStatus'] as BookingStatus) ?? 'pending',
          pieceStatus: (raw['pieceStatus'] as PiecePickupStatus) ?? 'working',
          pickupNotifiedAtMs:
            typeof raw['pickupNotifiedAtMs'] === 'number' ? raw['pickupNotifiedAtMs'] : undefined,
          allergies: typeof raw['allergies'] === 'string' ? raw['allergies'] : '',
          newsletterOptIn: raw['newsletterOptIn'] === true,
          lang: raw['lang'] === 'en' ? 'en' : 'it',
          customer: {
            fullName: typeof cust['fullName'] === 'string' ? cust['fullName'] : '',
            email: typeof cust['email'] === 'string' ? cust['email'] : '',
            phone: typeof cust['phone'] === 'string' ? cust['phone'] : '',
            notes: typeof cust['notes'] === 'string' ? cust['notes'] : '',
          },
          createdAtMs: typeof created?.toMillis === 'function' ? created.toMillis() : Date.now(),
        };
      });
      this.bookings.set(list);
    } finally {
      this.loading.set(false);
    }
  }

  async updateBooking(
    bookingId: string,
    patch: Partial<{
      bookingStatus: BookingStatus;
      paymentStatus: BookingPaymentStatus;
      pieceStatus: PiecePickupStatus;
      additionalDates: readonly AdditionalLessonDate[];
      pickupNotifiedAtMs: number;
    }>,
  ): Promise<void> {
    await updateDoc(doc(this.firebase.db, 'bookings', bookingId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
    this.bookings.set(
      this.bookings().map((b) => (b.id === bookingId ? { ...b, ...patch } : b)),
    );
  }

  async markReadyAndNotifyEmail(booking: BookingDoc): Promise<{ emailSent: boolean }> {
    const nowMs = Date.now();
    await this.updateBooking(booking.id, {
      pieceStatus: 'ready_for_pickup',
      pickupNotifiedAtMs: nowMs,
    });

    let emailSent = false;
    try {
      const user = this.firebase.auth.currentUser;
      const idToken = user ? await user.getIdToken() : '';
      if (idToken) {
        const res = await fetch('/api/notify-pickup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            env: environment.envName === 'DEV' ? 'dev' : 'prod',
            bookingId: booking.id,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { emailSent?: boolean };
          emailSent = json.emailSent === true;
        }
      }
    } catch {
      // Ignore if offline or Functions not reachable
    }

    return { emailSent };
  }

  buildWhatsappPickupLink(booking: BookingDoc): string {
    const cleanPhone = booking.customer.phone.replace(/[^+\d]/g, '').replace(/^00/, '+');
    const target = cleanPhone.startsWith('+')
      ? cleanPhone.slice(1)
      : cleanPhone.startsWith('39')
        ? cleanPhone
        : `39${cleanPhone}`;
    const msg =
      booking.lang === 'en'
        ? `Hi ${booking.customer.fullName}! Your ceramic piece from MEA ASTRA (${booking.bookingCode}) is glazed, fired, and READY FOR PICKUP at Via Giuseppe Cei 23, Rome! Let us know when you'd like to pass by.`
        : `Ciao ${booking.customer.fullName}! La tua ceramica MEA ASTRA (${booking.bookingCode}) ha completato le cotture ed è PRONTA PER IL RITIRO in studio (Via Giuseppe Cei 23, Roma)! Scrivici quando preferisci passare.`;
    return `https://wa.me/${target}?text=${encodeURIComponent(msg)}`;
  }

  private generateBookingCode(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `MAC-${year}-${rand}`;
  }

  private createToken(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '');
    }
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  }
}

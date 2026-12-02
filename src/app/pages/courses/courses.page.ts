import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { IonContent } from '@ionic/angular';
import {
  BookingPaymentMethod,
  CourseDoc,
  CourseSlotDoc,
} from '../../core/models/courses.models';
import { BookingsService } from '../../core/services/bookings.service';
import { CatalogService } from '../../core/services/catalog.service';
import { CoursesService } from '../../core/services/courses.service';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { downloadIcsFile } from '../../core/utils/ics.util';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';
import { PaymentInfoBoxComponent } from '../../shared/components/payment-info-box.component';

@Component({
  selector: 'app-courses-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    UpdateBannerComponent,
    SiteHeaderComponent,
    SiteFooterComponent,
    RevealOnScrollDirective,
    PaymentInfoBoxComponent,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <app-site-header />

      <main>
        <section class="ma-section">
          <div class="ma-container ma-courses-hero">
            <div appReveal>
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.courses.eyebrow) }}</p>
              <h1 class="ma-h1">{{ i18n.pick(i18n.strings.courses.title) }}</h1>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.courses.subtitle) }}</p>
            </div>
            <div class="ma-img-frame ma-courses-hero__img" appReveal revealVariant="image" [revealDelay]="140">
              <img
                src="assets/images/corsi-ceramica-roma-studio.jpg"
                alt="Laboratorio e corsi di ceramica a Roma — MEA ASTRA Torpignattara"
              />
            </div>
          </div>
        </section>

        <section class="ma-section ma-section--gallery">
          <div class="ma-container">
            <div class="ma-courses-grid">
              @for (course of activeCourses(); track course.id; let idx = $index) {
                <article
                  class="ma-course-card"
                  appReveal
                  [revealDelay]="idx * 100"
                  [class.is-highlighted]="
                    selectedSlug() === course.slug || bookingCourse()?.id === course.id
                  "
                >
                  <div class="ma-course-card__head">
                    <span class="ma-pill ma-pill--stone">{{ i18n.pick(course.badge) }}</span>
                    <span class="ma-mono">{{ i18n.pick(course.duration) }}</span>
                  </div>

                  <h2 class="ma-h2 ma-course-card__title">{{ i18n.pick(course.title) }}</h2>
                  <p class="ma-body ma-course-card__desc">{{ i18n.pick(course.description) }}</p>

                  @if (course.hasAperitivo) {
                    <p class="ma-course-card__note">
                      {{ i18n.pick(i18n.strings.courses.allergyNote) }}
                    </p>
                  }

                  <div class="ma-course-card__price-row">
                    <div>
                      <span class="ma-course-card__price">{{ course.priceEur }} €</span>
                      <span class="ma-mono ma-course-card__inc">
                        {{ i18n.pick(i18n.strings.courses.materialsIncluded) }}
                      </span>
                    </div>
                    <span class="ma-mono ma-course-card__slots">
                      {{ coursesService.getUpcomingSlotsForCourse(course.id).length }}
                      {{ i18n.pick(i18n.strings.courses.slotsAvailableLabel) }}
                    </span>
                  </div>

                  <div class="ma-course-card__actions">
                    <button
                      type="button"
                      class="ma-btn"
                      (click)="selectCourseForBooking(course)"
                    >
                      {{ i18n.pick(i18n.strings.courses.bookNow) }}
                    </button>
                  </div>
                </article>
              }
            </div>

            @if (bookingCourse(); as selectedCourse) {
              <section id="ma-booking-panel" class="ma-booking-panel">
                <div class="ma-booking-panel__head">
                  <div>
                    <p class="ma-eyebrow">{{ i18n.pick(selectedCourse.badge) }}</p>
                    <h2 class="ma-h2">{{ i18n.pick(selectedCourse.title) }} · {{ selectedCourse.priceEur }} €</h2>
                  </div>
                  <button
                    type="button"
                    class="ma-btn ma-btn--outline ma-btn--sm"
                    (click)="closeBookingPanel()"
                  >
                    {{ i18n.pick(i18n.strings.cart.close) }}
                  </button>
                </div>

                @if (confirmedBooking(); as confirmed) {
                  <div class="ma-booking-confirmed">
                    <span class="ma-pill ma-pill--stone">{{ confirmed.bookingCode }}</span>
                    <h3 class="ma-h2">{{ i18n.pick(i18n.strings.courses.bookingConfirmedTitle) }}</h3>
                    <p class="ma-body">{{ i18n.pick(i18n.strings.courses.bookingConfirmedBody) }}</p>

                    <app-payment-info-box
                      [referenceCode]="confirmed.bookingCode"
                      [paymentMethod]="confirmed.paymentMethod"
                    />

                    <div class="ma-booking-confirmed__actions">
                      <button
                        type="button"
                        class="ma-btn"
                        (click)="downloadIcs(confirmed.icsFilename, confirmed.icsContent)"
                      >
                        {{ i18n.pick(i18n.strings.courses.downloadIcs) }}
                      </button>
                      <a
                        [href]="confirmed.whatsappUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="ma-btn ma-btn--outline"
                      >
                        {{ i18n.pick(i18n.strings.cart.confirmWhatsapp) }}
                      </a>
                    </div>
                  </div>
                } @else if (availableSlotsForSelected().length === 0) {
                  <div class="ma-booking-empty">
                    <p class="ma-body">{{ i18n.pick(i18n.strings.courses.noSlotsYet) }}</p>
                    <div class="ma-booking-empty__actions">
                      <a
                        [href]="buildWhatsappBooking(selectedCourse)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="ma-btn"
                      >
                        {{ i18n.pick(i18n.strings.courses.bookWhatsapp) }}
                      </a>
                      <a [href]="buildEmailBooking(selectedCourse)" class="ma-btn ma-btn--outline">
                        {{ i18n.pick(i18n.strings.courses.bookEmail) }}
                      </a>
                    </div>
                  </div>
                } @else {
                  <div class="ma-booking-grid">
                    <div>
                      <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.courses.selectDateTitle) }}</p>
                      <div class="ma-slot-list">
                        @for (slot of availableSlotsForSelected(); track slot.id) {
                          <button
                            type="button"
                            class="ma-slot-btn"
                            [class.is-selected]="selectedSlot()?.id === slot.id"
                            (click)="pickSlot(slot)"
                          >
                            <span class="ma-slot-btn__date">
                              <strong>{{ formatSlotDate(slot.dateIso) }}</strong>
                              <span class="ma-mono">{{ slot.startTime }} – {{ slot.endTime }}</span>
                            </span>
                            <span class="ma-pill ma-pill--stone">
                              {{ slot.maxCapacity - slot.bookedCount }}
                              {{ i18n.pick(i18n.strings.courses.seatsLeft) }}
                            </span>
                          </button>
                        }
                      </div>

                      @if (selectedCourse.lessonsCount > 1) {
                        <p class="ma-course-card__note" style="margin-top: 1rem;">
                          {{ i18n.pick(i18n.strings.courses.packFourNote) }}
                        </p>
                      }

                      <p class="ma-policy-note ma-mono">
                        {{ schedulingPolicyText() }}
                      </p>
                    </div>

                    <div class="ma-booking-form">
                      @if (selectedSlot(); as chosenSlot) {
                        <div class="ma-chosen-summary ma-mono">
                          {{ formatSlotDate(chosenSlot.dateIso) }} · {{ chosenSlot.startTime }}–{{ chosenSlot.endTime }}
                        </div>
                      }

                      <label class="ma-field">
                        <span class="ma-mono">{{ i18n.pick(i18n.strings.courses.seatsLabel) }}</span>
                        <input
                          type="number"
                          min="1"
                          [max]="maxSelectableSeats()"
                          [(ngModel)]="seats"
                          name="bkSeats"
                          class="ma-input"
                        />
                      </label>

                      <input
                        type="text"
                        [(ngModel)]="fullName"
                        name="bkName"
                        [placeholder]="i18n.pick(i18n.strings.cart.fullName)"
                        class="ma-input"
                        required
                      />
                      <input
                        type="email"
                        [(ngModel)]="email"
                        name="bkEmail"
                        [placeholder]="i18n.pick(i18n.strings.cart.email)"
                        class="ma-input"
                        required
                      />
                      <input
                        type="tel"
                        [(ngModel)]="phone"
                        name="bkPhone"
                        [placeholder]="i18n.pick(i18n.strings.cart.phone)"
                        class="ma-input"
                        required
                      />

                      @if (selectedCourse.hasAperitivo) {
                        <input
                          type="text"
                          [(ngModel)]="allergies"
                          name="bkAllergies"
                          [placeholder]="i18n.pick(i18n.strings.courses.allergiesPlaceholder)"
                          class="ma-input"
                        />
                      }

                      <label class="ma-field">
                        <span class="ma-mono">{{ i18n.pick(i18n.strings.cart.paymentTitle) }}</span>
                        <select [(ngModel)]="paymentMethod" name="bkPay" class="ma-input">
                          <option value="in_studio">{{ i18n.pick(i18n.strings.cart.payStudio) }}</option>
                          <option value="bank_transfer">{{ i18n.pick(i18n.strings.cart.payBank) }}</option>
                          <option value="satispay">{{ i18n.pick(i18n.strings.cart.paySatispay) }}</option>
                        </select>
                      </label>

                      <textarea
                        [(ngModel)]="notes"
                        name="bkNotes"
                        rows="2"
                        [placeholder]="i18n.pick(i18n.strings.cart.notes)"
                        class="ma-input"
                      ></textarea>

                      <label class="ma-optin-check">
                        <input type="checkbox" [(ngModel)]="newsletterOptIn" name="bkNlOptIn" />
                        <span>{{ i18n.pick(i18n.strings.cart.newsletterOptIn) }}</span>
                      </label>

                      @if (bookingError(); as errCode) {
                        <p class="ma-booking-err" role="alert">
                          @if (errCode === 'validation') {
                            {{ i18n.pick(i18n.strings.cart.errValidation) }}
                          } @else if (errCode === 'slot_full') {
                            {{ i18n.pick(i18n.strings.courses.errSlotFull) }}
                          } @else {
                            {{ i18n.pick(i18n.strings.cart.errFailed) }}
                          }
                        </p>
                      }

                      <button
                        type="button"
                        class="ma-btn"
                        [disabled]="bookingsService.submitting() || !selectedSlot()"
                        (click)="submitBooking()"
                      >
                        @if (bookingsService.submitting()) {
                          {{ i18n.pick(i18n.strings.courses.bookingSubmitting) }}
                        } @else {
                          {{ i18n.pick(i18n.strings.courses.confirmBookingBtn) }} ({{ selectedCourse.priceEur * seats }} €)
                        }
                      </button>
                    </div>
                  </div>
                }
              </section>
            }
          </div>
        </section>

        <section class="ma-section">
          <div class="ma-container" appReveal>
            <p class="ma-eyebrow">VIA GIUSEPPE CEI 23 · TORPIGNATTARA, ROMA</p>
            <h2 class="ma-h2">{{ i18n.pick(i18n.strings.courses.stepsTitle) }}</h2>
            <div class="ma-steps-grid">
              <div class="ma-step-card">
                <p class="ma-mono">{{ i18n.pick(i18n.strings.courses.step1Title) }}</p>
                <p class="ma-body">{{ i18n.pick(i18n.strings.courses.step1Body) }}</p>
              </div>
              <div class="ma-step-card">
                <p class="ma-mono">{{ i18n.pick(i18n.strings.courses.step2Title) }}</p>
                <p class="ma-body">{{ i18n.pick(i18n.strings.courses.step2Body) }}</p>
              </div>
              <div class="ma-step-card">
                <p class="ma-mono">{{ i18n.pick(i18n.strings.courses.step3Title) }}</p>
                <p class="ma-body">{{ i18n.pick(i18n.strings.courses.step3Body) }}</p>
              </div>
            </div>
          </div>
        </section>

        <section class="ma-section ma-section--stone">
          <div class="ma-container ma-inclusive-box">
            <p class="ma-h3">{{ i18n.pick(i18n.strings.home.inclusiveBanner) }}</p>
          </div>
        </section>
      </main>

      <app-site-footer />
    </ion-content>
  `,
  styles: [
    `
      .ma-courses-hero {
        display: grid;
        gap: 2rem;
        align-items: center;

        @media (min-width: 900px) {
          grid-template-columns: 1.1fr 0.9fr;
        }
      }

      .ma-courses-hero__img {
        aspect-ratio: 4 / 3;
      }

      .ma-courses-grid {
        display: grid;
        gap: 1.5rem;

        @media (min-width: 900px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-course-card {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        background: var(--ma-white);
        border: 1px solid var(--ma-border-strong);
        padding: 1.5rem;
        transition: box-shadow 200ms ease, background-color 200ms ease;

        &.is-highlighted {
          box-shadow: 0 0 0 2px var(--ma-black);
          background: #fafaf7;
        }
      }

      .ma-course-card__head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }

      .ma-course-card__title {
        font-size: 1.55rem;
        margin: 0;
      }

      .ma-course-card__desc {
        margin: 0;
        flex: 1;
      }

      .ma-course-card__note {
        margin: 0;
        padding: 0.75rem;
        background: var(--ma-gallery);
        border-left: 2px solid var(--ma-black);
        font-size: 0.88rem;
      }

      .ma-course-card__price-row {
        padding-top: 0.9rem;
        border-top: 1px solid var(--ma-border);
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 0.75rem;
      }

      .ma-course-card__price {
        display: block;
        font-size: 1.85rem;
        font-weight: 600;
        line-height: 1.1;
      }

      .ma-course-card__inc,
      .ma-course-card__slots {
        color: var(--ma-muted);
      }

      .ma-course-card__actions {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }

      .ma-booking-panel {
        margin-top: 2rem;
        background: var(--ma-white);
        border: 2px solid var(--ma-black);
        padding: clamp(1.25rem, 3.5vw, 2.25rem);
      }

      .ma-booking-panel__head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        flex-wrap: wrap;
        padding-bottom: 1rem;
        margin-bottom: 1.25rem;
        border-bottom: 1px solid var(--ma-border);
      }

      .ma-booking-grid {
        display: grid;
        gap: 1.75rem;

        @media (min-width: 860px) {
          grid-template-columns: 0.95fr 1.05fr;
        }
      }

      .ma-slot-list {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        max-height: 380px;
        overflow-y: auto;
      }

      .ma-slot-btn {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding: 0.85rem 1rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-gallery);
        color: var(--ma-black);
        cursor: pointer;
        text-align: left;

        &.is-selected {
          background: var(--ma-black);
          color: var(--ma-white);

          .ma-mono {
            color: #d4d4d4;
          }
        }
      }

      .ma-slot-btn__date {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
      }

      .ma-booking-form {
        display: flex;
        flex-direction: column;
        gap: 0.7rem;
      }

      .ma-chosen-summary {
        padding: 0.6rem 0.85rem;
        background: var(--ma-stone);
        border: 1px solid var(--ma-black);
      }

      .ma-field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .ma-input {
        width: 100%;
        padding: 0.72rem 0.85rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
      }

      .ma-optin-check {
        display: flex;
        align-items: flex-start;
        gap: 0.55rem;
        font-size: 0.85rem;
        cursor: pointer;

        input {
          margin-top: 0.2rem;
        }
      }

      .ma-booking-err {
        margin: 0;
        padding: 0.7rem 0.9rem;
        background: var(--ma-danger-bg);
        color: var(--ma-danger);
        border: 1px solid var(--ma-danger);
        font-size: 0.9rem;
      }

      .ma-booking-empty,
      .ma-booking-confirmed {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .ma-booking-empty__actions,
      .ma-booking-confirmed__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
      }

      .ma-steps-grid {
        display: grid;
        gap: 1.25rem;
        margin-top: 1.5rem;

        @media (min-width: 768px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-step-card {
        border: 1px solid var(--ma-border);
        padding: 1.35rem;
        background: var(--ma-gallery);
      }

      .ma-inclusive-box {
        text-align: center;

        .ma-h3 {
          margin: 0;
        }
      }

      .ma-policy-note {
        margin: 1rem 0 0;
        color: var(--ma-muted);
        line-height: 1.5;
      }
    `,
  ],
})
export class CoursesPage {
  readonly i18n = inject(I18nService);
  readonly coursesService = inject(CoursesService);
  readonly bookingsService = inject(BookingsService);
  private readonly catalog = inject(CatalogService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);

  readonly selectedSlug = signal<string | null>(null);
  readonly bookingCourse = signal<CourseDoc | null>(null);
  readonly selectedSlot = signal<CourseSlotDoc | null>(null);
  readonly bookingError = signal<'slot_full' | 'validation' | 'failed' | null>(null);
  readonly confirmedBooking = signal<{
    bookingCode: string;
    paymentMethod: BookingPaymentMethod;
    whatsappUrl: string;
    icsContent: string;
    icsFilename: string;
  } | null>(null);

  readonly activeCourses = computed(() =>
    this.coursesService.courses().filter((c) => c.active),
  );

  readonly availableSlotsForSelected = computed<readonly CourseSlotDoc[]>(() => {
    const course = this.bookingCourse();
    return course ? this.coursesService.getUpcomingSlotsForCourse(course.id) : [];
  });

  readonly maxSelectableSeats = computed(() => {
    const slot = this.selectedSlot();
    return slot ? Math.max(1, slot.maxCapacity - slot.bookedCount) : 1;
  });

  seats = 1;
  fullName = '';
  email = '';
  phone = '';
  allergies = '';
  paymentMethod: BookingPaymentMethod = 'in_studio';
  notes = '';
  newsletterOptIn = true;

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const slug = params.get('corso');
      this.selectedSlug.set(slug);
      if (slug) {
        const match = this.coursesService.courses().find((c) => c.slug === slug);
        if (match) {
          this.selectCourseForBooking(match);
        }
      }
    });

    effect(() => {
      this.newsletterOptIn = this.catalog.shippingConfig().newsletterOptInDefault;
    });

    effect(() => {
      const lang = this.i18n.lang();
      this.seo.updatePage({
        title: lang === 'en' ? 'Pottery Courses in Rome' : 'Corsi di Ceramica a Roma',
        description:
          lang === 'en'
            ? 'Single lessons, 4-session packs and couple pottery workshops with aperitivo in Torpignattara, Rome.'
            : 'Lezioni singole, pacchetti 4 lezioni e lezioni di coppia con aperitivo presso lo studio MEA ASTRA a Torpignattara, Roma.',
        path: '/corsi',
        lang,
      });
      this.seo.upsertCoursesJsonLd(this.activeCourses(), lang);
    });
  }

  selectCourseForBooking(course: CourseDoc): void {
    this.bookingCourse.set(course);
    this.confirmedBooking.set(null);
    this.bookingError.set(null);
    this.seats = 1;
    const slots = this.coursesService.getUpcomingSlotsForCourse(course.id);
    this.selectedSlot.set(slots[0] ?? null);
    setTimeout(() => {
      document.getElementById('ma-booking-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  closeBookingPanel(): void {
    this.bookingCourse.set(null);
    this.selectedSlot.set(null);
    this.confirmedBooking.set(null);
    this.bookingError.set(null);
  }

  pickSlot(slot: CourseSlotDoc): void {
    this.selectedSlot.set(slot);
    this.seats = Math.min(this.seats, Math.max(1, slot.maxCapacity - slot.bookedCount));
  }

  async submitBooking(): Promise<void> {
    const course = this.bookingCourse();
    const slot = this.selectedSlot();
    if (!course || !slot) {
      return;
    }

    this.bookingError.set(null);
    const res = await this.bookingsService.createBooking({
      course,
      slot,
      seats: this.seats,
      paymentMethod: this.paymentMethod,
      allergies: this.allergies,
      customer: {
        fullName: this.fullName,
        email: this.email,
        phone: this.phone,
        notes: this.notes,
      },
      newsletterOptIn: this.newsletterOptIn,
      lang: this.i18n.lang(),
    });

    if (res.ok && res.bookingCode && res.whatsappUrl && res.icsContent && res.icsFilename) {
      this.confirmedBooking.set({
        bookingCode: res.bookingCode,
        paymentMethod: this.paymentMethod,
        whatsappUrl: res.whatsappUrl,
        icsContent: res.icsContent,
        icsFilename: res.icsFilename,
      });
      this.notes = '';
      this.allergies = '';
    } else {
      this.bookingError.set(res.errorCode ?? 'failed');
    }
  }

  schedulingPolicyText(): string {
    const cfg = this.coursesService.schedulingConfig();
    const en = this.i18n.lang() === 'en';
    const base = en
      ? `Bookings open at least ${cfg.minNoticeHours}h in advance.`
      : `Prenotazioni fino a ${cfg.minNoticeHours} ore prima dell'inizio.`;
    if (cfg.allowReschedule || cfg.allowCancel) {
      return en
        ? `${base} Reschedule/cancel up to ${cfg.cancelRescheduleMinHours}h before.`
        : `${base} Spostamento o annullamento consentito fino a ${cfg.cancelRescheduleMinHours} ore prima.`;
    }
    return base;
  }

  downloadIcs(filename: string, content: string): void {
    downloadIcsFile(filename, content);
  }

  formatSlotDate(dateIso: string): string {
    const d = new Date(`${dateIso}T12:00:00`);
    if (Number.isNaN(d.getTime())) {
      return dateIso;
    }
    return d.toLocaleDateString(this.i18n.lang() === 'en' ? 'en-GB' : 'it-IT', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  buildWhatsappBooking(course: CourseDoc): string {
    const title = this.i18n.pick(course.title);
    const msg =
      this.i18n.lang() === 'en'
        ? `Hi MEA ASTRA! I would like to book "${title}" (${course.priceEur}€). Could you share the next available dates?`
        : `Ciao MEA ASTRA! Vorrei prenotare "${title}" (${course.priceEur}€). Quali sono le prossime date disponibili?`;
    return `https://wa.me/393895519583?text=${encodeURIComponent(msg)}`;
  }

  buildEmailBooking(course: CourseDoc): string {
    const title = this.i18n.pick(course.title);
    const subject = `Prenotazione Corso — ${title}`;
    const body =
      this.i18n.lang() === 'en'
        ? `Hello Barbara,\nI would like to book "${title}" (${course.priceEur}€).`
        : `Ciao Barbara,\nvorrei informazioni per prenotare "${title}" (${course.priceEur}€).`;
    return `mailto:mea.astra.ceramic@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}

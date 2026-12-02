import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BookingDoc,
  CourseDoc,
  CourseSlotDoc,
  DEFAULT_WEEKLY_HOURS,
  SlotStatus,
  WeeklyDaySchedule,
} from '../../../core/models/courses.models';
import { AuthService } from '../../../core/services/auth.service';
import { BookingsService } from '../../../core/services/bookings.service';
import { CoursesService } from '../../../core/services/courses.service';
import { I18nService } from '../../../core/services/i18n.service';
import { SeoService } from '../../../core/services/seo.service';
import { buildMultiBookingIcs, downloadIcsFile } from '../../../core/utils/ics.util';
import { environment } from '../../../../environments/environment';

type CoursesAdminTab = 'calendar' | 'bookings' | 'catalog' | 'sync';
type CalendarSubTab = 'schedule' | 'blocks' | 'limits';
type BookingFilter = 'all' | 'pending' | 'ready_for_pickup' | 'firing' | 'pack';

interface CalendarDayCell {
  readonly dateIso: string;
  readonly dayNumber: number;
  readonly inMonth: boolean;
  readonly openCount: number;
  readonly bookedSeats: number;
  readonly closedCount: number;
  readonly blockedByRule: boolean;
}

@Component({
  selector: 'app-admin-courses-page',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  template: `
    <section class="ma-acourses">
      <div class="ma-acourses__head">
        <div>
          <p class="ma-eyebrow">BACKOFFICE · CORSI, CALENDARIO &amp; RITIRO PEZZI</p>
          <h1 class="ma-h2">Calendario Corsi &amp; Allievi</h1>
        </div>

        <div class="ma-acourses__head-actions">
          <span class="ma-pill" [class.ma-pill--stone]="coursesService.loadedFromFirestore()">
            {{ coursesService.loadedFromFirestore() ? 'FIRESTORE LIVE' : 'SEED LOCALE' }}
          </span>
          @if (auth.isSuperAdmin()) {
            <button
              type="button"
              class="ma-btn ma-btn--outline ma-btn--sm"
              [disabled]="coursesService.seeding()"
              (click)="runSeed()"
            >
              {{ coursesService.seeding() ? 'Importazione...' : 'Seed Corsi & Slot Iniziali' }}
            </button>
          }
        </div>
      </div>

      @if (coursesService.seeding() || seedMessage()) {
        <p class="ma-toast ma-mono">
          {{ coursesService.seeding() ? coursesService.seedProgress() : seedMessage() }}
        </p>
      }

      <div class="ma-tabs" role="tablist">
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'calendar'"
          (click)="activeTab.set('calendar')"
        >
          Calendario Disponibilità
        </button>
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'bookings'"
          (click)="activeTab.set('bookings')"
        >
          Prenotazioni &amp; Ritiro ({{ bookingsService.bookings().length }})
        </button>
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'catalog'"
          (click)="activeTab.set('catalog')"
        >
          Catalogo Corsi ({{ coursesService.courses().length }})
        </button>
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'sync'"
          (click)="activeTab.set('sync')"
        >
          Email &amp; Sync Calendari
        </button>
      </div>

      @if (activeTab() === 'calendar') {
        <div class="ma-subtabs" role="tablist">
          <button
            type="button"
            class="ma-subtab-btn"
            [class.is-active]="calendarSubTab() === 'schedule'"
            (click)="calendarSubTab.set('schedule')"
          >
            Orari Standard &amp; Calendario
          </button>
          <button
            type="button"
            class="ma-subtab-btn"
            [class.is-active]="calendarSubTab() === 'blocks'"
            (click)="calendarSubTab.set('blocks')"
          >
            Blocca Orari / Ferie ({{ coursesService.schedulingConfig().blockedTimes.length }})
          </button>
          <button
            type="button"
            class="ma-subtab-btn"
            [class.is-active]="calendarSubTab() === 'limits'"
            (click)="calendarSubTab.set('limits')"
          >
            Limiti di Pianificazione
          </button>
        </div>

        @if (calendarSubTab() === 'schedule') {
          <!-- ORARI STANDARD SETTIMANALI -->
          <article class="ma-card-box" style="margin-bottom: 1.25rem;">
            <div class="ma-weekly-head">
              <div>
                <h2 class="ma-h3" style="margin: 0;">Orari Standard Settimanali</h2>
                <p class="ma-muted" style="margin: 0.2rem 0 0; font-size: 0.9rem;">
                  Imposta i giorni e gli orari ricorrenti di apertura: il sito genera automaticamente le date prenotabili (protette dai tuoi blocchi/ferie).
                </p>
              </div>
              <label class="ma-check">
                <input type="checkbox" [(ngModel)]="schedUseWeekly" name="schUseWk" />
                <span>Attiva orari settimanali automatici</span>
              </label>
            </div>

            <div class="ma-weekly-grid">
              @for (day of schedWeekly; track day.weekday) {
                <div class="ma-weekly-day" [class.is-closed]="!day.enabled">
                  <div class="ma-weekly-day__top">
                    <strong class="ma-mono">{{ weekdayLabel(day.weekday) }}</strong>
                    <label class="ma-weekly-day__toggle">
                      <input type="checkbox" [(ngModel)]="day.enabled" [name]="'wkEn_' + day.weekday" />
                      <span>{{ day.enabled ? 'Aperto' : 'Chiuso' }}</span>
                    </label>
                  </div>
                  @if (day.enabled) {
                    <div class="ma-weekly-day__times">
                      <input type="time" [(ngModel)]="day.startTime" [name]="'wkS_' + day.weekday" class="ma-input-sm" />
                      <input type="time" [(ngModel)]="day.endTime" [name]="'wkE_' + day.weekday" class="ma-input-sm" />
                    </div>
                  } @else {
                    <p class="ma-muted ma-mono" style="margin: 0.5rem 0 0;">Chiuso</p>
                  }
                </div>
              }
            </div>

            <div class="ma-weekly-foot">
              <div class="ma-row2" style="flex: 1; min-width: 260px;">
                <label class="ma-field">
                  <span class="ma-mono">Durata fasce orarie</span>
                  <select [(ngModel)]="schedStepMinutes" name="schStep" class="ma-input-sm">
                    <option [ngValue]="120">Ogni 2 ore (es. 18:30–20:30)</option>
                    <option [ngValue]="180">Ogni 3 ore (es. 18:30–21:30)</option>
                    <option [ngValue]="240">Ogni 4 ore</option>
                  </select>
                </label>
                <label class="ma-field">
                  <span class="ma-mono">Posti standard per fascia</span>
                  <input type="number" min="1" [(ngModel)]="schedDefaultCap" name="schCap" class="ma-input-sm" />
                </label>
              </div>
              <button
                type="button"
                class="ma-btn ma-btn--sm"
                [disabled]="savingSchedule()"
                (click)="saveAndSyncWeekly()"
              >
                {{ savingSchedule() ? 'Sincronizzazione...' : 'Salva Orari Standard & Aggiorna Calendario' }}
              </button>
            </div>
          </article>

          <!-- CALENDARIO MENSILE + DETTAGLIO GIORNO -->
          <div class="ma-cal-layout">
            <article class="ma-card-box">
              <div class="ma-cal-nav">
                <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="shiftMonth(-1)">
                  &larr; Prec.
                </button>
                <strong class="ma-h3" style="margin: 0; text-transform: capitalize;">
                  {{ monthLabel() }}
                </strong>
                <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="shiftMonth(1)">
                  Succ. &rarr;
                </button>
              </div>

              <div class="ma-cal-weekdays ma-mono">
                <span>Lun</span><span>Mar</span><span>Mer</span><span>Gio</span>
                <span>Ven</span><span>Sab</span><span>Dom</span>
              </div>

              <div class="ma-cal-grid">
                @for (cell of calendarCells(); track cell.dateIso) {
                  <button
                    type="button"
                    class="ma-cal-cell"
                    [class.is-other-month]="!cell.inMonth"
                    [class.is-selected]="selectedDayIso() === cell.dateIso"
                    [class.has-open]="cell.openCount > 0 && !cell.blockedByRule"
                    [class.is-blocked]="cell.blockedByRule"
                    (click)="selectedDayIso.set(cell.dateIso)"
                  >
                    <span class="ma-cal-cell__num">{{ cell.dayNumber }}</span>
                    <div class="ma-cal-cell__dots">
                      @if (cell.blockedByRule) {
                        <span class="ma-dot ma-dot--blocked" title="Orario/Giorno bloccato">Blk</span>
                      }
                      @if (cell.openCount > 0) {
                        <span class="ma-dot ma-dot--open" title="Slot aperti">{{ cell.openCount }}</span>
                      }
                      @if (cell.bookedSeats > 0) {
                        <span class="ma-dot ma-dot--booked" title="Posti prenotati">{{ cell.bookedSeats }}p</span>
                      }
                    </div>
                  </button>
                }
              </div>
            </article>

            <article class="ma-card-box">
              <div class="ma-day-head">
                <h2 class="ma-h3" style="margin: 0;">Slot del {{ selectedDayIso() }}</h2>
                <button
                  type="button"
                  class="ma-btn ma-btn--outline ma-btn--sm"
                  (click)="quickBlockDay(selectedDayIso())"
                >
                  Blocca orari in questa data
                </button>
              </div>

              @if (blocksForSelectedDay().length > 0) {
                <div class="ma-day-blocks">
                  @for (blk of blocksForSelectedDay(); track blk.id) {
                    <div class="ma-block-chip">
                      <span>
                        <strong>{{ blk.allDay ? 'Tutto il giorno bloccato' : blk.startTime + '–' + blk.endTime }}</strong>
                        @if (blk.note) {
                          · {{ blk.note }}
                        }
                      </span>
                      <button
                        type="button"
                        class="ma-btn ma-btn--outline ma-btn--sm"
                        (click)="coursesService.removeBlockedTime(blk.id)"
                      >
                        Sblocca
                      </button>
                    </div>
                  }
                </div>
              }

              <div class="ma-day-slots" style="margin-top: 0.85rem;">
                @for (slot of slotsForSelectedDay(); track slot.id) {
                  <div class="ma-slot-row" [class.is-muted]="coursesService.isSlotBlockedByRule(slot) !== null">
                    <div>
                      <strong class="ma-mono">{{ slot.startTime }} – {{ slot.endTime }}</strong>
                      <div class="ma-mono ma-muted">
                        Posti: {{ slot.bookedCount }} / {{ slot.maxCapacity }} ·
                        {{ courseNameById(slot.courseId) }}
                        @if (coursesService.isSlotBlockedByRule(slot)) {
                          · SOSPESO DA BLOCCO
                        }
                      </div>
                    </div>
                    <div class="ma-slot-row__actions">
                      <select
                        [ngModel]="slot.status"
                        (ngModelChange)="setSlotStatus(slot, $event)"
                        class="ma-input-sm"
                      >
                        <option value="open">Aperto</option>
                        <option value="closed">Chiuso</option>
                        <option value="blocked">Bloccato</option>
                      </select>
                      @if (slot.bookedCount === 0) {
                        <button
                          type="button"
                          class="ma-btn ma-btn--outline ma-btn--sm"
                          (click)="coursesService.deleteSlot(slot.id)"
                        >
                          Elimina
                        </button>
                      }
                    </div>
                  </div>
                } @empty {
                  <p class="ma-muted">Nessuno slot creato per questa giornata.</p>
                }
              </div>

              <div class="ma-subpanel">
                <p class="ma-eyebrow">NUOVO SLOT SINGOLO EXTRA ({{ selectedDayIso() }})</p>
                <div class="ma-row3">
                  <input type="time" [(ngModel)]="slotStart" name="sStart" class="ma-input" />
                  <input type="time" [(ngModel)]="slotEnd" name="sEnd" class="ma-input" />
                  <input type="number" min="1" [(ngModel)]="slotCapacity" name="sCap" placeholder="Capienza" class="ma-input" />
                </div>
                <div class="ma-row2" style="margin-top: 0.65rem;">
                  <select [(ngModel)]="slotCourseId" name="sCourse" class="ma-input">
                    <option value="">Qualsiasi corso</option>
                    @for (c of coursesService.courses(); track c.id) {
                      <option [value]="c.id">{{ c.title.it }}</option>
                    }
                  </select>
                  <button type="button" class="ma-btn ma-btn--sm" (click)="addSingleSlot()">
                    + Aggiungi slot
                  </button>
                </div>
              </div>
            </article>
          </div>
        } @else if (calendarSubTab() === 'blocks') {
          <!-- BLOCCA ORARI / FERIE -->
          <div class="ma-cal-layout">
            <article class="ma-card-box">
              <h2 class="ma-h3">Blocca Orari o Giorni di Vacanza</h2>
              <p class="ma-muted" style="margin: 0 0 1rem; font-size: 0.92rem;">
                Stai andando in vacanza o hai un impegno? Blocca un orario o più giorni per impedire nuove prenotazioni senza modificare i tuoi orari settimanali standard (le prenotazioni già confermate restano intatte).
              </p>

              <div class="ma-stack">
                <div class="ma-checks">
                  <label class="ma-check">
                    <input type="checkbox" [(ngModel)]="blkMultiDay" name="blkMulti" />
                    <span>Blocca più giorni (ferie / chiusura)</span>
                  </label>
                  @if (!blkMultiDay) {
                    <label class="ma-check">
                      <input type="checkbox" [(ngModel)]="blkAllDay" name="blkAll" />
                      <span>Tutto il giorno</span>
                    </label>
                  }
                </div>

                @if (blkMultiDay) {
                  <div class="ma-row2">
                    <label class="ma-field">
                      <span class="ma-mono">Data inizio</span>
                      <input type="date" [(ngModel)]="blkStartDate" name="blkSDate" class="ma-input" />
                    </label>
                    <label class="ma-field">
                      <span class="ma-mono">Data fine</span>
                      <input type="date" [(ngModel)]="blkEndDate" name="blkEDate" class="ma-input" />
                    </label>
                  </div>
                } @else {
                  <label class="ma-field">
                    <span class="ma-mono">Data</span>
                    <input type="date" [(ngModel)]="blkStartDate" name="blkSingleDate" class="ma-input" />
                  </label>
                  @if (!blkAllDay) {
                    <div class="ma-row2">
                      <label class="ma-field">
                        <span class="ma-mono">Dalle</span>
                        <input type="time" [(ngModel)]="blkStartTime" name="blkSTime" class="ma-input" />
                      </label>
                      <label class="ma-field">
                        <span class="ma-mono">Alle</span>
                        <input type="time" [(ngModel)]="blkEndTime" name="blkETime" class="ma-input" />
                      </label>
                    </div>
                  }
                }

                <label class="ma-field">
                  <span class="ma-mono">Note (opzionale)</span>
                  <input type="text" [(ngModel)]="blkNote" name="blkNote" class="ma-input" placeholder="Es. Ferie estive / Commissione urgente" />
                </label>

                <button type="button" class="ma-btn ma-btn--sm" (click)="saveBlockedTime()">
                  Blocca orari
                </button>
              </div>
            </article>

            <article class="ma-card-box">
              <h2 class="ma-h3">Orari &amp; Giorni Bloccati</h2>
              <div class="ma-stack" style="margin-top: 0.75rem;">
                @for (blk of coursesService.schedulingConfig().blockedTimes; track blk.id) {
                  <div class="ma-slot-row">
                    <div>
                      <strong class="ma-mono">
                        {{ blk.startDateIso }}
                        @if (blk.endDateIso !== blk.startDateIso) {
                          &rarr; {{ blk.endDateIso }}
                        }
                      </strong>
                      <div class="ma-muted" style="font-size: 0.9rem;">
                        {{ blk.allDay ? 'Tutto il giorno' : blk.startTime + ' – ' + blk.endTime }}
                        @if (blk.note) {
                          · {{ blk.note }}
                        }
                      </div>
                    </div>
                    <button
                      type="button"
                      class="ma-btn ma-btn--outline ma-btn--sm"
                      (click)="coursesService.removeBlockedTime(blk.id)"
                    >
                      Sblocca
                    </button>
                  </div>
                } @empty {
                  <p class="ma-muted">Nessun blocco o periodo di ferie attivo.</p>
                }
              </div>
            </article>
          </div>
        } @else {
          <!-- LIMITI GLOBALI DI PIANIFICAZIONE -->
          <article class="ma-card-box">
            <h2 class="ma-h3">Limiti di Pianificazione Globali</h2>
            <p class="ma-muted" style="margin: 0 0 1.25rem; font-size: 0.92rem;">
              Queste regole filtrano automaticamente le date visibili ai clienti nella pagina Corsi.
            </p>

            <div class="ma-limits-list">
              <div class="ma-limit-row">
                <div>
                  <strong>Anticipo minimo prima della lezione</strong>
                  <p class="ma-muted" style="margin: 0.15rem 0 0; font-size: 0.88rem;">
                    Numero minimo di ore prima dell'inizio in cui un cliente può prenotare online.
                  </p>
                </div>
                <div class="ma-stepper">
                  <button type="button" class="ma-step-btn" (click)="adjustLimit('minNoticeHours', -1)">−</button>
                  <span class="ma-mono ma-step-val">{{ schedMinNoticeHours }} ore</span>
                  <button type="button" class="ma-step-btn" (click)="adjustLimit('minNoticeHours', 1)">+</button>
                </div>
              </div>

              <div class="ma-limit-row">
                <div>
                  <strong>Anticipo massimo nel futuro</strong>
                  <p class="ma-muted" style="margin: 0.15rem 0 0; font-size: 0.88rem;">
                    Numero massimo di giorni futuri prenotabili dai clienti.
                  </p>
                </div>
                <div class="ma-stepper">
                  <button type="button" class="ma-step-btn" (click)="adjustLimit('maxAdvanceDays', -5)">−</button>
                  <span class="ma-mono ma-step-val">{{ schedMaxAdvanceDays }} giorni</span>
                  <button type="button" class="ma-step-btn" (click)="adjustLimit('maxAdvanceDays', 5)">+</button>
                </div>
              </div>

              <div class="ma-limit-row">
                <div>
                  <strong>Riprogrammazione &amp; Annullamento clienti</strong>
                  <div class="ma-checks" style="margin-top: 0.5rem;">
                    <label class="ma-check">
                      <input type="checkbox" [(ngModel)]="schedAllowReschedule" name="limResch" />
                      <span>Consenti di riprogrammare la data</span>
                    </label>
                    <label class="ma-check">
                      <input type="checkbox" [(ngModel)]="schedAllowCancel" name="limCanc" />
                      <span>Consenti di annullare la prenotazione</span>
                    </label>
                  </div>
                </div>
                <div class="ma-stepper">
                  <button type="button" class="ma-step-btn" (click)="adjustLimit('cancelRescheduleMinHours', -1)">−</button>
                  <span class="ma-mono ma-step-val">{{ schedCancelMinHours }} ore prima</span>
                  <button type="button" class="ma-step-btn" (click)="adjustLimit('cancelRescheduleMinHours', 1)">+</button>
                </div>
              </div>
            </div>

            <div style="margin-top: 1.25rem;">
              <button type="button" class="ma-btn ma-btn--sm" (click)="saveLimits()">
                Salva Limiti di Pianificazione
              </button>
            </div>
          </article>
        }
      } @else if (activeTab() === 'bookings') {
        <div class="ma-filters-row">
          @for (f of bookingFilters; track f.id) {
            <button
              type="button"
              class="ma-tab-btn"
              [class.is-active]="bookingFilter() === f.id"
              (click)="bookingFilter.set(f.id)"
            >
              {{ f.label }}
            </button>
          }
          <button
            type="button"
            class="ma-btn ma-btn--outline ma-btn--sm"
            (click)="bookingsService.loadBookings()"
          >
            Aggiorna
          </button>
        </div>

        <div class="ma-bookings-list">
          @for (b of filteredBookings(); track b.id) {
            <article
              class="ma-booking-card"
              [class.is-ready]="b.pieceStatus === 'ready_for_pickup'"
            >
              <div class="ma-booking-card__top">
                <div>
                  <span class="ma-mono">
                    <strong>{{ b.bookingCode }}</strong> · {{ b.dateIso }} {{ b.startTime }}–{{ b.endTime }}
                  </span>
                  <h2 class="ma-h3">{{ b.customer.fullName }} — {{ b.courseTitleIt }}</h2>
                </div>
                <div class="ma-badges">
                  <span class="ma-pill ma-pill--stone">{{ b.seats }} posti · {{ b.totalEur }} €</span>
                  @if (b.pieceStatus === 'ready_for_pickup') {
                    <span class="ma-pill ma-pill--ready">PRONTO PER IL RITIRO</span>
                  }
                  @if (b.allergies) {
                    <span class="ma-pill ma-pill--dev">ALLERGIE: {{ b.allergies }}</span>
                  }
                </div>
              </div>

              <div class="ma-mono ma-muted">
                {{ b.customer.email }} · {{ b.customer.phone }}
                @if (b.newsletterOptIn) {
                  · NEWSLETTER OK
                }
              </div>

              @if (b.customer.notes) {
                <p class="ma-body" style="margin: 0;">Note: {{ b.customer.notes }}</p>
              }

              <div class="ma-booking-card__controls">
                <label class="ma-ctrl">
                  <span class="ma-mono">Stato Prenotazione</span>
                  <select
                    [ngModel]="b.bookingStatus"
                    (ngModelChange)="bookingsService.updateBooking(b.id, { bookingStatus: $event })"
                    class="ma-input-sm"
                  >
                    <option value="pending">In attesa</option>
                    <option value="confirmed">Confermata</option>
                    <option value="completed">Completata</option>
                    <option value="cancelled">Annullata</option>
                  </select>
                </label>

                <label class="ma-ctrl">
                  <span class="ma-mono">Pagamento</span>
                  <select
                    [ngModel]="b.paymentStatus"
                    (ngModelChange)="bookingsService.updateBooking(b.id, { paymentStatus: $event })"
                    class="ma-input-sm"
                  >
                    <option value="pending">In attesa</option>
                    <option value="deposit_paid">Caparra</option>
                    <option value="paid">Saldato</option>
                    <option value="refunded">Rimborsato</option>
                  </select>
                </label>

                <label class="ma-ctrl">
                  <span class="ma-mono">Stato Ceramica Allievo</span>
                  <select
                    [ngModel]="b.pieceStatus"
                    (ngModelChange)="bookingsService.updateBooking(b.id, { pieceStatus: $event })"
                    class="ma-input-sm"
                  >
                    <option value="working">In lavorazione</option>
                    <option value="firing">In cottura</option>
                    <option value="ready_for_pickup">Pronto per il ritiro</option>
                    <option value="picked_up">Ritirato</option>
                  </select>
                </label>
              </div>

              <div class="ma-booking-card__actions">
                <a
                  [href]="bookingsService.buildWhatsappPickupLink(b)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="ma-btn ma-btn--sm"
                  (click)="markReadyViaWhatsapp(b)"
                >
                  Avvisa ritiro su WhatsApp
                </a>
                <button
                  type="button"
                  class="ma-btn ma-btn--outline ma-btn--sm"
                  (click)="notifyReady(b)"
                >
                  Segna Pronto &amp; Invia Email
                </button>
                @if (b.pickupNotifiedAtMs) {
                  <span class="ma-mono ma-muted">
                    Notificato il {{ b.pickupNotifiedAtMs | date: 'dd/MM HH:mm' }}
                  </span>
                }
              </div>

              @if (b.lessonsCount > 1) {
                <div class="ma-pack-box">
                  <p class="ma-eyebrow">
                    PACCHETTO {{ b.lessonsCount }} LEZIONI · DATE SUCCESSIVE ({{ b.additionalDates.length }}/{{ b.lessonsCount - 1 }})
                  </p>
                  <div class="ma-pack-dates">
                    @for (extra of b.additionalDates; track $index) {
                      <span class="ma-pill">
                        Lez. {{ $index + 2 }}: {{ extra.dateIso }} {{ extra.startTime }}–{{ extra.endTime }}
                        <button type="button" class="ma-x-btn" (click)="removePackDate(b, $index)">×</button>
                      </span>
                    }
                  </div>
                  @if (b.additionalDates.length < b.lessonsCount - 1) {
                    <div class="ma-row3" style="margin-top: 0.5rem;">
                      <input type="date" [(ngModel)]="packDateIso" name="pkDate" class="ma-input-sm" />
                      <input type="time" [(ngModel)]="packStartTime" name="pkStart" class="ma-input-sm" />
                      <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="addPackDate(b)">
                        + Aggiungi lezione
                      </button>
                    </div>
                  }
                </div>
              }
            </article>
          } @empty {
            <div class="ma-card-box">
              <p class="ma-body">Nessuna prenotazione trovata per questo filtro.</p>
            </div>
          }
        </div>
      } @else if (activeTab() === 'catalog') {
        <div class="ma-card-box">
          <h2 class="ma-h3">{{ courseFormId ? 'Modifica Corso' : 'Nuovo / Modifica Corso' }}</h2>
          <div class="ma-row2">
            <input type="text" [(ngModel)]="cTitleIt" name="cTitIt" placeholder="Titolo IT *" class="ma-input" />
            <input type="text" [(ngModel)]="cTitleEn" name="cTitEn" placeholder="Titolo EN" class="ma-input" />
          </div>
          <div class="ma-row3" style="margin-top: 0.65rem;">
            <input type="text" [(ngModel)]="cBadgeIt" name="cBadIt" placeholder="Etichetta IT (es. PER INIZIARE)" class="ma-input" />
            <input type="number" [(ngModel)]="cPriceEur" name="cPrice" placeholder="Prezzo €" class="ma-input" />
            <input type="number" [(ngModel)]="cLessonsCount" name="cLes" placeholder="Numero lezioni" class="ma-input" />
          </div>
          <div class="ma-row2" style="margin-top: 0.65rem;">
            <input type="text" [(ngModel)]="cDurationIt" name="cDurIt" placeholder="Durata IT (es. 2 ore · Roma)" class="ma-input" />
            <label class="ma-check">
              <input type="checkbox" [(ngModel)]="cHasAperitivo" name="cAper" />
              <span>Include Aperitivo (abilita campo allergie)</span>
            </label>
          </div>
          <textarea
            [(ngModel)]="cDescIt"
            name="cDescIt"
            rows="2"
            placeholder="Descrizione IT *"
            class="ma-input"
            style="margin-top: 0.65rem;"
          ></textarea>
          <div style="margin-top: 0.75rem; display: flex; gap: 0.5rem;">
            <button type="button" class="ma-btn ma-btn--sm" (click)="saveCourse()">Salva Corso</button>
            @if (courseFormId) {
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="resetCourseForm()">
                Annulla
              </button>
            }
          </div>

          <div class="ma-course-list">
            @for (c of coursesService.courses(); track c.id) {
              <div class="ma-slot-row">
                <div>
                  <strong>{{ c.title.it }}</strong>
                  <span class="ma-mono ma-muted"> · {{ c.priceEur }} € · {{ c.lessonsCount }} lez.</span>
                </div>
                <div class="ma-slot-row__actions">
                  <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="editCourse(c)">
                    Modifica
                  </button>
                  <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="coursesService.deleteCourse(c.id)">
                    Elimina
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      } @else {
        <div class="ma-sync-grid">
          <article class="ma-card-box">
            <h2 class="ma-h3">Email Notifiche Admin (Multi-Destinatario)</h2>
            <p class="ma-body">
              Tutti gli indirizzi elencati ricevono notifica + allegato <code>.ics</code> ad ogni
              nuova prenotazione tramite Resend.
            </p>

            <div class="ma-email-list">
              @for (em of adminEmails(); track em) {
                <span class="ma-pill">
                  {{ em }}
                  <button type="button" class="ma-x-btn" (click)="removeAdminEmail(em)">×</button>
                </span>
              }
            </div>

            <div class="ma-row2" style="margin-top: 0.85rem;">
              <input
                type="email"
                [(ngModel)]="newAdminEmail"
                name="newAdmEmail"
                placeholder="nuova-email@esempio.it"
                class="ma-input"
              />
              <button type="button" class="ma-btn ma-btn--sm" (click)="addAdminEmail()">
                + Aggiungi &amp; Salva
              </button>
            </div>
          </article>

          <article class="ma-card-box">
            <h2 class="ma-h3">Sync Apple Calendar &amp; Google Calendar</h2>
            <p class="ma-body">
              Copia questo URL privato e aggiungilo come <strong>Calendario in abbonamento</strong>
              su Mac/iPhone (Apple Calendar) o <strong>Da URL</strong> su Google Calendar.
            </p>

            <input
              type="text"
              [value]="icalFeedUrl()"
              readonly
              class="ma-input ma-mono"
              style="margin-bottom: 0.75rem;"
            />

            <div style="display: flex; flex-wrap: wrap; gap: 0.6rem;">
              <button type="button" class="ma-btn ma-btn--sm" (click)="copyIcalUrl()">
                {{ copiedIcal() ? 'URL Copiato!' : 'Copia URL Feed iCal' }}
              </button>
              <button
                type="button"
                class="ma-btn ma-btn--outline ma-btn--sm"
                (click)="coursesService.regenerateIcalToken()"
              >
                Rigenera Token
              </button>
              <button
                type="button"
                class="ma-btn ma-btn--outline ma-btn--sm"
                (click)="exportAllBookingsIcs()"
              >
                Scarica .ics completo
              </button>
            </div>
          </article>
        </div>
      }
    </section>
  `,
  styles: [
    `
      .ma-acourses__head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 1.25rem;
      }

      .ma-acourses__head-actions,
      .ma-tabs,
      .ma-filters-row,
      .ma-badges {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        align-items: center;
      }

      .ma-tabs,
      .ma-filters-row {
        margin-bottom: 1.25rem;
      }

      .ma-tab-btn {
        padding: 0.55rem 1.05rem;
        border: 1px solid #e2e2da;
        border-radius: 8px;
        background: var(--ma-white);
        color: #52524c;
        font-family: var(--ma-font-sans);
        font-size: 0.88rem;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;

        &:hover {
          background: #f5f4ef;
          color: #1c1c1a;
        }

        &.is-active {
          background: #1c1c1a;
          border-color: #1c1c1a;
          color: var(--ma-white);
        }
      }

      .ma-toast {
        padding: 0.85rem 1.1rem;
        background: #f2f1ec;
        border: 1px solid #d8d8cf;
        border-radius: 10px;
        margin-bottom: 1rem;
      }

      .ma-cal-layout,
      .ma-sync-grid {
        display: grid;
        gap: 1.25rem;

        @media (min-width: 960px) {
          grid-template-columns: 1fr 1fr;
          align-items: start;
        }
      }

      .ma-card-box {
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.025);
        padding: 1.45rem;
      }

      .ma-cal-nav {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .ma-cal-weekdays,
      .ma-cal-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.35rem;
      }

      .ma-cal-weekdays {
        text-align: center;
        color: var(--ma-muted);
        margin-bottom: 0.45rem;
      }

      .ma-cal-cell {
        min-height: 62px;
        border: 1px solid #eaeae4;
        border-radius: 8px;
        background: var(--ma-white);
        padding: 0.38rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: flex-start;
        cursor: pointer;
        transition: border-color 140ms ease, background-color 140ms ease;

        &.is-other-month {
          opacity: 0.35;
        }

        &.has-open {
          background: #fafaf7;
          border-color: #d4d4cc;
        }

        &.is-selected {
          background: #1c1c1a;
          color: var(--ma-white);
          border-color: #1c1c1a;
        }
      }

      .ma-cal-cell__num {
        font-weight: 600;
        font-size: 0.85rem;
      }

      .ma-cal-cell__dots {
        display: flex;
        gap: 0.25rem;
        flex-wrap: wrap;
      }

      .ma-dot {
        font-family: var(--ma-font-mono);
        font-size: 0.62rem;
        padding: 0.08rem 0.28rem;
      }

      .ma-dot--open {
        background: var(--ma-green-bg);
        color: var(--ma-green);
      }

      .ma-dot--booked {
        background: var(--ma-stone);
        color: var(--ma-black);
      }

      .ma-day-slots,
      .ma-course-list,
      .ma-bookings-list {
        display: flex;
        flex-direction: column;
        gap: 0.7rem;
      }

      .ma-slot-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
        padding: 0.85rem;
        border: 1px solid #eaeae4;
        border-radius: 10px;
        background: #fafaf7;
      }

      .ma-slot-row__actions {
        display: flex;
        gap: 0.45rem;
        align-items: center;
      }

      .ma-subtabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        margin-bottom: 1.1rem;
      }

      .ma-subtab-btn {
        padding: 0.42rem 0.9rem;
        border: 1px solid #e2e2da;
        border-radius: 999px;
        background: #ffffff;
        color: #55554e;
        font-family: var(--ma-font-sans);
        font-size: 0.85rem;
        font-weight: 500;
        cursor: pointer;

        &.is-active {
          background: #efeee8;
          border-color: #c8c8be;
          color: #181816;
          font-weight: 600;
        }
      }

      .ma-weekly-head,
      .ma-day-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 0.75rem 1rem;
        flex-wrap: wrap;
        margin-bottom: 1rem;
      }

      .ma-weekly-grid {
        display: grid;
        gap: 0.65rem;
        grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
      }

      .ma-weekly-day {
        padding: 0.75rem;
        border: 1px solid #e2e2da;
        border-radius: 10px;
        background: #ffffff;
        display: flex;
        flex-direction: column;
        gap: 0.55rem;

        &.is-closed {
          background: #fafaf7;
          opacity: 0.75;
        }
      }

      .ma-weekly-day__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.4rem;
      }

      .ma-weekly-day__toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        font-size: 0.8rem;
        cursor: pointer;
      }

      .ma-weekly-day__times {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }

      .ma-weekly-foot {
        margin-top: 1.1rem;
        padding-top: 1rem;
        border-top: 1px solid #ecece6;
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 1rem;
      }

      .ma-dot--blocked {
        background: var(--ma-amber-bg);
        color: var(--ma-amber);
      }

      .ma-cal-cell.is-blocked {
        border-color: #f5d08a;
        background: #fffbeb;
      }

      .ma-day-blocks {
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
      }

      .ma-block-chip {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding: 0.65rem 0.85rem;
        background: #fffbeb;
        border: 1px solid #f5d08a;
        border-radius: 8px;
        font-size: 0.88rem;
      }

      .ma-slot-row.is-muted {
        opacity: 0.55;
      }

      .ma-stack {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .ma-limits-list {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
      }

      .ma-limit-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        flex-wrap: wrap;
        padding: 0.95rem 1.05rem;
        border: 1px solid #eaeae4;
        border-radius: 10px;
        background: #fafaf7;
      }

      .ma-stepper {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        background: #ffffff;
        border: 1px solid #d5d5cd;
        border-radius: 8px;
        padding: 0.25rem;
      }

      .ma-step-btn {
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 6px;
        background: #f2f1ec;
        color: #1c1c1a;
        font-size: 1.05rem;
        font-weight: 600;
        cursor: pointer;

        &:hover {
          background: #e5e4dc;
        }
      }

      .ma-step-val {
        min-width: 82px;
        text-align: center;
        font-weight: 500;
      }

      .ma-subpanel {
        margin-top: 1.25rem;
        padding-top: 1rem;
        border-top: 1px solid var(--ma-border);
      }

      .ma-weekday-checks {
        display: flex;
        flex-wrap: wrap;
        gap: 0.65rem;
        margin-block: 0.65rem;
      }

      .ma-check {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        cursor: pointer;
      }

      .ma-row2,
      .ma-row3 {
        display: grid;
        gap: 0.6rem;
      }

      .ma-row2 {
        @media (min-width: 640px) {
          grid-template-columns: 1fr 1fr;
        }
      }

      .ma-row3 {
        @media (min-width: 640px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .ma-input,
      .ma-input-sm {
        width: 100%;
        padding: 0.62rem 0.82rem;
        border: 1px solid #d5d5cd;
        border-radius: 8px;
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
        transition: border-color 150ms ease, box-shadow 150ms ease;

        &:focus {
          outline: none;
          border-color: #1c1c1a;
          box-shadow: 0 0 0 3px rgba(28, 28, 26, 0.08);
        }
      }

      .ma-booking-card {
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.025);
        padding: 1.35rem;
        display: flex;
        flex-direction: column;
        gap: 0.8rem;

        &.is-ready {
          border: 1.5px solid var(--ma-green);
        }
      }

      .ma-booking-card__top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 0.75rem;
        flex-wrap: wrap;

        .ma-h3 {
          margin: 0.25rem 0 0;
        }
      }

      .ma-pill--ready {
        background: var(--ma-green-bg);
        color: var(--ma-green);
        border-color: var(--ma-green);
      }

      .ma-booking-card__controls,
      .ma-booking-card__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        align-items: flex-end;
      }

      .ma-ctrl {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        min-width: 160px;
      }

      .ma-pack-box {
        padding: 0.9rem;
        background: #fafaf7;
        border: 1px solid #eaeae4;
        border-radius: 10px;
      }

      .ma-pack-dates,
      .ma-email-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .ma-x-btn {
        background: none;
        border: none;
        cursor: pointer;
        font-weight: 700;
        padding: 0 0.15rem;
      }

      .ma-muted {
        color: var(--ma-muted);
      }
    `,
  ],
})
export class AdminCoursesPage {
  readonly coursesService = inject(CoursesService);
  readonly bookingsService = inject(BookingsService);
  readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  readonly activeTab = signal<CoursesAdminTab>('calendar');
  readonly calendarSubTab = signal<CalendarSubTab>('schedule');
  readonly seedMessage = signal<string | null>(null);
  readonly copiedIcal = signal<boolean>(false);
  readonly bulkMsg = signal<string | null>(null);
  readonly savingSchedule = signal<boolean>(false);

  // Weekly hours, limits & blocks
  schedUseWeekly = true;
  schedWeekly: Array<{
    weekday: WeeklyDaySchedule['weekday'];
    enabled: boolean;
    startTime: string;
    endTime: string;
  }> = DEFAULT_WEEKLY_HOURS.map((d) => ({ ...d }));
  schedStepMinutes = 180;
  schedDefaultCap = 6;
  schedMinNoticeHours = 24;
  schedMaxAdvanceDays = 60;
  schedAllowReschedule = true;
  schedAllowCancel = true;
  schedCancelMinHours = 12;

  blkMultiDay = false;
  blkAllDay = false;
  blkStartDate = new Date().toISOString().slice(0, 10);
  blkEndDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  blkStartTime = '11:00';
  blkEndTime = '12:00';
  blkNote = '';

  // Calendar state
  readonly activeMonth = signal<Date>(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  readonly selectedDayIso = signal<string>(new Date().toISOString().slice(0, 10));

  readonly weekdayOptions = [
    { day: 1, label: 'Lun' },
    { day: 2, label: 'Mar' },
    { day: 3, label: 'Mer' },
    { day: 4, label: 'Gio' },
    { day: 5, label: 'Ven' },
    { day: 6, label: 'Sab' },
    { day: 0, label: 'Dom' },
  ] as const;

  readonly bookingFilters: ReadonlyArray<{ id: BookingFilter; label: string }> = [
    { id: 'all', label: 'Tutte' },
    { id: 'pending', label: 'Da confermare' },
    { id: 'firing', label: 'In cottura' },
    { id: 'ready_for_pickup', label: 'Pronte al ritiro' },
    { id: 'pack', label: 'Pacchetti 4 lezioni' },
  ];

  readonly bookingFilter = signal<BookingFilter>('all');
  readonly bulkWeekdays = signal<Set<number>>(new Set([4, 6]));

  // Slot form
  slotStart = '18:00';
  slotEnd = '20:00';
  slotCapacity = 6;
  slotCourseId = '';

  // Bulk form
  bulkStartDate = new Date().toISOString().slice(0, 10);
  bulkWeeks = 4;
  bulkCapacity = 6;
  bulkStartTime = '18:00';
  bulkEndTime = '20:00';

  // Pack extra date inputs
  packDateIso = new Date().toISOString().slice(0, 10);
  packStartTime = '18:00';

  // Course CRUD form
  courseFormId = '';
  cTitleIt = '';
  cTitleEn = '';
  cBadgeIt = 'CORSO';
  cPriceEur = 45;
  cLessonsCount = 1;
  cDurationIt = '2 ore · Roma';
  cHasAperitivo = false;
  cDescIt = '';

  // Admin emails
  newAdminEmail = '';
  readonly adminEmails = computed(() => this.coursesService.notificationConfig().adminNotificationEmails);

  readonly icalFeedUrl = computed(() => {
    const token = this.coursesService.notificationConfig().icalFeedToken;
    if (!token) return 'Genera un token o esegui Seed per ottenere il feed iCal';
    const envFlag = environment.envName === 'DEV' ? 'dev' : 'prod';
    return `${environment.siteUrl}/api/ical?env=${envFlag}&token=${token}`;
  });

  readonly monthLabel = computed(() =>
    this.activeMonth().toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }),
  );

  readonly calendarCells = computed<readonly CalendarDayCell[]>(() => {
    const monthStart = this.activeMonth();
    const year = monthStart.getFullYear();
    const month = monthStart.getMonth();
    const firstWeekdayMon0 = (monthStart.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - firstWeekdayMon0);

    const slotByDate = new Map<string, CourseSlotDoc[]>();
    for (const s of this.coursesService.slots()) {
      const arr = slotByDate.get(s.dateIso) ?? [];
      arr.push(s);
      slotByDate.set(s.dateIso, arr);
    }

    const blockedDateSet = new Set<string>();
    for (const blk of this.coursesService.schedulingConfig().blockedTimes) {
      // Mark dates covered by rules for quick calendar badge visibility
      let cur = new Date(`${blk.startDateIso}T12:00:00`);
      const end = new Date(`${blk.endDateIso}T12:00:00`);
      for (let guard = 0; guard < 120 && cur <= end; guard += 1) {
        const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
        blockedDateSet.add(iso);
        cur.setDate(cur.getDate() + 1);
      }
    }

    const cells: CalendarDayCell[] = [];
    for (let i = 0; i < 42; i += 1) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      const dateIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const daySlots = slotByDate.get(dateIso) ?? [];
      cells.push({
        dateIso,
        dayNumber: d.getDate(),
        inMonth: d.getMonth() === month,
        openCount: daySlots.filter((s) => s.status === 'open').length,
        bookedSeats: daySlots.reduce((acc, s) => acc + s.bookedCount, 0),
        closedCount: daySlots.filter((s) => s.status !== 'open').length,
        blockedByRule: blockedDateSet.has(dateIso),
      });
    }
    return cells;
  });

  readonly slotsForSelectedDay = computed(() =>
    this.coursesService.slots().filter((s) => s.dateIso === this.selectedDayIso()),
  );

  readonly blocksForSelectedDay = computed(() =>
    this.coursesService.getBlockedRangesForDate(this.selectedDayIso()),
  );

  readonly filteredBookings = computed(() => {
    const f = this.bookingFilter();
    const list = this.bookingsService.bookings();
    if (f === 'pending') return list.filter((b) => b.bookingStatus === 'pending');
    if (f === 'firing') return list.filter((b) => b.pieceStatus === 'firing');
    if (f === 'ready_for_pickup') return list.filter((b) => b.pieceStatus === 'ready_for_pickup');
    if (f === 'pack') return list.filter((b) => b.lessonsCount > 1);
    return list;
  });

  constructor() {
    void this.coursesService.loadNotificationConfig();
    void this.bookingsService.loadBookings();

    effect(() => {
      const cfg = this.coursesService.schedulingConfig();
      this.schedUseWeekly = cfg.useWeeklyHours;
      this.schedWeekly = cfg.weeklyHours.map((d) => ({ ...d }));
      this.schedStepMinutes = cfg.slotStepMinutes;
      this.schedDefaultCap = cfg.defaultMaxCapacity;
      this.schedMinNoticeHours = cfg.minNoticeHours;
      this.schedMaxAdvanceDays = cfg.maxAdvanceDays;
      this.schedAllowReschedule = cfg.allowReschedule;
      this.schedAllowCancel = cfg.allowCancel;
      this.schedCancelMinHours = cfg.cancelRescheduleMinHours;
    });

    effect(() => {
      this.seo.updatePage({
        title: 'Gestione Corsi & Calendario',
        description: 'MEA ASTRA Backoffice Courses & Calendar',
        path: '/admin/corsi',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }

  async runSeed(): Promise<void> {
    this.seedMessage.set(null);
    const res = await this.coursesService.seedInitialCoursesAndSlots();
    this.seedMessage.set(
      `Seed completato: ${res.coursesCount} corsi, ${res.slotsCreated} slot creati.`,
    );
  }

  shiftMonth(delta: number): void {
    const cur = this.activeMonth();
    this.activeMonth.set(new Date(cur.getFullYear(), cur.getMonth() + delta, 1));
  }

  async setSlotStatus(slot: CourseSlotDoc, status: SlotStatus): Promise<void> {
    await this.coursesService.toggleSlotStatus(slot, status);
  }

  async addSingleSlot(): Promise<void> {
    await this.coursesService.saveSlot({
      dateIso: this.selectedDayIso(),
      startTime: this.slotStart,
      endTime: this.slotEnd,
      courseId: this.slotCourseId || null,
      maxCapacity: this.slotCapacity,
      status: 'open',
    });
  }

  toggleBulkWeekday(day: number): void {
    const next = new Set(this.bulkWeekdays());
    if (next.has(day)) next.delete(day);
    else next.add(day);
    this.bulkWeekdays.set(next);
  }

  async runBulkCreate(): Promise<void> {
    const created = await this.coursesService.bulkCreateSlots({
      startDateIso: this.bulkStartDate,
      weeks: this.bulkWeeks,
      weekdays: Array.from(this.bulkWeekdays()),
      startTime: this.bulkStartTime,
      endTime: this.bulkEndTime,
      maxCapacity: this.bulkCapacity,
      courseId: null,
    });
    this.bulkMsg.set(`Creati ${created} nuovi slot.`);
  }

  weekdayLabel(wd: number): string {
    return this.weekdayOptions.find((o) => o.day === wd)?.label ?? '';
  }

  async saveAndSyncWeekly(): Promise<void> {
    this.savingSchedule.set(true);
    try {
      const current = this.coursesService.schedulingConfig();
      const res = await this.coursesService.syncWeeklyScheduleToSlots({
        ...current,
        useWeeklyHours: this.schedUseWeekly,
        weeklyHours: this.schedWeekly.map((d) => ({ ...d })),
        slotStepMinutes: this.schedStepMinutes,
        defaultMaxCapacity: this.schedDefaultCap,
      });
      this.seedMessage.set(
        `Orari settimanali salvati: ${res.created} fasce generate, ${res.removed} rimosse (le date già prenotate sono intatte).`,
      );
    } finally {
      this.savingSchedule.set(false);
    }
  }

  quickBlockDay(dateIso: string): void {
    this.blkStartDate = dateIso;
    this.blkEndDate = dateIso;
    this.blkMultiDay = false;
    this.calendarSubTab.set('blocks');
  }

  async saveBlockedTime(): Promise<void> {
    if (!this.blkStartDate) return;
    await this.coursesService.addBlockedTime({
      startDateIso: this.blkStartDate,
      endDateIso: this.blkMultiDay ? this.blkEndDate || this.blkStartDate : this.blkStartDate,
      allDay: this.blkMultiDay ? true : this.blkAllDay,
      startTime: this.blkStartTime,
      endTime: this.blkEndTime,
      note: this.blkNote,
    });
    this.blkNote = '';
    this.seedMessage.set(`Blocco salvato dal ${this.blkStartDate} senza modificare gli orari settimanali.`);
  }

  adjustLimit(
    field: 'minNoticeHours' | 'maxAdvanceDays' | 'cancelRescheduleMinHours',
    delta: number,
  ): void {
    if (field === 'minNoticeHours') {
      this.schedMinNoticeHours = Math.max(0, this.schedMinNoticeHours + delta);
    } else if (field === 'maxAdvanceDays') {
      this.schedMaxAdvanceDays = Math.max(1, this.schedMaxAdvanceDays + delta);
    } else {
      this.schedCancelMinHours = Math.max(0, this.schedCancelMinHours + delta);
    }
  }

  async saveLimits(): Promise<void> {
    const current = this.coursesService.schedulingConfig();
    await this.coursesService.saveSchedulingConfig({
      ...current,
      minNoticeHours: this.schedMinNoticeHours,
      maxAdvanceDays: this.schedMaxAdvanceDays,
      allowReschedule: this.schedAllowReschedule,
      allowCancel: this.schedAllowCancel,
      cancelRescheduleMinHours: this.schedCancelMinHours,
    });
    this.seedMessage.set('Limiti di pianificazione salvati!');
  }

  courseNameById(courseId: string | null): string {
    if (!courseId) return 'Tutti i corsi';
    return this.coursesService.courses().find((c) => c.id === courseId)?.title.it ?? courseId;
  }

  async markReadyViaWhatsapp(b: BookingDoc): Promise<void> {
    if (b.pieceStatus !== 'ready_for_pickup' || !b.pickupNotifiedAtMs) {
      await this.bookingsService.updateBooking(b.id, {
        pieceStatus: 'ready_for_pickup',
        pickupNotifiedAtMs: Date.now(),
      });
    }
    this.seedMessage.set(`WhatsApp pronto per ${b.customer.fullName} — stato aggiornato a "Pronto per il ritiro".`);
  }

  async notifyReady(b: BookingDoc): Promise<void> {
    const res = await this.bookingsService.markReadyAndNotifyEmail(b);
    this.seedMessage.set(
      res.emailSent
        ? `Stato aggiornato a "Pronto per il ritiro" ed email inviata a ${b.customer.email}.`
        : `Stato aggiornato a "Pronto per il ritiro" (email Resend non inviata finché RESEND_API_KEY non è configurata; usa "Avvisa Ritiro WhatsApp").`,
    );
  }

  async addPackDate(b: BookingDoc): Promise<void> {
    if (!this.packDateIso) return;
    const endHour = String((Number.parseInt(this.packStartTime.slice(0, 2), 10) + 2) % 24).padStart(2, '0');
    const next = [
      ...b.additionalDates,
      {
        dateIso: this.packDateIso,
        startTime: this.packStartTime,
        endTime: `${endHour}:${this.packStartTime.slice(3, 5)}`,
      },
    ];
    await this.bookingsService.updateBooking(b.id, { additionalDates: next });
  }

  async removePackDate(b: BookingDoc, index: number): Promise<void> {
    const next = b.additionalDates.filter((_, i) => i !== index);
    await this.bookingsService.updateBooking(b.id, { additionalDates: next });
  }

  editCourse(c: CourseDoc): void {
    this.courseFormId = c.id;
    this.cTitleIt = c.title.it;
    this.cTitleEn = c.title.en;
    this.cBadgeIt = c.badge.it;
    this.cPriceEur = c.priceEur;
    this.cLessonsCount = c.lessonsCount;
    this.cDurationIt = c.duration.it;
    this.cHasAperitivo = c.hasAperitivo;
    this.cDescIt = c.description.it;
  }

  resetCourseForm(): void {
    this.courseFormId = '';
    this.cTitleIt = '';
    this.cTitleEn = '';
    this.cBadgeIt = 'CORSO';
    this.cPriceEur = 45;
    this.cLessonsCount = 1;
    this.cDurationIt = '2 ore · Roma';
    this.cHasAperitivo = false;
    this.cDescIt = '';
  }

  async saveCourse(): Promise<void> {
    if (this.cTitleIt.trim().length < 2) return;
    await this.coursesService.saveCourse({
      id: this.courseFormId || undefined,
      slug: this.cTitleIt,
      badge: { it: this.cBadgeIt || 'CORSO', en: this.cBadgeIt || 'COURSE' },
      title: { it: this.cTitleIt.trim(), en: this.cTitleEn.trim() || this.cTitleIt.trim() },
      duration: { it: this.cDurationIt || '2 ore · Roma', en: this.cDurationIt || '2 hours · Rome' },
      durationMinutes: this.cHasAperitivo ? 180 : 120,
      priceEur: this.cPriceEur,
      lessonsCount: this.cLessonsCount,
      hasAperitivo: this.cHasAperitivo,
      active: true,
      sortOrder: this.coursesService.courses().length + 1,
      description: { it: this.cDescIt.trim(), en: this.cDescIt.trim() },
    });
    this.resetCourseForm();
  }

  async addAdminEmail(): Promise<void> {
    const email = this.newAdminEmail.trim().toLowerCase();
    if (!email.includes('@')) return;
    const current = this.coursesService.notificationConfig();
    if (current.adminNotificationEmails.includes(email)) {
      this.newAdminEmail = '';
      return;
    }
    await this.coursesService.saveNotificationConfig({
      ...current,
      adminNotificationEmails: [...current.adminNotificationEmails, email],
    });
    this.newAdminEmail = '';
  }

  async removeAdminEmail(email: string): Promise<void> {
    const current = this.coursesService.notificationConfig();
    const next = current.adminNotificationEmails.filter((e) => e !== email);
    if (next.length === 0) return;
    await this.coursesService.saveNotificationConfig({
      ...current,
      adminNotificationEmails: next,
    });
  }

  async copyIcalUrl(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.icalFeedUrl());
      this.copiedIcal.set(true);
      setTimeout(() => this.copiedIcal.set(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  }

  exportAllBookingsIcs(): void {
    const ics = buildMultiBookingIcs(this.bookingsService.bookings());
    downloadIcsFile('mea-astra-corsi.ics', ics);
  }
}

import { CommonModule } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { COURSES_SEED, CourseSeedItem } from '../../core/data/catalog-seed.data';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';

@Component({
  selector: 'app-courses-page',
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    UpdateBannerComponent,
    SiteHeaderComponent,
    SiteFooterComponent,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <app-site-header />

      <main>
        <section class="ma-section">
          <div class="ma-container ma-courses-hero">
            <div>
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.courses.eyebrow) }}</p>
              <h1 class="ma-h1">{{ i18n.pick(i18n.strings.courses.title) }}</h1>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.courses.subtitle) }}</p>
            </div>
            <div class="ma-img-frame ma-courses-hero__img">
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
              @for (course of courses; track course.id) {
                <article
                  class="ma-course-card"
                  [class.is-highlighted]="selectedSlug() === course.slug"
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
                  </div>

                  <div class="ma-course-card__actions">
                    <a
                      [href]="buildWhatsappBooking(course)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="ma-btn"
                    >
                      {{ i18n.pick(i18n.strings.courses.bookWhatsapp) }}
                    </a>
                    <a [href]="buildEmailBooking(course)" class="ma-btn ma-btn--outline">
                      {{ i18n.pick(i18n.strings.courses.bookEmail) }}
                    </a>
                  </div>
                </article>
              }
            </div>

            <aside class="ma-note-box ma-mono">
              {{ i18n.pick(i18n.strings.courses.m3CalendarNote) }}
            </aside>
          </div>
        </section>

        <section class="ma-section">
          <div class="ma-container">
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
      }

      .ma-course-card__price {
        display: block;
        font-size: 1.85rem;
        font-weight: 600;
        line-height: 1.1;
      }

      .ma-course-card__inc {
        color: var(--ma-muted);
      }

      .ma-course-card__actions {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }

      .ma-note-box {
        margin-top: 2rem;
        padding: 1rem 1.2rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-white);
        color: var(--ma-muted);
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
    `,
  ],
})
export class CoursesPage {
  readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);

  readonly courses = COURSES_SEED;
  readonly selectedSlug = signal<string | null>(null);

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      this.selectedSlug.set(params.get('corso'));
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
    });
  }

  buildWhatsappBooking(course: CourseSeedItem): string {
    const title = this.i18n.pick(course.title);
    const msg =
      this.i18n.lang() === 'en'
        ? `Hi MEA ASTRA! I would like to book "${title}" (${course.priceEur}€). Could you share the next available dates?`
        : `Ciao MEA ASTRA! Vorrei prenotare "${title}" (${course.priceEur}€). Quali sono le prossime date disponibili?`;
    return `https://wa.me/393895519583?text=${encodeURIComponent(msg)}`;
  }

  buildEmailBooking(course: CourseSeedItem): string {
    const title = this.i18n.pick(course.title);
    const subject = `Prenotazione Corso — ${title}`;
    const body =
      this.i18n.lang() === 'en'
        ? `Hello Barbara,\nI would like to book "${title}" (${course.priceEur}€).`
        : `Ciao Barbara,\nvorrei informazioni per prenotare "${title}" (${course.priceEur}€).`;
    return `mailto:mea.astra.ceramic@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}

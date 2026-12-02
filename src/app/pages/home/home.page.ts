import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { COURSES_SEED } from '../../core/data/catalog-seed.data';
import { CatalogService } from '../../core/services/catalog.service';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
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
        <!-- HERO EDITORIALE -->
        <section class="ma-section ma-hero">
          <div class="ma-container ma-hero__grid">
            <div class="ma-hero__copy">
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.home.eyebrow) }}</p>
              <h1 class="ma-h1">{{ i18n.pick(i18n.strings.home.heroTitle) }}</h1>
              <p class="ma-lead ma-hero__subtitle">
                {{ i18n.pick(i18n.strings.home.heroSubtitle) }}
              </p>
              <p class="ma-body ma-hero__body">
                {{ i18n.pick(i18n.strings.home.heroBody) }}
              </p>
              <div class="ma-hero__actions">
                <a routerLink="/archivio" class="ma-btn">
                  {{ i18n.pick(i18n.strings.home.ctaArchive) }}
                </a>
                <a routerLink="/corsi" class="ma-btn ma-btn--outline">
                  {{ i18n.pick(i18n.strings.home.ctaCourses) }}
                </a>
              </div>
            </div>

            <div class="ma-img-frame ma-hero__media">
              <img
                src="assets/images/mea-astra-hero-ceramics.jpg"
                alt="MEA ASTRA — Ceramiche scultoree e artigianali fatte a mano a Roma"
                loading="eager"
              />
            </div>
          </div>
        </section>

        <!-- COLLEZIONE IN EVIDENZA: FEELING THORN? -->
        <section class="ma-section ma-section--gallery">
          <div class="ma-container ma-split">
            <div class="ma-img-frame ma-split__media">
              <img
                src="assets/images/feeling-thorn-collection.jpg"
                alt="Feeling thorn — collezione ceramiche artigianali MEA ASTRA"
                loading="lazy"
              />
            </div>

            <div class="ma-split__copy">
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.home.featuredEyebrow) }}</p>
              <h2 class="ma-h2">{{ i18n.pick(i18n.strings.home.featuredTitle) }}</h2>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.home.featuredBody) }}</p>

              <div class="ma-preview-grid">
                @for (item of featuredPieces(); track item.id) {
                  <a routerLink="/archivio" class="ma-preview-card">
                    <div class="ma-img-frame ma-preview-card__img">
                      <img
                        [src]="catalog.getPrimaryImageUrl(item)"
                        [alt]="i18n.pick(catalog.getPrimaryAlt(item))"
                        loading="lazy"
                      />
                    </div>
                    <div class="ma-preview-card__meta">
                      <span class="ma-preview-card__name">{{ item.name }}</span>
                      <span class="ma-mono ma-preview-card__price">{{ i18n.pick(item.priceShort) }}</span>
                    </div>
                  </a>
                }
              </div>

              <a routerLink="/archivio" class="ma-btn ma-btn--outline">
                {{ i18n.pick(i18n.strings.home.ctaArchive) }}
              </a>
            </div>
          </div>
        </section>

        <!-- CORSI DI CERAMICA SU ROMA -->
        <section class="ma-section">
          <div class="ma-container ma-split ma-split--reverse">
            <div class="ma-split__copy">
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.home.coursesEyebrow) }}</p>
              <h2 class="ma-h2">{{ i18n.pick(i18n.strings.home.coursesTitle) }}</h2>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.home.coursesSubtitle) }}</p>

              <div class="ma-course-strip">
                @for (course of courses; track course.id) {
                  <a
                    routerLink="/corsi"
                    [queryParams]="{ corso: course.slug }"
                    class="ma-course-strip__item"
                  >
                    <div class="ma-course-strip__left">
                      <span class="ma-mono ma-course-strip__badge">{{ i18n.pick(course.badge) }}</span>
                      <strong class="ma-course-strip__title">{{ i18n.pick(course.title) }}</strong>
                    </div>
                    <div class="ma-course-strip__right">
                      <span class="ma-course-strip__price">{{ course.priceEur }} €</span>
                      <span class="ma-mono ma-course-strip__meta">{{ i18n.pick(course.duration) }}</span>
                    </div>
                    <span class="ma-course-strip__arrow" aria-hidden="true">&rarr;</span>
                  </a>
                }
              </div>

              <a routerLink="/corsi" class="ma-btn">
                {{ i18n.pick(i18n.strings.home.ctaCourses) }}
              </a>
            </div>

            <div class="ma-img-frame ma-split__media">
              <img
                src="assets/images/corsi-ceramica-roma-studio.jpg"
                alt="Corsi di ceramica a Roma nello studio MEA ASTRA"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        <!-- SPAZIO SICURO E INCLUSIVO -->
        <section class="ma-section ma-section--stone ma-inclusive">
          <div class="ma-container ma-inclusive__inner">
            <p class="ma-eyebrow">MEA ASTRA · ROMA</p>
            <p class="ma-h2 ma-inclusive__quote">
              {{ i18n.pick(i18n.strings.home.inclusiveBanner) }}
            </p>
          </div>
        </section>
      </main>

      <app-site-footer />
    </ion-content>
  `,
  styles: [
    `
      .ma-hero__grid,
      .ma-split {
        display: grid;
        gap: clamp(1.75rem, 4vw, 3.5rem);
        align-items: center;

        @media (min-width: 900px) {
          grid-template-columns: 1.05fr 0.95fr;
        }
      }

      .ma-split--reverse {
        @media (min-width: 900px) {
          grid-template-columns: 1fr 0.95fr;
        }
      }

      .ma-hero__subtitle {
        margin: 0 0 0.9rem;
        font-weight: 500;
      }

      .ma-hero__body {
        margin: 0 0 2rem;
        color: var(--ma-muted);
      }

      .ma-hero__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
      }

      .ma-hero__media {
        aspect-ratio: 4 / 5;
        max-height: 620px;
        width: 100%;
      }

      .ma-split__media {
        aspect-ratio: 4 / 5;
        width: 100%;
      }

      .ma-preview-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
        margin-block: 1.75rem;
      }

      .ma-preview-card {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        background: var(--ma-white);
        border: 1px solid var(--ma-border);
        padding: 0.65rem;

        &:hover .ma-preview-card__img img {
          transform: scale(1.03);
        }
      }

      .ma-preview-card__img {
        aspect-ratio: 1 / 1;
        background: #f6f6f4;

        img {
          object-fit: contain;
        }
      }

      .ma-preview-card__meta {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.94rem;
      }

      .ma-preview-card__name {
        font-weight: 500;
        line-height: 1.25;
      }

      .ma-preview-card__price {
        color: var(--ma-black);
      }

      .ma-course-strip {
        display: grid;
        gap: 0.85rem;
        margin-block: 1.75rem;
      }

      .ma-course-strip__item {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto auto;
        align-items: center;
        gap: 0.75rem 1.15rem;
        padding: 1rem 1.15rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-gallery);
        color: var(--ma-black);
        cursor: pointer;
        transition: background-color 180ms ease, transform 180ms ease;

        &:hover {
          background: var(--ma-white);

          .ma-course-strip__arrow {
            transform: translateX(3px);
          }
        }
      }

      .ma-course-strip__left {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
        min-width: 0;
      }

      .ma-course-strip__badge {
        font-size: 0.68rem;
        color: var(--ma-muted);
      }

      .ma-course-strip__title {
        font-weight: 600;
        font-size: 1.02rem;
        line-height: 1.25;
      }

      .ma-course-strip__right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 0.2rem;
        text-align: right;
        white-space: nowrap;
      }

      .ma-course-strip__price {
        font-weight: 600;
        font-size: 1.05rem;
        line-height: 1.2;
      }

      .ma-course-strip__meta {
        font-size: 0.68rem;
        color: var(--ma-muted);
      }

      .ma-course-strip__arrow {
        font-family: var(--ma-font-mono);
        font-size: 0.95rem;
        transition: transform 180ms ease;
      }

      .ma-inclusive__inner {
        text-align: center;
        max-width: 780px;
      }

      .ma-inclusive__quote {
        margin: 0;
        font-size: clamp(1.3rem, 2.4vw, 1.95rem);
      }
    `,
  ],
})
export class HomePage {
  readonly i18n = inject(I18nService);
  readonly catalog = inject(CatalogService);
  private readonly seo = inject(SeoService);

  readonly featuredPieces = computed(() => {
    const all = this.catalog.products();
    const flagged = all.filter((p) => p.featured);
    return (flagged.length >= 2 ? flagged : all).slice(0, 2);
  });
  readonly courses = COURSES_SEED;

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      this.seo.updatePage({
        title:
          lang === 'en'
            ? 'MEA ASTRA — Handcrafted Design Ceramics & Workshops in Rome'
            : 'MEA ASTRA — Ceramiche Artigianali di Design & Corsi a Roma',
        description:
          lang === 'en'
            ? 'Sculptural and functional handmade ceramics for contemporary lived-in homes. Pottery workshops in Rome.'
            : 'Ceramiche artigianali di design per la casa contemporanea e corsi di ceramica a Roma. Pezzi unici e sculture fatte a mano.',
        path: '/',
        lang,
      });
    });
  }
}

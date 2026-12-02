import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CatalogService } from '../../core/services/catalog.service';
import { CoursesService } from '../../core/services/courses.service';
import { I18nService } from '../../core/services/i18n.service';
import { PromosService } from '../../core/services/promos.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    UpdateBannerComponent,
    SiteHeaderComponent,
    SiteFooterComponent,
    RevealOnScrollDirective,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <app-site-header />

      <main>
        <!-- HERO GALLERY TRIO -->
        <section class="ma-section ma-hero">
          <div class="ma-container ma-hero__grid">
            <div class="ma-hero__copy" appReveal>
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

            <div class="ma-hero__trio">
              <div class="ma-img-frame ma-hero__main-img" appReveal [revealDelay]="80">
                <img
                  src="assets/images/mea-astra-hero-ceramics.jpg"
                  alt="MEA ASTRA — Ceramiche scultoree e artigianali fatte a mano a Roma"
                  loading="eager"
                />
              </div>
              <div class="ma-hero__side-pair">
                <div class="ma-img-frame ma-hero__sub-img" appReveal [revealDelay]="160">
                  <img
                    src="assets/images/products/im-thorn-espresso-cup.jpg"
                    alt="I'm Thorn Espresso Cup — ceramica nera con spine MEA ASTRA"
                    loading="eager"
                  />
                </div>
                <div class="ma-img-frame ma-hero__sub-img" appReveal [revealDelay]="240">
                  <img
                    src="assets/images/products/angel-thorns-mug.jpg"
                    alt="Angel Thorns Mug — ceramica smaltata bianca MEA ASTRA"
                    loading="eager"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- PROMO STAGIONALE DINAMICA / FALLBACK AUTOMATICO -->
        @if (promosService.displayedPromo(); as activePromo) {
          <section class="ma-section ma-section--stone ma-promo-band">
            <div class="ma-container ma-promo-grid">
              <div class="ma-img-frame ma-promo__poster" appReveal>
                <img [src]="activePromo.imageUrl" [alt]="i18n.pick(activePromo.title)" loading="lazy" />
              </div>

              <div class="ma-promo__copy" appReveal [revealDelay]="100">
                <div class="ma-promo__top-pills">
                  <span class="ma-pill ma-pill--prod">{{ i18n.pick(activePromo.badge) }}</span>
                  @if (activePromo.showCountdown && !activePromo.isFallback && promoRemainingDays() !== null) {
                    <span class="ma-pill">
                      {{ i18n.pick(i18n.strings.promo.endsIn) }} {{ promoRemainingDays() }}
                      {{ i18n.pick(i18n.strings.promo.days) }}
                    </span>
                  }
                </div>

                <h2 class="ma-h2">{{ i18n.pick(activePromo.title) }}</h2>
                <p class="ma-lead">{{ i18n.pick(activePromo.subtitle) }}</p>

                <div class="ma-promo__actions">
                  <a [routerLink]="activePromo.ctaRoute" class="ma-btn">
                    {{ i18n.pick(activePromo.ctaLabel) }}
                  </a>
                  @if (activePromo.enableQuickForm) {
                    <button
                      type="button"
                      class="ma-btn ma-btn--outline"
                      (click)="quickFormOpen.set(!quickFormOpen())"
                    >
                      {{ i18n.pick(i18n.strings.promo.quickBtn) }}
                    </button>
                  }
                </div>

                @if (quickFormOpen()) {
                  <form class="ma-quick-form" (ngSubmit)="submitPromoQuick()" novalidate>
                    <div class="ma-quick-form__row">
                      <input
                        type="text"
                        name="pqName"
                        [(ngModel)]="pqName"
                        [placeholder]="i18n.pick(i18n.strings.cart.fullName)"
                        class="ma-input"
                        required
                      />
                      <input
                        type="email"
                        name="pqEmail"
                        [(ngModel)]="pqEmail"
                        [placeholder]="i18n.pick(i18n.strings.cart.email)"
                        class="ma-input"
                        required
                      />
                    </div>
                    <textarea
                      name="pqMsg"
                      [(ngModel)]="pqMessage"
                      rows="2"
                      [placeholder]="i18n.pick(i18n.strings.cart.notes)"
                      class="ma-input"
                      required
                    ></textarea>
                    <button type="submit" class="ma-btn ma-btn--sm" [disabled]="pqSending()">
                      {{ i18n.pick(i18n.strings.newsletter.submit) }}
                    </button>
                    @if (pqSent()) {
                      <p class="ma-mono" style="margin: 0;">
                        {{ i18n.pick(i18n.strings.promo.quickSuccess) }}
                      </p>
                    }
                  </form>
                }
              </div>
            </div>
          </section>
        }

        <!-- VETRINA ARCHIVIO CURATA -->
        <section class="ma-section ma-section--gallery">
          <div class="ma-container">
            <div class="ma-showcase-head" appReveal>
              <div>
                <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.home.featuredEyebrow) }}</p>
                <h2 class="ma-h2">{{ i18n.pick(i18n.strings.home.featuredTitle) }}</h2>
                <p class="ma-lead">{{ i18n.pick(i18n.strings.home.featuredBody) }}</p>
              </div>
              <a routerLink="/archivio" class="ma-btn ma-btn--outline">
                {{ i18n.pick(i18n.strings.home.ctaArchive) }}
              </a>
            </div>

            <div class="ma-showcase-grid">
              @for (item of showcasePieces(); track item.id; let idx = $index) {
                <a
                  routerLink="/archivio"
                  class="ma-showcase-card"
                  appReveal
                  [revealDelay]="(idx % 3) * 90"
                >
                  <div class="ma-img-frame ma-showcase-card__img">
                    <img
                      [src]="catalog.getPrimaryImageUrl(item)"
                      [alt]="i18n.pick(catalog.getPrimaryAlt(item))"
                      loading="lazy"
                    />
                  </div>
                  <div class="ma-showcase-card__meta">
                    <span class="ma-showcase-card__name">{{ item.name }}</span>
                    <span class="ma-mono ma-showcase-card__price">{{ i18n.pick(item.priceShort) }}</span>
                  </div>
                </a>
              }
            </div>
          </div>
        </section>

        <!-- DITTICO SCULTURE -->
        @if (sculpturePieces().length > 0) {
          <section class="ma-section">
            <div class="ma-container">
              <div class="ma-showcase-head" appReveal>
                <div>
                  <p class="ma-eyebrow">SCULTURE · PEZZI UNICI</p>
                  <h2 class="ma-h2">{{ i18n.pick(i18n.strings.archive.filterSculptures) }}</h2>
                  <p class="ma-lead">{{ i18n.pick(i18n.strings.archive.sculptureDesc) }}</p>
                </div>
                <a routerLink="/archivio" class="ma-btn ma-btn--outline">
                  {{ i18n.pick(i18n.strings.home.ctaArchive) }}
                </a>
              </div>

              <div class="ma-diptych">
                @for (sc of sculpturePieces(); track sc.id; let idx = $index) {
                  <a
                    routerLink="/archivio"
                    class="ma-diptych-card"
                    appReveal
                    [revealDelay]="idx * 120"
                  >
                    <div class="ma-img-frame ma-diptych-card__img">
                      <img
                        [src]="catalog.getPrimaryImageUrl(sc)"
                        [alt]="i18n.pick(catalog.getPrimaryAlt(sc))"
                        loading="lazy"
                      />
                    </div>
                    <div class="ma-diptych-card__caption">
                      <strong class="ma-h3" style="margin: 0;">{{ sc.name }}</strong>
                      <span class="ma-mono">{{ i18n.pick(sc.priceShort) }}</span>
                    </div>
                  </a>
                }
              </div>
            </div>
          </section>
        }

        <!-- CORSI DI CERAMICA SU ROMA -->
        <section class="ma-section ma-section--gallery">
          <div class="ma-container ma-split ma-split--reverse">
            <div class="ma-split__copy" appReveal>
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.home.coursesEyebrow) }}</p>
              <h2 class="ma-h2">{{ i18n.pick(i18n.strings.home.coursesTitle) }}</h2>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.home.coursesSubtitle) }}</p>

              <div class="ma-course-strip">
                @for (course of activeCourses(); track course.id) {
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

              <div class="ma-hero__actions">
                <a routerLink="/corsi" class="ma-btn">
                  {{ i18n.pick(i18n.strings.home.ctaCourses) }}
                </a>
                <a routerLink="/buoni-regalo" class="ma-btn ma-btn--outline">
                  {{ i18n.pick(i18n.strings.nav.giftCards) }}
                </a>
              </div>
            </div>

            <div class="ma-img-frame ma-split__media" appReveal [revealDelay]="120">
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
          <div class="ma-container ma-inclusive__inner" appReveal>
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
      .ma-split,
      .ma-promo-grid {
        display: grid;
        gap: clamp(1.75rem, 4vw, 3.5rem);
        align-items: center;

        @media (min-width: 900px) {
          grid-template-columns: 1fr 1fr;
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

      .ma-hero__actions,
      .ma-promo__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
      }

      .ma-hero__trio {
        display: grid;
        grid-template-columns: 1.35fr 0.65fr;
        gap: 0.85rem;
        align-items: stretch;
      }

      .ma-hero__main-img {
        aspect-ratio: 4 / 5;
        width: 100%;
      }

      .ma-hero__side-pair {
        display: grid;
        grid-template-rows: 1fr 1fr;
        gap: 0.85rem;
      }

      .ma-hero__sub-img {
        background: #f6f6f4;
        border: 1px solid var(--ma-border);

        img {
          object-fit: contain;
        }
      }

      .ma-promo__poster {
        aspect-ratio: 4 / 3;
        border: 1px solid var(--ma-black);
      }

      .ma-promo__top-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 0.85rem;
      }

      .ma-quick-form {
        margin-top: 1.25rem;
        padding: 1rem;
        background: var(--ma-white);
        border: 1px solid var(--ma-black);
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }

      .ma-quick-form__row {
        display: grid;
        gap: 0.65rem;

        @media (min-width: 600px) {
          grid-template-columns: 1fr 1fr;
        }
      }

      .ma-input {
        width: 100%;
        padding: 0.7rem 0.85rem;
        border: 1px solid var(--ma-black);
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
      }

      .ma-showcase-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1.5rem;
        flex-wrap: wrap;
        margin-bottom: 2rem;
      }

      .ma-showcase-grid {
        display: grid;
        gap: 1.15rem;
        grid-template-columns: repeat(2, 1fr);

        @media (min-width: 960px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-showcase-card {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
        background: var(--ma-white);
        border: 1px solid var(--ma-border);
        padding: 0.75rem;
        transition: border-color 220ms ease;

        &:hover {
          border-color: var(--ma-black);

          .ma-showcase-card__img img {
            transform: scale(1.04);
          }
        }
      }

      .ma-showcase-card__img {
        aspect-ratio: 1 / 1;
        background: #f6f6f4;

        img {
          object-fit: contain;
        }
      }

      .ma-showcase-card__meta {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
      }

      .ma-showcase-card__name {
        font-weight: 500;
        line-height: 1.25;
      }

      .ma-showcase-card__price {
        color: var(--ma-black);
      }

      .ma-diptych {
        display: grid;
        gap: 1.5rem;

        @media (min-width: 768px) {
          grid-template-columns: 1fr 1fr;
        }
      }

      .ma-diptych-card {
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-gallery);
        padding: 0.85rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;

        &:hover .ma-diptych-card__img img {
          transform: scale(1.03);
        }
      }

      .ma-diptych-card__img {
        aspect-ratio: 1 / 1;
        background: #f6f6f4;

        img {
          object-fit: contain;
        }
      }

      .ma-diptych-card__caption {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 1rem;
      }

      .ma-split__media {
        aspect-ratio: 4 / 5;
        width: 100%;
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
        background: var(--ma-white);
        color: var(--ma-black);
        cursor: pointer;
        transition: background-color 180ms ease, transform 180ms ease;

        &:hover {
          background: var(--ma-stone);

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
  readonly coursesService = inject(CoursesService);
  readonly promosService = inject(PromosService);
  private readonly seo = inject(SeoService);

  readonly showcasePieces = computed(() => this.catalog.products().slice(0, 6));
  readonly sculpturePieces = computed(() =>
    this.catalog.products().filter((p) => p.categoryId === 'sculpture').slice(0, 2),
  );
  readonly activeCourses = computed(() =>
    this.coursesService.courses().filter((c) => c.active),
  );

  readonly promoRemainingDays = computed<number | null>(() => {
    const promo = this.promosService.displayedPromo();
    if (!promo || promo.isFallback) return null;
    const end = new Date(`${promo.endDateIso}T23:59:59`).getTime();
    const diff = Math.ceil((end - Date.now()) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff : 0;
  });

  readonly quickFormOpen = signal<boolean>(false);
  readonly pqSending = signal<boolean>(false);
  readonly pqSent = signal<boolean>(false);
  pqName = '';
  pqEmail = '';
  pqMessage = '';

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

  async submitPromoQuick(): Promise<void> {
    if (this.pqSending()) return;
    this.pqSending.set(true);
    this.pqSent.set(false);
    try {
      const promo = this.promosService.displayedPromo();
      const ok = await this.promosService.submitPromoInquiry({
        promoId: promo.id,
        promoTitle: this.i18n.pick(promo.title),
        fullName: this.pqName,
        email: this.pqEmail,
        message: this.pqMessage,
      });
      if (ok) {
        this.pqSent.set(true);
        this.pqName = '';
        this.pqEmail = '';
        this.pqMessage = '';
      }
    } finally {
      this.pqSending.set(false);
    }
  }
}

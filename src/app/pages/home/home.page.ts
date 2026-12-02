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
        <!-- BAND 1: FULL-BLEED EDITORIAL HERO (stile mea-astra.com) -->
        <section class="ma-hero-stage" aria-label="MEA ASTRA — Hero">
          <img
            src="assets/images/mea-astra-hero-ceramics.jpg"
            alt="MEA ASTRA — Ceramiche artigianali di design, tazzine, barattoli, piattini e ciotole fatte a mano a Roma"
            class="ma-hero-stage__bg"
            loading="eager"
          />
          <div class="ma-hero-stage__scrim" aria-hidden="true"></div>

          <div class="ma-container ma-hero-stage__inner">
            <div class="ma-hero-stage__content">
              <p class="ma-eyebrow ma-hero-stage__eyebrow ma-hero-anim ma-hero-anim--1">
                {{ i18n.pick(i18n.strings.home.eyebrow) }}
              </p>
              <h1 class="ma-h1 ma-hero-stage__title ma-hero-anim ma-hero-anim--2">
                {{ i18n.pick(i18n.strings.home.heroTitle) }}
              </h1>
              <p class="ma-lead ma-hero-stage__sub ma-hero-anim ma-hero-anim--3">
                {{ i18n.pick(i18n.strings.home.heroSubtitle) }}
              </p>
              <div class="ma-hero-stage__actions ma-hero-anim ma-hero-anim--4">
                <a routerLink="/archivio" class="ma-btn ma-btn--inverse">
                  {{ i18n.pick(i18n.strings.home.ctaArchive) }}
                </a>
                <a routerLink="/corsi" class="ma-btn ma-btn--inverse-outline">
                  {{ i18n.pick(i18n.strings.home.ctaCourses) }}
                </a>
              </div>
            </div>

            <div class="ma-hero-stage__cue ma-hero-anim ma-hero-anim--4" aria-hidden="true">
              <span class="ma-mono">{{ i18n.pick(i18n.strings.home.scrollCue) }}</span>
              <span class="ma-hero-stage__line"></span>
            </div>
          </div>
        </section>

        <!-- BAND 2: COLLAGE EDITORIALE I — Designing for lived-in homes -->
        <section class="ma-section ma-lookbook-band">
          <div class="ma-container ma-collage-a">
            <div class="ma-collage-a__left">
              <div class="ma-collage-a__copy" appReveal>
                <p class="ma-eyebrow">MEA ASTRA · ROMA</p>
                <h2 class="ma-h1 ma-lookbook-title">
                  {{ i18n.pick(i18n.strings.home.designingTitle) }}
                </h2>
                <p class="ma-lead">
                  {{ i18n.pick(i18n.strings.home.designingSubtitle) }}
                </p>
              </div>

              <figure class="ma-img-frame ma-collage-a__wide" appReveal revealVariant="image" [revealDelay]="140">
                <img
                  src="assets/images/oggetti-domestici-ceramica.jpg"
                  alt="Ciotole artigianali bianche in ceramica terracotta rossa, delicate e funzionali"
                  loading="lazy"
                />
              </figure>
            </div>

            <div class="ma-collage-a__right">
              <figure class="ma-img-frame ma-collage-a__tall" appReveal revealVariant="image" [revealDelay]="260">
                <img
                  src="assets/images/feeling-thorn-collection.jpg"
                  alt="Scultura alternativa in ceramica artistica MEA ASTRA con spine"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </section>

        <!-- BAND 3: COLLAGE EDITORIALE II — Feeling thorn? -->
        <section class="ma-section ma-lookbook-band ma-lookbook-band--warm">
          <div class="ma-container ma-collage-b">
            <div class="ma-collage-b__left">
              <figure class="ma-img-frame ma-collage-b__hero" appReveal revealVariant="image">
                <img
                  src="assets/images/tavola-ceramiche-scultoree.jpg"
                  alt="Tavola apparecchiata con ceramiche artigianali uniche e scultoree MEA ASTRA"
                  loading="lazy"
                />
              </figure>
            </div>

            <div class="ma-collage-b__right">
              <figure class="ma-img-frame ma-collage-b__dove" appReveal revealVariant="image" [revealDelay]="140">
                <img
                  src="assets/images/sculture-ceramica-roma.jpg"
                  alt="Scultura in ceramica bianca artigianale — colomba incatenata MEA ASTRA"
                  loading="lazy"
                />
              </figure>

              <figure class="ma-img-frame ma-collage-b__cups" appReveal revealVariant="image" [revealDelay]="240">
                <img
                  src="assets/images/feeling-thorn-cups.jpg"
                  alt="Tazzine da caffè alternative con spine nere lucide — ceramiche artigianali"
                  loading="lazy"
                />
              </figure>

              <p class="ma-h2 ma-collage-b__caption" appReveal revealVariant="fade" [revealDelay]="300">
                {{ i18n.pick(i18n.strings.home.feelingThornCaption) }}
              </p>
            </div>
          </div>
        </section>

        <!-- BAND 4: COLLAGE EDITORIALE III — Vivi una casa straordinariamente unica -->
        <section class="ma-section ma-lookbook-band">
          <div class="ma-container ma-collage-c">
            <div class="ma-collage-c__left">
              <div class="ma-collage-c__copy" appReveal>
                <h2 class="ma-h2">{{ i18n.pick(i18n.strings.home.uniqueHomeTitle) }}</h2>
                <p class="ma-lead">{{ i18n.pick(i18n.strings.home.uniqueHomeSubtitle) }}</p>
              </div>

              <figure class="ma-img-frame ma-collage-c__jar" appReveal revealVariant="image" [revealDelay]="120">
                <img
                  src="assets/images/barattolo-rosso-metallizzato.jpg"
                  alt="Barattolo in ceramica artigianale, metallizzato e rosso vivo — MEA ASTRA"
                  loading="lazy"
                />
              </figure>

              <div class="ma-collage-c__cta" appReveal [revealDelay]="200">
                <a routerLink="/archivio" class="ma-btn">
                  {{ i18n.pick(i18n.strings.home.ctaArchive) }}
                </a>
              </div>
            </div>

            <div class="ma-collage-c__right">
              <figure class="ma-img-frame ma-collage-c__shelves" appReveal revealVariant="image" [revealDelay]="180">
                <img
                  src="assets/images/mensole-ceramiche-atelier.jpg"
                  alt="Mensole con ceramiche artigianali scultoree e funzionali MEA ASTRA"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </section>

        <!-- BAND 5: VETRINA ARCHIVIO LIVE -->
        <section class="ma-section ma-section--gallery">
          <div class="ma-container">
            <div class="ma-showcase-head" appReveal>
              <div>
                <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.home.featuredEyebrow) }}</p>
                <h2 class="ma-h2">{{ i18n.pick(i18n.strings.archive.title) }}</h2>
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
                  revealVariant="image"
                  [revealDelay]="(idx % 3) * 110"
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

        <!-- BAND 6: PROMO STAGIONALE DINAMICA / FALLBACK AUTOMATICO -->
        @if (promosService.displayedPromo(); as activePromo) {
          <section class="ma-section ma-section--stone ma-promo-band">
            <div class="ma-container ma-promo-grid">
              <div class="ma-img-frame ma-promo__poster" appReveal revealVariant="image">
                <img [src]="activePromo.imageUrl" [alt]="i18n.pick(activePromo.title)" loading="lazy" />
              </div>

              <div class="ma-promo__copy" appReveal [revealDelay]="120">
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

        <!-- BAND 7: FULL-BLEED STUDIO COURSES BANNER + RIGHE CLICCABILI -->
        <section class="ma-courses-banner" aria-label="Corsi di ceramica a Roma">
          <img
            src="assets/images/corsi-ceramica-roma-studio.jpg"
            alt="Ceramista al lavoro in studio — Corsi di ceramica a Roma MEA ASTRA"
            class="ma-courses-banner__bg"
            loading="lazy"
          />
          <div class="ma-courses-banner__scrim" aria-hidden="true"></div>

          <div class="ma-container ma-courses-banner__inner">
            <div class="ma-courses-banner__copy" appReveal>
              <p class="ma-eyebrow ma-courses-banner__eyebrow">
                {{ i18n.pick(i18n.strings.home.coursesEyebrow) }}
              </p>
              <h2 class="ma-h1 ma-courses-banner__title">
                {{ i18n.pick(i18n.strings.home.coursesTitle) }}
              </h2>
              <p class="ma-lead ma-courses-banner__sub">
                {{ i18n.pick(i18n.strings.home.coursesSubtitle) }}
              </p>
              <a routerLink="/corsi" class="ma-btn ma-btn--inverse">
                {{ i18n.pick(i18n.strings.home.ctaCourses) }}
              </a>
            </div>
          </div>
        </section>

        <section class="ma-section ma-courses-list-band">
          <div class="ma-container">
            <div class="ma-course-strip">
              @for (course of activeCourses(); track course.id; let idx = $index) {
                <a
                  routerLink="/corsi"
                  [queryParams]="{ corso: course.slug }"
                  class="ma-course-strip__item"
                  appReveal
                  [revealDelay]="idx * 100"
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
          </div>
        </section>

        <!-- BAND 8: COMMISSIONI SU MISURA -->
        <section class="ma-section ma-section--gallery">
          <div class="ma-container ma-commissions" appReveal>
            <div class="ma-commissions__copy">
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.home.commissionsEyebrow) }}</p>
              <h2 class="ma-h2">{{ i18n.pick(i18n.strings.home.commissionsTitle) }}</h2>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.home.commissionsBody) }}</p>
            </div>

            <div class="ma-commissions__actions">
              <a
                [href]="buildCommissionWhatsapp()"
                target="_blank"
                rel="noopener noreferrer"
                class="ma-btn"
              >
                {{ i18n.pick(i18n.strings.home.commissionsWhatsapp) }}
              </a>
              <a [href]="buildCommissionMailto()" class="ma-btn ma-btn--outline">
                {{ i18n.pick(i18n.strings.home.commissionsEmail) }}
              </a>
            </div>
          </div>
        </section>

        <!-- BAND 9: SPAZIO SICURO E INCLUSIVO -->
        <section class="ma-section ma-section--dark ma-inclusive">
          <div class="ma-container ma-inclusive__inner" appReveal revealVariant="fade">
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
      /* BAND 1: FULL-BLEED EDITORIAL HERO */
      .ma-hero-stage {
        position: relative;
        min-height: clamp(68vh, 84vh, 860px);
        display: flex;
        align-items: flex-end;
        overflow: hidden;
        background: #141414;
        color: var(--ma-white);
        border-bottom: 1px solid var(--ma-black);
      }

      .ma-hero-stage__bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 45%;
        animation: maHeroImgSettle 1.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      .ma-hero-stage__scrim {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to top,
          rgba(0, 0, 0, 0.72) 0%,
          rgba(0, 0, 0, 0.32) 48%,
          rgba(0, 0, 0, 0.14) 100%
        );
      }

      .ma-hero-stage__inner {
        position: relative;
        z-index: 2;
        padding-block: clamp(3rem, 7vw, 5.5rem) clamp(2.25rem, 5vw, 3.75rem);
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-end;
        gap: 2rem;
      }

      .ma-hero-stage__content {
        max-width: 720px;
      }

      .ma-hero-stage__eyebrow {
        color: rgba(255, 255, 255, 0.85);
      }

      .ma-hero-stage__title {
        color: var(--ma-white);
        margin-bottom: 1rem;
      }

      .ma-hero-stage__sub {
        color: rgba(255, 255, 255, 0.92);
        margin: 0 0 2rem;
      }

      .ma-hero-stage__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.9rem;
      }

      .ma-hero-stage__cue {
        display: none;
        align-items: center;
        gap: 0.75rem;
        color: rgba(255, 255, 255, 0.8);

        @media (min-width: 900px) {
          display: inline-flex;
        }
      }

      .ma-hero-stage__line {
        width: 46px;
        height: 1px;
        background: rgba(255, 255, 255, 0.65);
      }

      .ma-hero-anim {
        opacity: 0;
        animation: maHeroFadeUp 950ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      .ma-hero-anim--1 {
        animation-delay: 120ms;
      }

      .ma-hero-anim--2 {
        animation-delay: 240ms;
      }

      .ma-hero-anim--3 {
        animation-delay: 380ms;
      }

      .ma-hero-anim--4 {
        animation-delay: 520ms;
      }

      @media (prefers-reduced-motion: reduce) {
        .ma-hero-stage__bg,
        .ma-hero-anim {
          opacity: 1;
          animation: none;
        }
      }

      /* LOOKBOOK BANDS */
      .ma-lookbook-band {
        padding-block: clamp(3.5rem, 7vw, 6.5rem);
      }

      .ma-lookbook-band--warm {
        background: #f5f5f2;
      }

      .ma-lookbook-title {
        font-size: clamp(2rem, 4.1vw, 3.35rem);
        margin-bottom: 0.85rem;
      }

      figure.ma-img-frame {
        margin: 0;
      }

      /* COLLAGE A */
      .ma-collage-a {
        display: grid;
        gap: clamp(2rem, 4.5vw, 4rem);
        align-items: start;

        @media (min-width: 900px) {
          grid-template-columns: repeat(12, 1fr);
        }
      }

      .ma-collage-a__left {
        display: flex;
        flex-direction: column;
        gap: clamp(1.75rem, 3.5vw, 3rem);

        @media (min-width: 900px) {
          grid-column: 1 / 8;
        }
      }

      .ma-collage-a__wide {
        aspect-ratio: 16 / 9;
        width: 100%;
      }

      .ma-collage-a__right {
        @media (min-width: 900px) {
          grid-column: 8 / 13;
          margin-top: clamp(2rem, 5vw, 4.5rem);
        }
      }

      .ma-collage-a__tall {
        aspect-ratio: 3 / 4;
        width: 100%;
      }

      /* COLLAGE B */
      .ma-collage-b {
        display: grid;
        gap: clamp(1.75rem, 4vw, 3.5rem);
        align-items: center;

        @media (min-width: 900px) {
          grid-template-columns: repeat(12, 1fr);
        }
      }

      .ma-collage-b__left {
        @media (min-width: 900px) {
          grid-column: 1 / 7;
        }
      }

      .ma-collage-b__hero {
        aspect-ratio: 3 / 4;
        width: 100%;
      }

      .ma-collage-b__right {
        display: flex;
        flex-direction: column;
        gap: clamp(1.25rem, 2.5vw, 2rem);

        @media (min-width: 900px) {
          grid-column: 8 / 13;
        }
      }

      .ma-collage-b__dove {
        aspect-ratio: 16 / 10;
        width: 100%;
      }

      .ma-collage-b__cups {
        aspect-ratio: 6 / 5;
        width: 100%;
      }

      .ma-collage-b__caption {
        text-align: center;
        margin: 0.25rem 0 0;
        font-style: italic;
      }

      /* COLLAGE C */
      .ma-collage-c {
        display: grid;
        gap: clamp(2rem, 4.5vw, 4rem);
        align-items: center;

        @media (min-width: 900px) {
          grid-template-columns: repeat(12, 1fr);
        }
      }

      .ma-collage-c__left {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 1.5rem;

        @media (min-width: 900px) {
          grid-column: 1 / 7;
        }
      }

      .ma-collage-c__copy {
        width: 100%;
        max-width: 480px;

        h2 {
          font-size: clamp(1.45rem, 2.4vw, 2.15rem);
          line-height: 1.18;
          overflow-wrap: normal;
          word-break: normal;
          hyphens: none;
          text-wrap: balance;
          margin-bottom: 0.65rem;
        }

        p {
          margin: 0 auto;
        }
      }

      .ma-collage-c__jar {
        width: min(100%, 380px);
        aspect-ratio: 6 / 5;
        background: var(--ma-white);
      }

      .ma-collage-c__cta {
        display: flex;
        justify-content: center;
      }

      .ma-collage-c__right {
        @media (min-width: 900px) {
          grid-column: 7 / 13;
        }
      }

      .ma-collage-c__shelves {
        aspect-ratio: 4 / 5;
        width: 100%;
      }

      /* VETRINA ARCHIVIO LIVE */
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
          object-fit: cover;
          object-position: center;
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

      /* PROMO */
      .ma-promo-grid {
        display: grid;
        gap: clamp(1.75rem, 4vw, 3.5rem);
        align-items: center;

        @media (min-width: 900px) {
          grid-template-columns: 1fr 1fr;
        }
      }

      .ma-promo__poster {
        aspect-ratio: 4 / 3;
        border: 1px solid var(--ma-black);

        img {
          object-position: center 72%;
        }
      }

      .ma-promo__top-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 0.85rem;
      }

      .ma-promo__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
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

      /* FULL-BLEED COURSES BANNER */
      .ma-courses-banner {
        position: relative;
        min-height: clamp(58vh, 70vh, 720px);
        display: flex;
        align-items: center;
        overflow: hidden;
        background: #141414;
        color: var(--ma-white);
      }

      .ma-courses-banner__bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 35%;
      }

      .ma-courses-banner__scrim {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to left,
          rgba(0, 0, 0, 0.78) 0%,
          rgba(0, 0, 0, 0.45) 55%,
          rgba(0, 0, 0, 0.25) 100%
        );
      }

      .ma-courses-banner__inner {
        position: relative;
        z-index: 2;
        display: flex;
        justify-content: flex-end;
        padding-block: clamp(3rem, 6vw, 5rem);
      }

      .ma-courses-banner__copy {
        max-width: 560px;

        @media (min-width: 900px) {
          text-align: right;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
      }

      .ma-courses-banner__eyebrow {
        color: rgba(255, 255, 255, 0.82);
      }

      .ma-courses-banner__title {
        color: var(--ma-white);
        font-size: clamp(1.9rem, 3.8vw, 3.1rem);
      }

      .ma-courses-banner__sub {
        color: rgba(255, 255, 255, 0.9);
        margin: 0 0 1.75rem;
      }

      .ma-courses-list-band {
        padding-block: clamp(2.25rem, 4.5vw, 3.5rem);
      }

      .ma-course-strip {
        display: grid;
        gap: 0.85rem;
      }

      .ma-course-strip__item {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto auto;
        align-items: center;
        gap: 0.75rem 1.15rem;
        padding: 1.05rem 1.25rem;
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
        font-size: 0.72rem;
        color: var(--ma-muted);
      }

      .ma-course-strip__title {
        font-weight: 600;
        font-size: 1.05rem;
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
        font-size: 1.08rem;
        line-height: 1.2;
      }

      .ma-course-strip__meta {
        font-size: 0.72rem;
        color: var(--ma-muted);
      }

      .ma-course-strip__arrow {
        font-family: var(--ma-font-mono);
        font-size: 1rem;
        transition: transform 180ms ease;
      }

      /* COMMISSIONS */
      .ma-commissions {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 1.5rem 2.5rem;
      }

      .ma-commissions__copy {
        max-width: 640px;

        .ma-lead {
          margin: 0;
        }
      }

      .ma-commissions__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
      }

      /* INCLUSIVE */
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

  buildCommissionWhatsapp(): string {
    const msg =
      this.i18n.lang() === 'en'
        ? 'Hi Barbara! I would like to ask about a custom ceramic commission with MEA ASTRA.'
        : 'Ciao Barbara! Vorrei informazioni per una commissione su misura MEA ASTRA.';
    return `https://wa.me/393895519583?text=${encodeURIComponent(msg)}`;
  }

  buildCommissionMailto(): string {
    const subject =
      this.i18n.lang() === 'en'
        ? 'MEA ASTRA — Custom Commission Inquiry'
        : 'MEA ASTRA — Richiesta Commissione su Misura';
    const body =
      this.i18n.lang() === 'en'
        ? 'Hello Barbara,\nI would like to tell you about a bespoke ceramic idea:'
        : 'Ciao Barbara,\nvorrei raccontarti un’idea per un pezzo su misura:';
    return `mailto:mea.astra.ceramic@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}

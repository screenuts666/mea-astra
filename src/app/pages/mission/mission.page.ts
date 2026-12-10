import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-mission-page',
  standalone: true,
  imports: [
    CommonModule,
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
        <section class="ma-section">
          <div class="ma-container" appReveal>
            <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.mission.eyebrow) }}</p>
            <h1 class="ma-h1">{{ i18n.pick(i18n.strings.mission.title) }}</h1>
            <p class="ma-lead">{{ i18n.pick(i18n.strings.mission.intro) }}</p>
          </div>
        </section>

        <section class="ma-section ma-section--gallery">
          <div class="ma-container ma-mission-grid">
            <article class="ma-mission-card" appReveal>
              <span class="ma-mono">01</span>
              <h2 class="ma-h3">{{ i18n.pick(i18n.strings.mission.block1Title) }}</h2>
              <p class="ma-body">{{ i18n.pick(i18n.strings.mission.block1Body) }}</p>
            </article>

            <article class="ma-mission-card" appReveal [revealDelay]="110">
              <span class="ma-mono">02</span>
              <h2 class="ma-h3">{{ i18n.pick(i18n.strings.mission.block2Title) }}</h2>
              <p class="ma-body">{{ i18n.pick(i18n.strings.mission.block2Items) }}</p>
            </article>

            <article class="ma-mission-card ma-mission-card--stone" appReveal [revealDelay]="220">
              <span class="ma-mono">03</span>
              <h2 class="ma-h3">{{ i18n.pick(i18n.strings.mission.block3Title) }}</h2>
              <p class="ma-body">{{ i18n.pick(i18n.strings.mission.block3Body) }}</p>
            </article>
          </div>

          <div class="ma-container ma-mission-cta" appReveal [revealDelay]="160">
            <a routerLink="/archivio" class="ma-btn">
              {{ i18n.pick(i18n.strings.home.ctaArchive) }}
            </a>
          </div>
        </section>
      </main>

      <app-site-footer />
    </ion-content>
  `,
  styles: [
    `
      .ma-mission-grid {
        display: grid;
        gap: 1.5rem;

        @media (min-width: 900px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-mission-card {
        background: var(--ma-white);
        border: 1px solid var(--ma-border-strong);
        padding: 1.75rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .ma-mission-card--stone {
        background: var(--ma-stone);
      }

      .ma-mission-cta {
        margin-top: 2.25rem;
      }
    `,
  ],
})
export class MissionPage {
  readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      this.seo.updatePage({
        title: lang === 'en' ? 'Mission & Manifesto' : 'Missione',
        description:
          lang === 'en'
            ? 'Designing extraordinary everyday objects for lived-in homes: the value of time and handmade craft.'
            : 'La missione di MEA ASTRA: ceramiche scultoree e artigianali per trasformare la casa in un luogo unico.',
        path: '/missione',
        lang,
      });
    });
  }
}

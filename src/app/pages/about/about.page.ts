import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [
    CommonModule,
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
          <div class="ma-container ma-about-grid">
            <div appReveal>
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.about.eyebrow) }}</p>
              <h1 class="ma-h1">{{ i18n.pick(i18n.strings.about.title) }}</h1>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.about.headline) }}</p>
              <p class="ma-body">{{ i18n.pick(i18n.strings.about.p1) }}</p>
              <p class="ma-body">{{ i18n.pick(i18n.strings.about.p2) }}</p>
            </div>

            <div class="ma-img-frame ma-about-grid__img" appReveal revealVariant="image" [revealDelay]="140">
              <img
                src="assets/images/barbara-muratori-atelier.png"
                alt="Barbara Muratori — Fondatrice MEA ASTRA studio di ceramica a Roma"
              />
            </div>
          </div>
        </section>

        <section class="ma-section ma-section--gallery">
          <div class="ma-container ma-founder-card" appReveal [revealDelay]="100">
            <div>
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.about.role) }}</p>
              <h2 class="ma-h2">Barbara Muratori</h2>
              <p class="ma-body">{{ i18n.pick(i18n.strings.about.bio) }}</p>
            </div>
            <div class="ma-founder-card__contacts">
              <a href="mailto:mea.astra.ceramic@gmail.com" class="ma-btn">
                mea.astra.ceramic&#64;gmail.com
              </a>
              <a
                href="https://www.instagram.com/mea.astra/"
                target="_blank"
                rel="noopener noreferrer"
                class="ma-btn ma-btn--outline"
              >
                Instagram &#64;mea.astra
              </a>
            </div>
          </div>
        </section>
      </main>

      <app-site-footer />
    </ion-content>
  `,
  styles: [
    `
      .ma-about-grid {
        display: grid;
        gap: 2.5rem;
        align-items: center;

        @media (min-width: 900px) {
          grid-template-columns: 1.1fr 0.9fr;
        }
      }

      .ma-about-grid__img {
        aspect-ratio: 4 / 5;
      }

      .ma-founder-card {
        display: grid;
        gap: 1.75rem;
        align-items: center;
        background: var(--ma-white);
        border: 1px solid var(--ma-border-strong);
        padding: clamp(1.5rem, 3.5vw, 2.75rem);

        @media (min-width: 860px) {
          grid-template-columns: 1.3fr 0.7fr;
        }
      }

      .ma-founder-card__contacts {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
    `,
  ],
})
export class AboutPage {
  readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      this.seo.updatePage({
        title: lang === 'en' ? 'About Barbara Muratori' : 'Chi sono — Barbara Muratori',
        description:
          lang === 'en'
            ? 'MEA ASTRA is an artistic ceramic design studio founded in Rome in 2024 by Barbara Muratori (ISIA Roma).'
            : 'MEA ASTRA è uno studio di ceramica artistica fondato da Barbara Muratori a Roma nel 2024 (ISIA Roma).',
        path: '/chi-sono',
        lang,
      });
    });
  }
}

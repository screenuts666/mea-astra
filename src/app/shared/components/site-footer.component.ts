import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/services/i18n.service';
import { NewsletterService } from '../../core/services/newsletter.service';
import { VersionService } from '../../core/services/version.service';
import { RevealOnScrollDirective } from '../directives/reveal-on-scroll.directive';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RevealOnScrollDirective],
  template: `
    <footer class="ma-footer">
      <div class="ma-container ma-footer__newsletter" appReveal revealVariant="fade">
        <div class="ma-footer__nl-copy">
          <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.newsletter.eyebrow) }}</p>
          <h2 class="ma-h3">{{ i18n.pick(i18n.strings.newsletter.title) }}</h2>
          <p class="ma-body">{{ i18n.pick(i18n.strings.newsletter.subtitle) }}</p>
        </div>

        <form class="ma-footer__nl-form" (ngSubmit)="submitNewsletter()" novalidate>
          <div class="ma-footer__nl-fields">
            <input
              type="text"
              name="nlName"
              [(ngModel)]="subscriberName"
              [placeholder]="i18n.pick(i18n.strings.newsletter.namePlaceholder)"
              class="ma-input"
              autocomplete="name"
            />
            <input
              type="email"
              name="nlEmail"
              [(ngModel)]="subscriberEmail"
              [placeholder]="i18n.pick(i18n.strings.newsletter.emailPlaceholder)"
              class="ma-input"
              autocomplete="email"
              required
            />
            <button type="submit" class="ma-btn" [disabled]="submitting()">
              @if (submitting()) {
                {{ i18n.pick(i18n.strings.newsletter.submitting) }}
              } @else {
                {{ i18n.pick(i18n.strings.newsletter.submit) }}
              }
            </button>
          </div>

          <p class="ma-footer__nl-consent">
            {{ i18n.pick(i18n.strings.newsletter.consentNote) }}
            <a routerLink="/privacy-policy" class="ma-underline">
              {{ i18n.pick(i18n.strings.nav.privacy) }}
            </a>
          </p>

          @if (feedbackKey(); as key) {
            <p
              class="ma-footer__nl-feedback"
              [class.is-success]="feedbackType() === 'success'"
              [class.is-error]="feedbackType() === 'error'"
              role="status"
            >
              @if (key === 'success') {
                {{ i18n.pick(i18n.strings.newsletter.successMsg) }}
              } @else if (key === 'invalid_email') {
                {{ i18n.pick(i18n.strings.newsletter.invalidEmail) }}
              } @else {
                {{ i18n.pick(i18n.strings.newsletter.errorGeneric) }}
              }
            </p>
          }
        </form>
      </div>

      <div class="ma-container ma-footer__grid" appReveal revealVariant="fade">
        <div>
          <img
            src="assets/brand/mea-astra-logo-black.png"
            alt="MEA ASTRA"
            class="ma-footer__logo"
          />
          <p class="ma-body ma-footer__tag">
            Extraordinary everyday objects.<br />
            Ceramiche scultoree e corsi a Roma.
          </p>
        </div>

        <div>
          <p class="ma-eyebrow">STUDIO</p>
          <p class="ma-body">
            Via Giuseppe Cei 23<br />
            00176 Roma<br />
            <a href="mailto:mea.astra.ceramic@gmail.com" class="ma-underline">
              mea.astra.ceramic&#64;gmail.com
            </a>
            <br />
            <a
              href="https://wa.me/393895519583"
              target="_blank"
              rel="noopener noreferrer"
              class="ma-underline"
            >
              +39 389 551 9583 (WhatsApp)
            </a>
          </p>
        </div>

        <div>
          <p class="ma-eyebrow">MAPPA</p>
          <ul class="ma-footer__links">
            <li><a routerLink="/archivio">{{ i18n.pick(i18n.strings.nav.archive) }}</a></li>
            <li><a routerLink="/corsi">{{ i18n.pick(i18n.strings.nav.courses) }}</a></li>
            <li><a routerLink="/buoni-regalo">{{ i18n.pick(i18n.strings.nav.giftCards) }}</a></li>
            <li><a routerLink="/chi-sono">{{ i18n.pick(i18n.strings.nav.about) }}</a></li>
            <li><a routerLink="/missione">{{ i18n.pick(i18n.strings.nav.mission) }}</a></li>
            <li><a routerLink="/privacy-policy">{{ i18n.pick(i18n.strings.nav.privacy) }}</a></li>
          </ul>
        </div>

        <div>
          <p class="ma-eyebrow">SOCIAL &amp; ADMIN</p>
          <ul class="ma-footer__links">
            <li>
              <a href="https://www.instagram.com/mea.astra/" target="_blank" rel="noopener noreferrer">
                Instagram &#64;mea.astra
              </a>
            </li>
            <li>
              <a routerLink="/admin">{{ i18n.pick(i18n.strings.nav.backoffice) }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="ma-container ma-footer__bottom ma-mono">
        <span>© 2024–2026 MEA ASTRA · Barbara Muratori · Roma</span>
        <span>
          v{{ versionService.currentVersion }}
          @if (isDev) {
            · DEV ({{ versionService.databaseId }})
          }
        </span>
      </div>
    </footer>
  `,
  styles: [
    `
      .ma-footer {
        background: var(--ma-gallery);
        border-top: 1px solid var(--ma-border);
        padding-top: clamp(2.5rem, 5vw, 4rem);
        padding-bottom: 2rem;
      }

      .ma-footer__newsletter {
        display: grid;
        gap: 1.75rem;
        padding-bottom: 2.75rem;
        border-bottom: 1px solid var(--ma-border);

        @media (min-width: 900px) {
          grid-template-columns: 1fr 1.3fr;
          align-items: end;
        }
      }

      .ma-footer__nl-fields {
        display: grid;
        gap: 0.75rem;

        @media (min-width: 640px) {
          grid-template-columns: 0.85fr 1.25fr auto;
        }
      }

      .ma-input {
        width: 100%;
        padding: 0.85rem 0.95rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.95rem;
        border-radius: 0;
      }

      .ma-footer__nl-consent {
        font-size: 0.82rem;
        color: var(--ma-muted);
        margin: 0.65rem 0 0;
      }

      .ma-footer__nl-feedback {
        margin: 0.7rem 0 0;
        padding: 0.6rem 0.85rem;
        font-size: 0.88rem;
        border: 1px solid var(--ma-border-strong);

        &.is-success {
          background: var(--ma-green-bg);
          color: var(--ma-green);
          border-color: var(--ma-green);
        }

        &.is-error {
          background: var(--ma-danger-bg);
          color: var(--ma-danger);
          border-color: var(--ma-danger);
        }
      }

      .ma-footer__grid {
        display: grid;
        gap: 2rem;
        padding-block: 2.75rem;
        border-bottom: 1px solid var(--ma-border);

        @media (min-width: 768px) {
          grid-template-columns: 1.2fr 1.1fr 0.8fr 0.8fr;
        }
      }

      .ma-footer__logo {
        height: 20px;
        width: auto;
        margin-bottom: 1rem;
      }

      .ma-footer__tag {
        color: var(--ma-muted);
      }

      .ma-footer__links {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 0.45rem;

        a:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }
      }

      .ma-underline {
        text-decoration: underline;
        text-underline-offset: 3px;
      }

      .ma-footer__bottom {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 0.75rem;
        padding-top: 1.5rem;
        color: var(--ma-muted);
      }
    `,
  ],
})
export class SiteFooterComponent {
  readonly i18n = inject(I18nService);
  private readonly newsletter = inject(NewsletterService);
  readonly versionService = inject(VersionService);
  readonly isDev = environment.envName === 'DEV';

  subscriberName = '';
  subscriberEmail = '';
  readonly submitting = signal<boolean>(false);
  readonly feedbackKey = signal<'success' | 'invalid_email' | 'generic' | null>(null);
  readonly feedbackType = signal<'success' | 'error' | null>(null);

  async submitNewsletter(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.feedbackKey.set(null);
    this.feedbackType.set(null);
    this.submitting.set(true);

    const res = await this.newsletter.subscribeStandalone(
      this.subscriberEmail,
      this.subscriberName,
      this.i18n.lang(),
    );

    this.submitting.set(false);
    if (res.ok) {
      this.feedbackType.set('success');
      this.feedbackKey.set('success');
      this.subscriberEmail = '';
      this.subscriberName = '';
    } else if (res.errorCode === 'invalid_email') {
      this.feedbackType.set('error');
      this.feedbackKey.set('invalid_email');
    } else {
      this.feedbackType.set('error');
      this.feedbackKey.set('generic');
    }
  }
}

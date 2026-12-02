import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { SeoService } from '../../../core/services/seo.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-admin-login-page',
  standalone: true,
  imports: [CommonModule, RouterLink, IonContent],
  template: `
    <ion-content>
      <main class="ma-login-wrap ma-admin-login-shell">
        <section class="ma-login-card">
          <div class="ma-login-card__top">
            <img
              src="assets/brand/mea-astra-logo-black.png"
              alt="MEA ASTRA"
              class="ma-login-card__logo"
            />
            <span
              class="ma-pill"
              [class.ma-pill--dev]="envName === 'DEV'"
              [class.ma-pill--prod]="envName === 'PROD'"
            >
              {{ envName }} · {{ dbId }}
            </span>
          </div>

          <p class="ma-eyebrow">BACKOFFICE STAFF</p>
          <h1 class="ma-h2">{{ i18n.pick(i18n.strings.admin.loginTitle) }}</h1>
          <p class="ma-body">{{ i18n.pick(i18n.strings.admin.loginSubtitle) }}</p>

          @if (auth.authError(); as err) {
            <p class="ma-login-error" role="alert">
              @if (err === 'unauthorized_email') {
                {{ i18n.pick(i18n.strings.admin.unauthorizedError) }}
              } @else if (err === 'popup_closed') {
                {{ i18n.pick(i18n.strings.admin.popupClosed) }}
              } @else if (err === 'provider_disabled') {
                {{ i18n.pick(i18n.strings.admin.providerDisabled) }}
              } @else {
                {{ i18n.pick(i18n.strings.admin.loginFailed) }}
              }
            </p>
          }

          <div class="ma-login-card__actions">
            <button
              type="button"
              class="ma-btn"
              [disabled]="auth.busy()"
              (click)="signIn()"
            >
              {{ i18n.pick(i18n.strings.admin.signInGoogle) }}
            </button>
            <a routerLink="/" class="ma-btn ma-btn--outline">
              {{ i18n.pick(i18n.strings.admin.backToSite) }}
            </a>
          </div>
        </section>
      </main>
    </ion-content>
  `,
  styles: [
    `
      .ma-login-wrap {
        min-height: 100%;
        background: #f6f6f3;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1.5rem;
      }

      .ma-login-card {
        width: 100%;
        max-width: 460px;
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 14px;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03), 0 12px 28px rgba(0, 0, 0, 0.04);
        padding: clamp(1.75rem, 4vw, 2.5rem);
      }

      .ma-login-card__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 1.75rem;
        flex-wrap: wrap;
      }

      .ma-login-card__logo {
        height: 20px;
        width: auto;
      }

      .ma-login-error {
        margin-top: 1rem;
        padding: 0.85rem;
        background: var(--ma-danger-bg);
        color: var(--ma-danger);
        border: 1px solid var(--ma-danger);
        font-size: 0.92rem;
      }

      .ma-login-card__actions {
        margin-top: 1.75rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
    `,
  ],
})
export class AdminLoginPage {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  readonly envName = environment.envName;
  readonly dbId = environment.firestoreDatabaseId;

  constructor() {
    effect(() => {
      if (this.auth.authReady() && this.auth.isAdmin()) {
        void this.router.navigate(['/admin']);
      }
    });

    effect(() => {
      this.seo.updatePage({
        title: 'Backoffice Login',
        description: 'MEA ASTRA staff authentication',
        path: '/admin/login',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }

  async signIn(): Promise<void> {
    const ok = await this.auth.loginWithGoogle();
    if (ok) {
      await this.router.navigate(['/admin']);
    }
  }
}

import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { VersionService } from '../../../core/services/version.service';
import { UpdateBannerComponent } from '../../../shared/components/update-banner.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    IonContent,
    UpdateBannerComponent,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <header class="ma-admin-top">
        <div class="ma-container ma-admin-top__inner">
          <div class="ma-admin-top__left">
            <a routerLink="/" class="ma-admin-top__brand">
              <img src="assets/brand/mea-astra-logo-black.png" alt="MEA ASTRA" />
            </a>
            <span
              class="ma-pill"
              [class.ma-pill--dev]="versionService.envName === 'DEV'"
              [class.ma-pill--prod]="versionService.envName === 'PROD'"
            >
              {{ versionService.envName }} · {{ versionService.databaseId }}
            </span>
          </div>

          <div class="ma-admin-top__right">
            <span class="ma-pill ma-pill--stone">
              @if (auth.isSuperAdmin()) {
                Super Admin
              } @else {
                Admin
              }
            </span>
            <span class="ma-mono ma-admin-top__email">{{ auth.user()?.email }}</span>
            <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="logout()">
              {{ i18n.pick(i18n.strings.admin.logout) }}
            </button>
          </div>
        </div>

        <nav class="ma-container ma-admin-nav" aria-label="Backoffice navigation">
          <a
            routerLink="/admin"
            routerLinkActive="is-active"
            [routerLinkActiveOptions]="{ exact: true }"
            class="ma-admin-nav__tab"
          >
            {{ i18n.pick(i18n.strings.admin.dashboard) }}
          </a>
          <a routerLink="/admin/catalogo" routerLinkActive="is-active" class="ma-admin-nav__tab">
            {{ i18n.pick(i18n.strings.admin.catalog) }}
          </a>
          <a routerLink="/admin/ordini" routerLinkActive="is-active" class="ma-admin-nav__tab">
            {{ i18n.pick(i18n.strings.admin.orders) }}
          </a>
          <a routerLink="/admin/corsi" routerLinkActive="is-active" class="ma-admin-nav__tab">
            {{ i18n.pick(i18n.strings.admin.courses) }}
          </a>
          <a routerLink="/admin/promo-regali" routerLinkActive="is-active" class="ma-admin-nav__tab">
            {{ i18n.pick(i18n.strings.admin.promosGifts) }}
          </a>
          <a routerLink="/admin/marketing-fiscale" routerLinkActive="is-active" class="ma-admin-nav__tab">
            {{ i18n.pick(i18n.strings.admin.marketingFiscal) }}
          </a>
          <a routerLink="/admin/sistema" routerLinkActive="is-active" class="ma-admin-nav__tab">
            {{ i18n.pick(i18n.strings.admin.system) }}
          </a>
        </nav>
      </header>

      <main class="ma-admin-main">
        <div class="ma-container">
          <router-outlet />
        </div>
      </main>
    </ion-content>
  `,
  styles: [
    `
      .ma-admin-top {
        background: var(--ma-white);
        border-bottom: 1px solid var(--ma-border-strong);
        position: sticky;
        top: 0;
        z-index: 40;
      }

      .ma-admin-top__inner {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding-block: 0.9rem;
      }

      .ma-admin-top__left,
      .ma-admin-top__right {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }

      .ma-admin-top__brand img {
        height: 18px;
        width: auto;
      }

      .ma-admin-top__email {
        color: var(--ma-muted);
        display: none;

        @media (min-width: 768px) {
          display: inline;
        }
      }

      .ma-admin-nav {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        overflow-x: auto;
        padding-bottom: 0.65rem;
      }

      .ma-admin-nav__tab {
        white-space: nowrap;
        padding: 0.5rem 1rem;
        border: 1px solid var(--ma-border-strong);
        font-family: var(--ma-font-mono);
        font-size: 0.82rem;
        font-weight: 500;
        letter-spacing: 0.08em;
        text-transform: uppercase;

        &.is-active {
          background: var(--ma-black);
          color: var(--ma-white);
        }
      }

      .ma-admin-nav__soon {
        white-space: nowrap;
        padding: 0.45rem 0.85rem;
        border: 1px dashed var(--ma-border);
        color: var(--ma-muted);
        font-size: 0.68rem;
      }

      .ma-admin-main {
        background: var(--ma-gallery);
        min-height: calc(100vh - 115px);
        padding-block: 2rem 3.5rem;
      }
    `,
  ],
})
export class AdminShellComponent {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  readonly versionService = inject(VersionService);
  private readonly router = inject(Router);

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/admin/login']);
  }
}

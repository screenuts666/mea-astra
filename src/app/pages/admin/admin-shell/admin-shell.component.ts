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
      <div class="ma-admin-shell">
        <!-- DESKTOP SIDEBAR (solo >= 1024px) -->
        <aside class="ma-admin-side" aria-label="Menu Backoffice">
          <div class="ma-admin-side__top">
            <a routerLink="/" class="ma-admin-side__brand" title="Torna al sito pubblico">
              <img src="assets/brand/mea-astra-logo-black.png" alt="MEA ASTRA" />
            </a>
            <div class="ma-admin-side__env-row">
              <span
                class="ma-pill"
                [class.ma-pill--dev]="versionService.envName === 'DEV'"
                [class.ma-pill--prod]="versionService.envName === 'PROD'"
              >
                {{ versionService.envName }} · {{ versionService.databaseId }}
              </span>
              <a routerLink="/" class="ma-admin-side__frontlink">Vedi sito &rarr;</a>
            </div>
          </div>

          <nav class="ma-admin-side__nav" aria-label="Sezioni Backoffice">
            <a
              routerLink="/admin"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="ma-admin-side__item"
            >
              {{ i18n.pick(i18n.strings.admin.dashboard) }}
            </a>
            <a routerLink="/admin/catalogo" routerLinkActive="is-active" class="ma-admin-side__item">
              {{ i18n.pick(i18n.strings.admin.catalog) }}
            </a>
            <a routerLink="/admin/ordini" routerLinkActive="is-active" class="ma-admin-side__item">
              {{ i18n.pick(i18n.strings.admin.orders) }}
            </a>
            <a routerLink="/admin/corsi" routerLinkActive="is-active" class="ma-admin-side__item">
              {{ i18n.pick(i18n.strings.admin.courses) }}
            </a>
            <a routerLink="/admin/promo-regali" routerLinkActive="is-active" class="ma-admin-side__item">
              {{ i18n.pick(i18n.strings.admin.promosGifts) }}
            </a>
            <a
              routerLink="/admin/marketing-fiscale"
              routerLinkActive="is-active"
              class="ma-admin-side__item"
            >
              {{ i18n.pick(i18n.strings.admin.marketingFiscal) }}
            </a>
            <a routerLink="/admin/sistema" routerLinkActive="is-active" class="ma-admin-side__item">
              {{ i18n.pick(i18n.strings.admin.system) }}
            </a>
          </nav>

          <div class="ma-admin-side__foot">
            <div class="ma-admin-side__user">
              <span class="ma-pill ma-pill--stone">
                @if (auth.isSuperAdmin()) {
                  Super Admin
                } @else {
                  Admin
                }
              </span>
              <span class="ma-admin-side__email">{{ auth.user()?.email }}</span>
            </div>
            <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="logout()">
              {{ i18n.pick(i18n.strings.admin.logout) }}
            </button>
          </div>
        </aside>

        <!-- MOBILE / TABLET HEADER (< 1024px) -->
        <header class="ma-admin-mobile-top">
          <div class="ma-admin-mobile-top__bar">
            <div class="ma-admin-mobile-top__left">
              <a routerLink="/" class="ma-admin-side__brand">
                <img src="assets/brand/mea-astra-logo-black.png" alt="MEA ASTRA" />
              </a>
              <span
                class="ma-pill"
                [class.ma-pill--dev]="versionService.envName === 'DEV'"
                [class.ma-pill--prod]="versionService.envName === 'PROD'"
              >
                {{ versionService.envName }}
              </span>
            </div>

            <div class="ma-admin-mobile-top__right">
              <a routerLink="/" class="ma-btn ma-btn--outline ma-btn--sm">Sito</a>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="logout()">
                {{ i18n.pick(i18n.strings.admin.logout) }}
              </button>
            </div>
          </div>

          <nav class="ma-admin-mobile-nav" aria-label="Navigazione Backoffice Mobile">
            <a
              routerLink="/admin"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="ma-admin-mobile-nav__pill"
            >
              {{ i18n.pick(i18n.strings.admin.dashboard) }}
            </a>
            <a routerLink="/admin/catalogo" routerLinkActive="is-active" class="ma-admin-mobile-nav__pill">
              {{ i18n.pick(i18n.strings.admin.catalog) }}
            </a>
            <a routerLink="/admin/ordini" routerLinkActive="is-active" class="ma-admin-mobile-nav__pill">
              {{ i18n.pick(i18n.strings.admin.orders) }}
            </a>
            <a routerLink="/admin/corsi" routerLinkActive="is-active" class="ma-admin-mobile-nav__pill">
              {{ i18n.pick(i18n.strings.admin.courses) }}
            </a>
            <a
              routerLink="/admin/promo-regali"
              routerLinkActive="is-active"
              class="ma-admin-mobile-nav__pill"
            >
              {{ i18n.pick(i18n.strings.admin.promosGifts) }}
            </a>
            <a
              routerLink="/admin/marketing-fiscale"
              routerLinkActive="is-active"
              class="ma-admin-mobile-nav__pill"
            >
              {{ i18n.pick(i18n.strings.admin.marketingFiscal) }}
            </a>
            <a routerLink="/admin/sistema" routerLinkActive="is-active" class="ma-admin-mobile-nav__pill">
              {{ i18n.pick(i18n.strings.admin.system) }}
            </a>
          </nav>
        </header>

        <!-- WORKSPACE CONTENT -->
        <main class="ma-admin-main">
          <div class="ma-admin-workspace">
            <router-outlet />
          </div>
        </main>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .ma-admin-shell {
        min-height: 100%;
        background: #f6f6f3;
        color: #1c1c1a;
        display: flex;
        flex-direction: column;

        @media (min-width: 1024px) {
          display: grid;
          grid-template-columns: 260px minmax(0, 1fr);
          align-items: start;
        }
      }

      /* DESKTOP SIDEBAR */
      .ma-admin-side {
        display: none;

        @media (min-width: 1024px) {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: sticky;
          top: 0;
          height: 100vh;
          background: #ffffff;
          border-right: 1px solid #e6e6e0;
          padding: 1.5rem 1.15rem;
          gap: 1.5rem;
          overflow-y: auto;
        }
      }

      .ma-admin-side__top {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
      }

      .ma-admin-side__brand img {
        height: 17px;
        width: auto;
      }

      .ma-admin-side__env-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .ma-admin-side__frontlink {
        font-size: 0.84rem;
        color: #6b6b63;
        font-weight: 500;
        transition: color 150ms ease;

        &:hover {
          color: #1c1c1a;
        }
      }

      .ma-admin-side__nav {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        flex: 1;
      }

      .ma-admin-side__item {
        display: flex;
        align-items: center;
        padding: 0.68rem 0.9rem;
        border-radius: 8px;
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
        font-weight: 500;
        color: #55554e;
        transition: background-color 150ms ease, color 150ms ease;

        &:hover {
          background: #f5f4ef;
          color: #1c1c1a;
        }

        &.is-active {
          background: #efeee8;
          color: #181816;
          font-weight: 600;
        }
      }

      .ma-admin-side__foot {
        padding-top: 1rem;
        border-top: 1px solid #ecece6;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;

        button {
          width: 100%;
        }
      }

      .ma-admin-side__user {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.35rem;
      }

      .ma-admin-side__email {
        font-size: 0.82rem;
        color: #6d6d65;
        word-break: break-all;
      }

      /* MOBILE HEADER (< 1024px) */
      .ma-admin-mobile-top {
        background: #ffffff;
        border-bottom: 1px solid #e6e6e0;
        position: sticky;
        top: 0;
        z-index: 40;

        @media (min-width: 1024px) {
          display: none;
        }
      }

      .ma-admin-mobile-top__bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
      }

      .ma-admin-mobile-top__left,
      .ma-admin-mobile-top__right {
        display: flex;
        align-items: center;
        gap: 0.55rem;
      }

      .ma-admin-mobile-nav {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        overflow-x: auto;
        padding: 0 1rem 0.75rem;
        scrollbar-width: none;

        &::-webkit-scrollbar {
          display: none;
        }
      }

      .ma-admin-mobile-nav__pill {
        white-space: nowrap;
        padding: 0.45rem 0.9rem;
        border-radius: 999px;
        border: 1px solid #e2e2da;
        background: #fafaf7;
        color: #52524c;
        font-family: var(--ma-font-sans);
        font-size: 0.86rem;
        font-weight: 500;

        &.is-active {
          background: #1c1c1a;
          border-color: #1c1c1a;
          color: #ffffff;
        }
      }

      /* WORKSPACE */
      .ma-admin-main {
        min-width: 0;
        padding: clamp(1.25rem, 3vw, 2.5rem) clamp(1rem, 3vw, 2.25rem) 4rem;
      }

      .ma-admin-workspace {
        width: 100%;
        max-width: 1180px;
        margin-inline: auto;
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

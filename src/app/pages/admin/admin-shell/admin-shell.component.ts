import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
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
        <header class="ma-admin-topbar">
          <!-- RIGA 1: Brand, Ambiente, Utility Utente & Toggle Mobile -->
          <div class="ma-admin-topbar__row">
            <div class="ma-admin-topbar__left">
              <a routerLink="/admin" class="ma-admin-topbar__brand" (click)="closeMenu()">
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

            <div class="ma-admin-topbar__right">
              <a routerLink="/" class="ma-admin-topbar__frontlink">Vedi sito &rarr;</a>

              <div class="ma-admin-topbar__account">
                <span class="ma-pill ma-pill--stone">
                  @if (auth.isSuperAdmin()) {
                    Super Admin
                  } @else {
                    Admin
                  }
                </span>
                <span class="ma-admin-topbar__email">{{ auth.user()?.email }}</span>
              </div>

              <button
                type="button"
                class="ma-btn ma-btn--outline ma-btn--sm ma-admin-topbar__logout"
                (click)="logout()"
              >
                {{ i18n.pick(i18n.strings.admin.logout) }}
              </button>

              <button
                type="button"
                class="ma-btn ma-btn--outline ma-btn--sm ma-admin-topbar__burger"
                [attr.aria-expanded]="menuOpen()"
                (click)="toggleMenu()"
              >
                @if (menuOpen()) {
                  {{ i18n.pick(i18n.strings.nav.closeMenu) }}
                } @else {
                  Menu
                }
              </button>
            </div>
          </div>

          <!-- RIGA 2 DESKTOP (>= 1024px): Menu Orizzontale Flessibile senza scroll tagliato -->
          <nav class="ma-admin-desktop-nav" aria-label="Navigazione Backoffice">
            <a
              routerLink="/admin"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="ma-admin-desktop-nav__link"
            >
              Panoramica
            </a>
            <a
              routerLink="/admin/catalogo"
              routerLinkActive="is-active"
              class="ma-admin-desktop-nav__link"
            >
              Catalogo &amp; Foto
            </a>
            <a
              routerLink="/admin/ordini"
              routerLinkActive="is-active"
              class="ma-admin-desktop-nav__link"
            >
              Ordini
            </a>
            <a
              routerLink="/admin/corsi"
              routerLinkActive="is-active"
              class="ma-admin-desktop-nav__link"
            >
              Corsi &amp; Calendario
            </a>
            <a
              routerLink="/admin/promo-regali"
              routerLinkActive="is-active"
              class="ma-admin-desktop-nav__link"
            >
              Promo &amp; Regali
            </a>
            <a
              routerLink="/admin/marketing-fiscale"
              routerLinkActive="is-active"
              class="ma-admin-desktop-nav__link"
            >
              Mailing &amp; Fiscale
            </a>
            <a
              routerLink="/admin/sistema"
              routerLinkActive="is-active"
              class="ma-admin-desktop-nav__link"
            >
              Sistema
            </a>
          </nav>

          <!-- DRAWER MOBILE / TABLET (< 1024px) -->
          @if (menuOpen()) {
            <div class="ma-admin-drawer">
              <nav class="ma-admin-drawer__nav" aria-label="Menu Mobile Backoffice">
                <a
                  routerLink="/admin"
                  routerLinkActive="is-active"
                  [routerLinkActiveOptions]="{ exact: true }"
                  class="ma-admin-drawer__link"
                  (click)="closeMenu()"
                >
                  Panoramica
                </a>
                <a
                  routerLink="/admin/catalogo"
                  routerLinkActive="is-active"
                  class="ma-admin-drawer__link"
                  (click)="closeMenu()"
                >
                  Catalogo &amp; Foto
                </a>
                <a
                  routerLink="/admin/ordini"
                  routerLinkActive="is-active"
                  class="ma-admin-drawer__link"
                  (click)="closeMenu()"
                >
                  Ordini
                </a>
                <a
                  routerLink="/admin/corsi"
                  routerLinkActive="is-active"
                  class="ma-admin-drawer__link"
                  (click)="closeMenu()"
                >
                  Corsi &amp; Calendario
                </a>
                <a
                  routerLink="/admin/promo-regali"
                  routerLinkActive="is-active"
                  class="ma-admin-drawer__link"
                  (click)="closeMenu()"
                >
                  Promo &amp; Regali
                </a>
                <a
                  routerLink="/admin/marketing-fiscale"
                  routerLinkActive="is-active"
                  class="ma-admin-drawer__link"
                  (click)="closeMenu()"
                >
                  Mailing &amp; Fiscale
                </a>
                <a
                  routerLink="/admin/sistema"
                  routerLinkActive="is-active"
                  class="ma-admin-drawer__link"
                  (click)="closeMenu()"
                >
                  Sistema
                </a>
              </nav>

              <div class="ma-admin-drawer__foot">
                <div class="ma-admin-drawer__user">
                  <span class="ma-pill ma-pill--stone">
                    @if (auth.isSuperAdmin()) {
                      Super Admin
                    } @else {
                      Admin
                    }
                  </span>
                  <span class="ma-admin-topbar__email">{{ auth.user()?.email }}</span>
                </div>
                <div class="ma-admin-drawer__actions">
                  <a routerLink="/" class="ma-btn ma-btn--outline ma-btn--sm" (click)="closeMenu()">
                    Vedi sito
                  </a>
                  <button type="button" class="ma-btn ma-btn--sm" (click)="logout()">
                    {{ i18n.pick(i18n.strings.admin.logout) }}
                  </button>
                </div>
              </div>
            </div>
          }
        </header>

        <!-- WORKSPACE CONTENT CENTRATO -->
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
      }

      /* TOPBAR */
      .ma-admin-topbar {
        background: #ffffff;
        border-bottom: 1px solid #e6e6e0;
        position: sticky;
        top: 0;
        z-index: 40;
      }

      .ma-admin-topbar__row,
      .ma-admin-desktop-nav {
        width: 100%;
        max-width: 1240px;
        margin-inline: auto;
        padding-inline: clamp(1rem, 3vw, 2rem);
      }

      .ma-admin-topbar__row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding-block: 0.8rem;
      }

      .ma-admin-topbar__left,
      .ma-admin-topbar__right {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }

      .ma-admin-topbar__brand img {
        height: 17px;
        width: auto;
      }

      .ma-admin-topbar__frontlink {
        display: none;
        font-size: 0.86rem;
        font-weight: 500;
        color: #6b6b63;
        transition: color 150ms ease;

        &:hover {
          color: #1c1c1a;
        }

        @media (min-width: 1024px) {
          display: inline;
        }
      }

      .ma-admin-topbar__account {
        display: none;
        align-items: center;
        gap: 0.5rem;

        @media (min-width: 900px) {
          display: flex;
        }
      }

      .ma-admin-topbar__email {
        font-size: 0.84rem;
        color: #6d6d65;
      }

      .ma-admin-topbar__logout {
        display: none;

        @media (min-width: 1024px) {
          display: inline-flex;
        }
      }

      .ma-admin-topbar__burger {
        @media (min-width: 1024px) {
          display: none;
        }
      }

      /* DESKTOP TOP NAVIGATION (>= 1024px) */
      .ma-admin-desktop-nav {
        display: none;

        @media (min-width: 1024px) {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.4rem;
          padding-top: 0.1rem;
          padding-bottom: 0.75rem;
        }
      }

      .ma-admin-desktop-nav__link {
        padding: 0.48rem 0.92rem;
        border-radius: 8px;
        font-family: var(--ma-font-sans);
        font-size: 0.92rem;
        font-weight: 500;
        color: #55554e;
        transition: background-color 150ms ease, color 150ms ease;

        &:hover {
          background: #f3f2ed;
          color: #1c1c1a;
        }

        &.is-active {
          background: #1c1c1a;
          color: #ffffff;
        }
      }

      /* MOBILE / TABLET DRAWER (< 1024px) */
      .ma-admin-drawer {
        border-top: 1px solid #ecece6;
        background: #ffffff;
        padding: 1rem clamp(1rem, 3vw, 2rem) 1.35rem;

        @media (min-width: 1024px) {
          display: none;
        }
      }

      .ma-admin-drawer__nav {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.35rem;

        @media (min-width: 560px) {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .ma-admin-drawer__link {
        padding: 0.72rem 0.95rem;
        border-radius: 8px;
        border: 1px solid #ecece6;
        background: #fafaf7;
        font-family: var(--ma-font-sans);
        font-size: 0.96rem;
        font-weight: 500;
        color: #363631;

        &.is-active {
          background: #1c1c1a;
          border-color: #1c1c1a;
          color: #ffffff;
        }
      }

      .ma-admin-drawer__foot {
        margin-top: 1rem;
        padding-top: 0.9rem;
        border-top: 1px solid #ecece6;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
      }

      .ma-admin-drawer__user {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .ma-admin-drawer__actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      /* WORKSPACE CENTRATO */
      .ma-admin-main {
        flex: 1;
        padding: clamp(1.35rem, 3vw, 2.5rem) clamp(1rem, 3vw, 2rem) 4rem;
      }

      .ma-admin-workspace {
        width: 100%;
        max-width: 1240px;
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

  readonly menuOpen = signal<boolean>(false);

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  async logout(): Promise<void> {
    this.closeMenu();
    await this.auth.logout();
    await this.router.navigate(['/admin/login']);
  }
}

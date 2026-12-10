import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { I18nService } from '../../core/services/i18n.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="ma-header">
      <div class="ma-container ma-header__bar">
        <a routerLink="/" class="ma-header__brand" (click)="closeMenu()">
          <img
            src="assets/brand/mea-astra-logo-black.png"
            alt="MEA ASTRA — Ceramiche Artigianali Roma"
            class="ma-header__logo"
          />
          @if (isDev) {
            <span class="ma-pill ma-pill--dev">DEV</span>
          }
        </a>

        <nav class="ma-header__nav" aria-label="Navigazione principale">
          <a routerLink="/archivio" routerLinkActive="is-active" class="ma-header__link">
            {{ i18n.pick(i18n.strings.nav.archive) }}
          </a>
          <a routerLink="/corsi" routerLinkActive="is-active" class="ma-header__link">
            {{ i18n.pick(i18n.strings.nav.courses) }}
          </a>
          <a routerLink="/buoni-regalo" routerLinkActive="is-active" class="ma-header__link">
            {{ i18n.pick(i18n.strings.nav.giftCards) }}
          </a>
          <a routerLink="/chi-sono" routerLinkActive="is-active" class="ma-header__link">
            {{ i18n.pick(i18n.strings.nav.about) }}
          </a>
          <a routerLink="/missione" routerLinkActive="is-active" class="ma-header__link">
            {{ i18n.pick(i18n.strings.nav.mission) }}
          </a>
          @if (auth.isAdmin()) {
            <a routerLink="/admin" class="ma-header__admin-chip">
              {{ i18n.pick(i18n.strings.nav.backoffice) }}
            </a>
          }
        </nav>

        <div class="ma-header__actions">
          <div class="ma-lang-switch" role="group" aria-label="Language switcher">
            <button
              type="button"
              class="ma-lang-switch__btn"
              [class.is-active]="i18n.lang() === 'it'"
              (click)="i18n.setLang('it')"
            >
              IT
            </button>
            <span class="ma-lang-switch__sep">/</span>
            <button
              type="button"
              class="ma-lang-switch__btn"
              [class.is-active]="i18n.lang() === 'en'"
              (click)="i18n.setLang('en')"
            >
              EN
            </button>
          </div>

          <button
            type="button"
            class="ma-cart-btn"
            (click)="cart.openDrawer()"
          >
            <span class="ma-mono">{{ i18n.pick(i18n.strings.cart.buttonLabel) }} ({{ cart.itemCount() }})</span>
          </button>

          <button
            type="button"
            class="ma-header__burger"
            [attr.aria-expanded]="menuOpen()"
            [attr.aria-label]="
              menuOpen() ? i18n.pick(i18n.strings.nav.closeMenu) : i18n.pick(i18n.strings.nav.openMenu)
            "
            (click)="toggleMenu()"
          >
            @if (menuOpen()) {
              <span class="ma-mono">{{ i18n.pick(i18n.strings.nav.closeMenu) }}</span>
            } @else {
              <span class="ma-mono">{{ i18n.pick(i18n.strings.nav.openMenu) }}</span>
            }
          </button>
        </div>
      </div>

      @if (menuOpen()) {
        <div class="ma-drawer" role="dialog" aria-modal="true">
          <nav class="ma-container ma-drawer__nav">
            <a routerLink="/" class="ma-drawer__link" (click)="closeMenu()">Home</a>
            <a routerLink="/archivio" class="ma-drawer__link" (click)="closeMenu()">
              {{ i18n.pick(i18n.strings.nav.archive) }}
            </a>
            <a routerLink="/corsi" class="ma-drawer__link" (click)="closeMenu()">
              {{ i18n.pick(i18n.strings.nav.courses) }}
            </a>
            <a routerLink="/buoni-regalo" class="ma-drawer__link" (click)="closeMenu()">
              {{ i18n.pick(i18n.strings.nav.giftCards) }}
            </a>
            <a routerLink="/chi-sono" class="ma-drawer__link" (click)="closeMenu()">
              {{ i18n.pick(i18n.strings.nav.about) }}
            </a>
            <a routerLink="/missione" class="ma-drawer__link" (click)="closeMenu()">
              {{ i18n.pick(i18n.strings.nav.mission) }}
            </a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin" class="ma-drawer__link" (click)="closeMenu()">
                {{ i18n.pick(i18n.strings.nav.backoffice) }}
              </a>
            }
            <div class="ma-drawer__meta ma-mono">
              Via Giuseppe Cei 23, Roma · +39 389 551 9583
            </div>
          </nav>
        </div>
      }
    </header>
  `,
  styles: [
    `
      .ma-header {
        position: sticky;
        top: 0;
        z-index: 50;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(8px);
        border-bottom: 1px solid var(--ma-border);
      }

      .ma-header__bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1.25rem;
        min-height: 76px;
      }

      .ma-header__brand {
        display: inline-flex;
        align-items: center;
        gap: 0.65rem;
        flex-shrink: 0;
      }

      .ma-header__logo {
        height: 28px;
        width: auto;
        object-fit: contain;

        @media (min-width: 860px) {
          height: 36px;
        }
      }

      .ma-header__nav {
        display: none;
        align-items: center;
        gap: 1.85rem;

        @media (min-width: 860px) {
          display: flex;
        }
      }

      .ma-header__link {
        font-size: 0.96rem;
        letter-spacing: 0.01em;
        padding-block: 0.2rem;
        border-bottom: 1px solid transparent;
        transition: border-color 180ms ease;

        &:hover,
        &.is-active {
          border-bottom-color: var(--ma-black);
        }
      }

      .ma-header__admin-chip {
        font-family: var(--ma-font-mono);
        font-size: 0.78rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        padding: 0.3rem 0.68rem;
        border: 1px solid var(--ma-black);
        background: var(--ma-stone);
      }

      .ma-header__actions {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .ma-lang-switch {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        font-family: var(--ma-font-mono);
        font-size: 0.82rem;
      }

      .ma-lang-switch__btn {
        background: transparent;
        border: none;
        padding: 0.2rem 0.3rem;
        cursor: pointer;
        color: var(--ma-muted);
        font-family: inherit;
        font-size: inherit;

        &.is-active {
          color: var(--ma-black);
          font-weight: 500;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
      }

      .ma-lang-switch__sep {
        color: #b5b5b5;
      }

      .ma-header__burger {
        background: transparent;
        border: 1px solid var(--ma-black);
        padding: 0.5rem 0.9rem;
        cursor: pointer;

        .ma-mono {
          font-size: 0.82rem;
          font-weight: 500;
        }

        @media (min-width: 860px) {
          display: none;
        }
      }

      .ma-cart-btn {
        background: var(--ma-white);
        color: var(--ma-black);
        border: 1px solid var(--ma-black);
        padding: 0.5rem 0.9rem;
        cursor: pointer;
        transition: background-color 180ms ease, color 180ms ease;

        .ma-mono {
          font-size: 0.82rem;
          font-weight: 500;
        }

        &:hover {
          background: var(--ma-black);
          color: var(--ma-white);
        }
      }

      .ma-drawer {
        border-top: 1px solid var(--ma-border);
        background: var(--ma-white);
        padding-block: 1.5rem 2.25rem;

        @media (min-width: 860px) {
          display: none;
        }
      }

      .ma-drawer__nav {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .ma-drawer__link {
        font-size: 1.45rem;
        padding-block: 0.45rem;
        border-bottom: 1px solid var(--ma-border);
      }

      .ma-drawer__meta {
        margin-top: 0.5rem;
        color: var(--ma-muted);
      }
    `,
  ],
})
export class SiteHeaderComponent {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly isDev = environment.envName === 'DEV';
  readonly menuOpen = signal<boolean>(false);

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}

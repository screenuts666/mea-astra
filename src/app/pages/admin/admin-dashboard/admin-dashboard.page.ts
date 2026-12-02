import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { SeoService } from '../../../core/services/seo.service';
import { VersionService } from '../../../core/services/version.service';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="ma-dash">
      <div class="ma-dash__header">
        <div>
          <p class="ma-eyebrow">MEA ASTRA · BACKOFFICE</p>
          <h1 class="ma-h2">Console Operativa</h1>
        </div>
        <a routerLink="/" class="ma-btn ma-btn--outline ma-btn--sm">Apri Front Office</a>
      </div>

      <div class="ma-dash__stats">
        <article class="ma-card">
          <p class="ma-eyebrow">AMBIENTE ATTIVO</p>
          <p class="ma-h3">{{ versionService.envName }}</p>
          <p class="ma-mono ma-muted">DB: {{ versionService.databaseId }}</p>
        </article>

        <article class="ma-card">
          <p class="ma-eyebrow">VERSIONE &amp; MILESTONE</p>
          <p class="ma-h3">v{{ versionService.currentVersion }}</p>
          <p class="ma-mono ma-muted">Milestone {{ versionService.currentMilestone }} · {{ versionService.region }}</p>
        </article>

        <article class="ma-card">
          <p class="ma-eyebrow">RUOLO ACCESSO</p>
          <p class="ma-h3">
            @if (auth.isSuperAdmin()) {
              Super Admin
            } @else {
              Admin Titolare
            }
          </p>
          <p class="ma-mono ma-muted">{{ auth.user()?.email }}</p>
        </article>
      </div>

      <div class="ma-dash__modules">
        <article class="ma-card ma-card--active">
          <span class="ma-pill ma-pill--stone">ATTIVO · M1</span>
          <h2 class="ma-h3">Sistema, Versionamento &amp; Milestone</h2>
          <p class="ma-body">
            Controllo ambiente DEV/PROD, stato Service Worker PWA, aggiornamento forzato cache e
            log completo delle Milestone.
          </p>
          <a routerLink="/admin/sistema" class="ma-btn ma-btn--sm">Apri Sistema &amp; Versioni</a>
        </article>

        <article class="ma-card ma-card--active">
          <span class="ma-pill ma-pill--stone">ATTIVO · M2</span>
          <h2 class="ma-h3">Catalogo Prodotti &amp; Photo Studio AI</h2>
          <p class="ma-body">
            Upload prodotti da smartphone/Mac con scontorno client-side, auto bilanciamento del
            bianco, preview Prima/Dopo, WebP, seed DB e gestione ordini.
          </p>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <a routerLink="/admin/catalogo" class="ma-btn ma-btn--sm">Apri Catalogo</a>
            <a routerLink="/admin/ordini" class="ma-btn ma-btn--outline ma-btn--sm">Apri Ordini</a>
          </div>
        </article>

        <article class="ma-card ma-card--active">
          <span class="ma-pill ma-pill--stone">ATTIVO · M3</span>
          <h2 class="ma-h3">Calendario Corsi Airbnb-Style &amp; Ritiro Pezzi</h2>
          <p class="ma-body">
            Gestione slot, pacchetti 4 lezioni, stato “Pronto per il ritiro”, email Resend con .ics
            e sync Apple/Google Calendar.
          </p>
          <a routerLink="/admin/corsi" class="ma-btn ma-btn--sm">Apri Corsi &amp; Calendario</a>
        </article>

        <article class="ma-card ma-card--active">
          <span class="ma-pill ma-pill--stone">ATTIVO · M4</span>
          <h2 class="ma-h3">Promo, Buoni Regalo, Mailing List &amp; Fiscale</h2>
          <p class="ma-body">
            Locandine promo con fallback, Buoni Regalo con biglietto modificabile, campagne Resend
            ed export CSV/Excel commercialista.
          </p>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <a routerLink="/admin/promo-regali" class="ma-btn ma-btn--sm">Promo &amp; Regali</a>
            <a routerLink="/admin/marketing-fiscale" class="ma-btn ma-btn--outline ma-btn--sm">Mailing &amp; Fiscale</a>
          </div>
        </article>
      </div>
    </section>
  `,
  styles: [
    `
      .ma-dash__header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 1.5rem;
      }

      .ma-dash__stats,
      .ma-dash__modules {
        display: grid;
        gap: 1rem;
        margin-bottom: 1.5rem;
      }

      .ma-dash__stats {
        @media (min-width: 768px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-dash__modules {
        @media (min-width: 768px) {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .ma-card {
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.025);
        padding: 1.45rem;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.6rem;
        transition: border-color 160ms ease, box-shadow 160ms ease;

        &:hover {
          border-color: #d0d0c7;
        }
      }

      .ma-card--active {
        border-color: #e5e5df;
      }

      .ma-muted {
        color: var(--ma-muted);
        margin: 0;
      }
    `,
  ],
})
export class AdminDashboardPage {
  readonly auth = inject(AuthService);
  readonly versionService = inject(VersionService);
  private readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      this.seo.updatePage({
        title: 'Backoffice Dashboard',
        description: 'MEA ASTRA Backoffice',
        path: '/admin',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }
}

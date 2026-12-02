import { CommonModule, DatePipe } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { SeoService } from '../../../core/services/seo.service';
import { VersionService } from '../../../core/services/version.service';

@Component({
  selector: 'app-admin-system-page',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <section class="ma-sys">
      <div class="ma-sys__head">
        <div>
          <p class="ma-eyebrow">SUPER ADMIN &amp; TELEMETRIA PWA</p>
          <h1 class="ma-h2">{{ i18n.pick(i18n.strings.admin.system) }}</h1>
        </div>
        <div class="ma-sys__actions">
          <button
            type="button"
            class="ma-btn ma-btn--outline ma-btn--sm"
            [disabled]="versionService.checking()"
            (click)="versionService.checkForUpdates()"
          >
            {{ i18n.pick(i18n.strings.admin.checkUpdates) }}
          </button>
          @if (auth.isSuperAdmin()) {
            <button
              type="button"
              class="ma-btn ma-btn--sm"
              (click)="versionService.applyUpdate()"
            >
              {{ i18n.pick(i18n.strings.admin.forceRefresh) }}
            </button>
          }
        </div>
      </div>

      <div class="ma-sys__grid">
        <article class="ma-sys__panel">
          <h2 class="ma-h3">Ambiente &amp; Build</h2>
          <dl class="ma-kv">
            <div>
              <dt class="ma-mono">Versione client</dt>
              <dd class="ma-mono">v{{ versionService.currentVersion }}</dd>
            </div>
            <div>
              <dt class="ma-mono">Versione remota</dt>
              <dd class="ma-mono">v{{ versionService.remoteVersion() }}</dd>
            </div>
            <div>
              <dt class="ma-mono">Ambiente</dt>
              <dd>
                <span
                  class="ma-pill"
                  [class.ma-pill--dev]="versionService.envName === 'DEV'"
                  [class.ma-pill--prod]="versionService.envName === 'PROD'"
                >
                  {{ versionService.envName }}
                </span>
              </dd>
            </div>
            <div>
              <dt class="ma-mono">Firestore Database</dt>
              <dd class="ma-mono">{{ versionService.databaseId }}</dd>
            </div>
            <div>
              <dt class="ma-mono">Storage Prefix</dt>
              <dd class="ma-mono">{{ versionService.storagePrefix }}/</dd>
            </div>
            <div>
              <dt class="ma-mono">Regione Cloud</dt>
              <dd class="ma-mono">{{ versionService.region }}</dd>
            </div>
            <div>
              <dt class="ma-mono">Service Worker PWA</dt>
              <dd class="ma-mono">{{ versionService.swEnabled() ? 'ATTIVO' : 'DISATTIVO (serve/dev)' }}</dd>
            </div>
            <div>
              <dt class="ma-mono">Ultimo controllo</dt>
              <dd class="ma-mono">
                @if (versionService.lastCheckedAt(); as checked) {
                  {{ checked | date: 'dd/MM/yyyy HH:mm:ss' }}
                } @else {
                  —
                }
              </dd>
            </div>
          </dl>
        </article>

        <article class="ma-sys__panel">
          <h2 class="ma-h3">Log delle Milestone</h2>
          <div class="ma-milestones">
            @for (m of versionService.milestones; track m.code) {
              <div class="ma-milestone" [class.is-done]="m.status === 'completed'">
                <div class="ma-milestone__top">
                  <span class="ma-mono">{{ m.code }} · v{{ m.version }}</span>
                  <span class="ma-pill" [class.ma-pill--stone]="m.status === 'completed'">
                    {{ m.status === 'completed' ? 'COMPLETATA' : 'PIANIFICATA' }}
                  </span>
                </div>
                <strong class="ma-milestone__title">
                  {{ i18n.lang() === 'en' ? m.titleEn : m.titleIt }}
                </strong>
                <p class="ma-body ma-milestone__desc">
                  {{ i18n.lang() === 'en' ? m.summaryEn : m.summaryIt }}
                </p>
              </div>
            }
          </div>
        </article>
      </div>
    </section>
  `,
  styles: [
    `
      .ma-sys__head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 1.5rem;
      }

      .ma-sys__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.65rem;
      }

      .ma-sys__grid {
        display: grid;
        gap: 1.25rem;

        @media (min-width: 960px) {
          grid-template-columns: 0.85fr 1.15fr;
          align-items: start;
        }
      }

      .ma-sys__panel {
        background: var(--ma-white);
        border: 1px solid var(--ma-border-strong);
        padding: 1.4rem;
      }

      .ma-kv {
        margin: 1rem 0 0;
        border-top: 1px solid var(--ma-border);

        > div {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          padding-block: 0.65rem;
          border-bottom: 1px solid var(--ma-border);
        }

        dt {
          color: var(--ma-muted);
        }

        dd {
          margin: 0;
          text-align: right;
        }
      }

      .ma-milestones {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        margin-top: 1rem;
      }

      .ma-milestone {
        border: 1px solid var(--ma-border);
        padding: 1rem;
        background: var(--ma-gallery);

        &.is-done {
          background: var(--ma-white);
          border-color: var(--ma-black);
        }
      }

      .ma-milestone__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.45rem;
      }

      .ma-milestone__title {
        display: block;
        font-size: 1.05rem;
        margin-bottom: 0.35rem;
      }

      .ma-milestone__desc {
        margin: 0;
        font-size: 0.92rem;
        color: var(--ma-muted);
      }
    `,
  ],
})
export class AdminSystemPage {
  readonly auth = inject(AuthService);
  readonly versionService = inject(VersionService);
  readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      this.seo.updatePage({
        title: 'Sistema & Versioni',
        description: 'MEA ASTRA System telemetry and milestones',
        path: '/admin/sistema',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }
}

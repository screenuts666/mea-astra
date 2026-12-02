import { CommonModule, DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import {
  DevSyncService,
  SYNCABLE_COLLECTIONS,
  SyncableCollection,
} from '../../../core/services/dev-sync.service';
import { I18nService } from '../../../core/services/i18n.service';
import { SeoService } from '../../../core/services/seo.service';
import { VersionService } from '../../../core/services/version.service';

@Component({
  selector: 'app-admin-system-page',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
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
              <dd class="ma-mono">
                {{ versionService.swEnabled() ? 'ATTIVO' : 'DISATTIVO (serve/dev)' }}
              </dd>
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

      @if (versionService.envName === 'DEV' && auth.isSuperAdmin()) {
        <article class="ma-sys__panel ma-clone-panel">
          <div class="ma-clone-panel__head">
            <div>
              <span class="ma-pill ma-pill--dev">SOLO DEV · SUPER ADMIN</span>
              <h2 class="ma-h3 ma-clone-panel__title">
                Sincronizzazione DB: Clona PROD &rarr; DEV
              </h2>
            </div>
            <div class="ma-clone-panel__presets">
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="selectAll()">
                Seleziona tutte
              </button>
              <button
                type="button"
                class="ma-btn ma-btn--outline ma-btn--sm"
                (click)="selectCatalogAndCourses()"
              >
                Solo Catalogo &amp; Corsi
              </button>
            </div>
          </div>

          <p class="ma-clone-banner">
            Operazione unidirezionale sicura: legge in sola lettura da
            <strong><code>(default)</code> (PROD)</strong> e scrive esclusivamente su
            <strong><code>mea-astra-dev</code> (DEV)</strong> — mai il contrario. Il documento
            <code>app_config/system</code> viene preservato per i log DEV.
          </p>

          <div class="ma-clone-collections">
            @for (col of allCollections; track col) {
              <label class="ma-check-chip">
                <input
                  type="checkbox"
                  [checked]="isCollectionSelected(col)"
                  [disabled]="devSync.syncing()"
                  (change)="toggleCollection(col)"
                />
                <span class="ma-mono">{{ col }}</span>
              </label>
            }
          </div>

          <label class="ma-mirror-toggle">
            <input
              type="checkbox"
              [(ngModel)]="mirrorDeleteExtraDevDocs"
              [disabled]="devSync.syncing()"
            />
            <span>
              <strong>Mirror esatto:</strong> rimuovi i documenti presenti solo in DEV (non
              selezionato = upsert sicuro)
            </span>
          </label>

          <div class="ma-clone-confirm-row">
            <label class="ma-clone-confirm-field">
              <span class="ma-mono">Digita CLONA DEV per abilitare l’operazione</span>
              <input
                type="text"
                [(ngModel)]="confirmText"
                placeholder="CLONA DEV"
                class="ma-input-mono"
                [disabled]="devSync.syncing()"
              />
            </label>
            <button
              type="button"
              class="ma-btn"
              [disabled]="!canRunClone()"
              (click)="runCloneProdToDev()"
            >
              @if (devSync.syncing()) {
                Clonazione in corso...
              } @else {
                Clona PROD &rarr; DEV
              }
            </button>
          </div>

          @if (devSync.syncing() || devSync.currentStep()) {
            <p class="ma-mono ma-clone-step">{{ devSync.currentStep() }}</p>
          }

          @if (devSync.lastError(); as err) {
            <p class="ma-clone-error" role="alert">{{ err }}</p>
          }

          @if (devSync.lastResult(); as res) {
            @if (!res.error) {
              <div class="ma-clone-report">
                <p class="ma-mono">
                  Completato ({{ res.completedAt | date: 'HH:mm:ss' }}):
                  {{ res.totalCopied }} copiati · {{ res.totalDeleted }} rimossi
                </p>
                <table class="ma-clone-table">
                  <thead>
                    <tr>
                      <th class="ma-mono">Collezione</th>
                      <th class="ma-mono">Copiati</th>
                      <th class="ma-mono">Rimossi</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (r of res.reports; track r.collection) {
                      <tr>
                        <td class="ma-mono">{{ r.collection }}</td>
                        <td class="ma-mono">{{ r.copied }}</td>
                        <td class="ma-mono">{{ r.deleted }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          }
        </article>
      }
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
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.025);
        padding: 1.45rem;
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
        border: 1px solid #eaeae4;
        border-radius: 10px;
        padding: 1rem 1.1rem;
        background: #fafaf7;

        &.is-done {
          background: var(--ma-white);
          border-color: #d4d4cc;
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

      .ma-clone-panel {
        margin-top: 1.25rem;
        border: 2px solid #f59e0b;
      }

      .ma-clone-panel__head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 1rem;
      }

      .ma-clone-panel__title {
        margin: 0.55rem 0 0;
      }

      .ma-clone-panel__presets {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .ma-clone-banner {
        margin: 0 0 1.25rem;
        padding: 0.9rem 1.05rem;
        background: var(--ma-amber-bg);
        color: #78350f;
        border: 1px solid #f5d08a;
        border-radius: 10px;
        font-size: 0.94rem;
        line-height: 1.5;
      }

      .ma-clone-collections {
        display: grid;
        gap: 0.55rem;
        grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        margin-bottom: 1.15rem;
      }

      .ma-check-chip {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.58rem 0.8rem;
        border: 1px solid #eaeae4;
        border-radius: 8px;
        background: #fafaf7;
        cursor: pointer;
      }

      .ma-mirror-toggle {
        display: flex;
        align-items: flex-start;
        gap: 0.6rem;
        margin-bottom: 1.25rem;
        font-size: 0.94rem;
        cursor: pointer;

        input {
          margin-top: 0.2rem;
        }
      }

      .ma-clone-confirm-row {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 0.85rem;
      }

      .ma-clone-confirm-field {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        flex: 1;
        min-width: 220px;
      }

      .ma-input-mono {
        padding: 0.72rem 0.9rem;
        border: 1px solid #d5d5cd;
        border-radius: 8px;
        font-family: var(--ma-font-mono);
        font-size: 0.9rem;
        background: var(--ma-white);
        color: var(--ma-black);
      }

      .ma-clone-step {
        margin: 1rem 0 0;
        color: var(--ma-muted);
      }

      .ma-clone-error {
        margin: 1rem 0 0;
        padding: 0.8rem 0.95rem;
        background: var(--ma-danger-bg);
        color: var(--ma-danger);
        border: 1px solid var(--ma-danger);
        font-size: 0.92rem;
      }

      .ma-clone-report {
        margin-top: 1.15rem;
        padding-top: 1rem;
        border-top: 1px solid var(--ma-border);
      }

      .ma-clone-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 0.65rem;

        th,
        td {
          text-align: left;
          padding: 0.45rem 0.6rem;
          border-bottom: 1px solid var(--ma-border);
        }

        th {
          color: var(--ma-muted);
        }
      }
    `,
  ],
})
export class AdminSystemPage {
  readonly auth = inject(AuthService);
  readonly versionService = inject(VersionService);
  readonly devSync = inject(DevSyncService);
  readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  readonly allCollections = SYNCABLE_COLLECTIONS;
  readonly selectedCollections = signal<Set<SyncableCollection>>(new Set(SYNCABLE_COLLECTIONS));

  mirrorDeleteExtraDevDocs = false;
  confirmText = '';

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

  isCollectionSelected(col: SyncableCollection): boolean {
    return this.selectedCollections().has(col);
  }

  toggleCollection(col: SyncableCollection): void {
    const next = new Set(this.selectedCollections());
    if (next.has(col)) {
      next.delete(col);
    } else {
      next.add(col);
    }
    this.selectedCollections.set(next);
  }

  selectAll(): void {
    this.selectedCollections.set(new Set(SYNCABLE_COLLECTIONS));
  }

  selectCatalogAndCourses(): void {
    this.selectedCollections.set(new Set(['categories', 'products', 'courses', 'course_slots', 'promos']));
  }

  canRunClone(): boolean {
    return (
      !this.devSync.syncing() &&
      this.selectedCollections().size > 0 &&
      this.confirmText.trim() === 'CLONA DEV'
    );
  }

  async runCloneProdToDev(): Promise<void> {
    if (!this.canRunClone()) {
      return;
    }
    await this.devSync.cloneProdToDev({
      collections: Array.from(this.selectedCollections()),
      mirrorDeleteExtraDevDocs: this.mirrorDeleteExtraDevDocs,
    });
    this.confirmText = '';
  }
}

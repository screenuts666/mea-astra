import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../../core/services/i18n.service';
import { MarketingFiscalService } from '../../../core/services/marketing-fiscal.service';
import { SeoService } from '../../../core/services/seo.service';

type MfTab = 'mailing' | 'fiscal';

@Component({
  selector: 'app-admin-marketing-fiscal-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="ma-amf">
      <div class="ma-amf__head">
        <div>
          <p class="ma-eyebrow">BACKOFFICE · MAILING LIST &amp; CONTABILITÀ COMMERCIALISTA</p>
          <h1 class="ma-h2">Mailing List &amp; Registro Fiscale</h1>
        </div>
      </div>

      @if (feedback(); as msg) {
        <p class="ma-toast ma-mono">{{ msg }}</p>
      }

      <div class="ma-tabs" role="tablist">
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'mailing'"
          (click)="activeTab.set('mailing')"
        >
          Mailing List &amp; Campagne ({{ mf.subscribers().length }})
        </button>
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'fiscal'"
          (click)="activeTab.set('fiscal')"
        >
          Registro Fiscale &amp; Export ({{ filteredFiscal().length }})
        </button>
      </div>

      @if (activeTab() === 'mailing') {
        <div class="ma-grid2">
          <article class="ma-box">
            <h2 class="ma-h3">Compositore Campagna Newsletter / Promo (Resend)</h2>
            <p class="ma-body">
              Invia comunicazioni agli iscritti attivi con link automatico di disiscrizione 1-click.
            </p>
            <div class="ma-stack">
              <div class="ma-row2">
                <select [(ngModel)]="campLang" name="cLang" class="ma-input">
                  <option value="all">Tutte le lingue (IT + EN)</option>
                  <option value="it">Solo Italiano</option>
                  <option value="en">Solo English</option>
                </select>
                <select [(ngModel)]="campSource" name="cSrc" class="ma-input">
                  <option value="all">Tutte le origini</option>
                  <option value="standalone">Solo Iscrizione Autonoma</option>
                  <option value="order">Solo Clienti Ordini</option>
                  <option value="course">Solo Allievi Corsi</option>
                </select>
              </div>
              <input type="text" [(ngModel)]="campSubject" name="cSubj" placeholder="Oggetto email *" class="ma-input" />
              <textarea [(ngModel)]="campBody" name="cBody" rows="5" placeholder="Testo comunicazione o promo stagionale..." class="ma-input"></textarea>
              <button type="button" class="ma-btn ma-btn--sm" [disabled]="sendingCampaign()" (click)="sendCampaign()">
                {{ sendingCampaign() ? 'Invio in corso...' : 'Invia Campagna via Resend' }}
              </button>
            </div>
          </article>

          <article class="ma-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.85rem;">
              <h2 class="ma-h3" style="margin:0;">Iscritti ({{ filteredSubscribers().length }})</h2>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="mf.exportSubscribersCsv(filteredSubscribers())">
                Esporta CSV Iscritti
              </button>
            </div>

            <div class="ma-row2" style="margin-bottom:0.85rem;">
              <select [ngModel]="subFilterSource()" (ngModelChange)="subFilterSource.set($event)" class="ma-input">
                <option value="all">Tutte le origini</option>
                <option value="standalone">Standalone</option>
                <option value="order">Ordine</option>
                <option value="course">Corso</option>
              </select>
              <select [ngModel]="subFilterStatus()" (ngModelChange)="subFilterStatus.set($event)" class="ma-input">
                <option value="all">Tutti gli stati</option>
                <option value="subscribed">Iscritti attivi</option>
                <option value="unsubscribed">Disiscritti</option>
              </select>
            </div>

            <div class="ma-row3" style="margin-bottom:1rem;">
              <input type="email" [(ngModel)]="manualEmail" name="mEmail" placeholder="Aggiungi email" class="ma-input" />
              <input type="text" [(ngModel)]="manualName" name="mName" placeholder="Nome" class="ma-input" />
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="addManualSub()">
                + Aggiungi
              </button>
            </div>

            <div class="ma-stack">
              @for (s of filteredSubscribers(); track s.id) {
                <div class="ma-row-card">
                  <div>
                    <strong>{{ s.email }}</strong>
                    <div class="ma-mono ma-muted">
                      {{ s.name || '—' }} · {{ s.source }} · {{ s.lang.toUpperCase() }} · {{ s.status }}
                    </div>
                  </div>
                  <div style="display:flex;gap:0.4rem;">
                    <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="mf.toggleSubscriberStatus(s)">
                      {{ s.status === 'subscribed' ? 'Disiscrivi' : 'Riattiva' }}
                    </button>
                    <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="mf.deleteSubscriber(s.id)">
                      Elimina
                    </button>
                  </div>
                </div>
              } @empty {
                <p class="ma-muted">Nessun iscritto trovato.</p>
              }
            </div>
          </article>
        </div>
      } @else {
        <article class="ma-box">
          <div class="ma-fiscal-top">
            <div class="ma-row3" style="flex:1;">
              <label class="ma-field">
                <span class="ma-mono">Da data</span>
                <input type="date" [ngModel]="fFromDate()" (ngModelChange)="fFromDate.set($event)" class="ma-input" />
              </label>
              <label class="ma-field">
                <span class="ma-mono">A data</span>
                <input type="date" [ngModel]="fToDate()" (ngModelChange)="fToDate.set($event)" class="ma-input" />
              </label>
              <label class="ma-field">
                <span class="ma-mono">Pagamento</span>
                <select [ngModel]="fPayStatus()" (ngModelChange)="fPayStatus.set($event)" class="ma-input">
                  <option value="all">Tutti</option>
                  <option value="paid">Saldato</option>
                  <option value="deposit_paid">Caparra</option>
                  <option value="pending">In attesa</option>
                </select>
              </label>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
              <button type="button" class="ma-btn ma-btn--sm" (click)="consolidateLedger()">
                Consolida Progressivi Fiscali
              </button>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="mf.exportFiscalCsv(filteredFiscal())">
                Esporta CSV Commercialista
              </button>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="mf.exportFiscalExcel(filteredFiscal())">
                Esporta Excel (.xls)
              </button>
            </div>
          </div>

          <div class="ma-kpis">
            <div class="ma-kpi">
              <span class="ma-mono ma-muted">TOTALE PERIODO</span>
              <strong>{{ totalPeriodEur() }} €</strong>
            </div>
            <div class="ma-kpi">
              <span class="ma-mono ma-muted">SALDATO</span>
              <strong>{{ paidPeriodEur() }} €</strong>
            </div>
            <div class="ma-kpi">
              <span class="ma-mono ma-muted">MOVIMENTI</span>
              <strong>{{ filteredFiscal().length }}</strong>
            </div>
          </div>

          <div class="ma-table-wrap">
            <table class="ma-table">
              <thead>
                <tr class="ma-mono">
                  <th>Progressivo</th>
                  <th>Data</th>
                  <th>Rif.</th>
                  <th>Cliente</th>
                  <th>Descrizione</th>
                  <th>Importo</th>
                  <th>Pagamento</th>
                </tr>
              </thead>
              <tbody>
                @for (row of filteredFiscal(); track row.id) {
                  <tr>
                    <td class="ma-mono">{{ row.fiscalProgressive || '—' }}</td>
                    <td class="ma-mono">{{ row.dateIso }}</td>
                    <td class="ma-mono">{{ row.referenceCode }}</td>
                    <td>{{ row.customerName }}</td>
                    <td>{{ row.description }}</td>
                    <td class="ma-mono"><strong>{{ row.amountEur }} €</strong></td>
                    <td class="ma-mono">{{ row.paymentStatus }}</td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="ma-muted">Nessun movimento registrato nel periodo selezionato.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </article>
      }
    </section>
  `,
  styles: [
    `
      .ma-amf__head {
        margin-bottom: 1.25rem;
      }

      .ma-toast {
        padding: 0.85rem 1.1rem;
        background: #f2f1ec;
        border: 1px solid #d8d8cf;
        border-radius: 10px;
        margin-bottom: 1rem;
      }

      .ma-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1.25rem;
      }

      .ma-tab-btn {
        padding: 0.55rem 1.05rem;
        border: 1px solid #e2e2da;
        border-radius: 8px;
        background: var(--ma-white);
        color: #52524c;
        font-family: var(--ma-font-sans);
        font-size: 0.88rem;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;

        &:hover {
          background: #f5f4ef;
          color: #1c1c1a;
        }

        &.is-active {
          background: #1c1c1a;
          border-color: #1c1c1a;
          color: var(--ma-white);
        }
      }

      .ma-grid2 {
        display: grid;
        gap: 1.25rem;

        @media (min-width: 960px) {
          grid-template-columns: 0.9fr 1.1fr;
          align-items: start;
        }
      }

      .ma-box {
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.025);
        padding: 1.45rem;
      }

      .ma-stack {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .ma-row2,
      .ma-row3 {
        display: grid;
        gap: 0.6rem;
      }

      .ma-row2 {
        @media (min-width: 640px) {
          grid-template-columns: 1fr 1fr;
        }
      }

      .ma-row3 {
        @media (min-width: 640px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-field {
        display: flex;
        flex-direction: column;
        gap: 0.28rem;
      }

      .ma-input {
        width: 100%;
        padding: 0.62rem 0.82rem;
        border: 1px solid #d5d5cd;
        border-radius: 8px;
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
        transition: border-color 150ms ease, box-shadow 150ms ease;

        &:focus {
          outline: none;
          border-color: #1c1c1a;
          box-shadow: 0 0 0 3px rgba(28, 28, 26, 0.08);
        }
      }

      .ma-row-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
        padding: 0.88rem;
        border: 1px solid #eaeae4;
        border-radius: 10px;
        background: #fafaf7;
      }

      .ma-fiscal-top {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        margin-bottom: 1.25rem;
      }

      .ma-kpis {
        display: grid;
        gap: 0.75rem;
        grid-template-columns: repeat(3, 1fr);
        margin-bottom: 1.25rem;
      }

      .ma-kpi {
        border: 1px solid #eaeae4;
        border-radius: 10px;
        background: #fafaf7;
        padding: 0.95rem 1.05rem;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;

        strong {
          font-size: 1.35rem;
        }
      }

      .ma-table-wrap {
        overflow-x: auto;
      }

      .ma-table {
        width: 100%;
        border-collapse: collapse;

        th,
        td {
          text-align: left;
          padding: 0.6rem 0.7rem;
          border-bottom: 1px solid var(--ma-border);
          white-space: nowrap;
        }

        th {
          color: var(--ma-muted);
        }
      }

      .ma-muted {
        color: var(--ma-muted);
      }
    `,
  ],
})
export class AdminMarketingFiscalPage {
  readonly mf = inject(MarketingFiscalService);
  private readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  readonly activeTab = signal<MfTab>('mailing');
  readonly feedback = signal<string | null>(null);
  readonly sendingCampaign = signal<boolean>(false);

  // Mailing filters & form
  readonly subFilterSource = signal<'all' | 'standalone' | 'order' | 'course'>('all');
  readonly subFilterStatus = signal<'all' | 'subscribed' | 'unsubscribed'>('all');
  manualEmail = '';
  manualName = '';
  campLang: 'all' | 'it' | 'en' = 'all';
  campSource: 'all' | 'standalone' | 'order' | 'course' = 'all';
  campSubject = '';
  campBody = '';

  // Fiscal filters
  readonly fFromDate = signal<string>('');
  readonly fToDate = signal<string>('');
  readonly fPayStatus = signal<'all' | 'paid' | 'deposit_paid' | 'pending'>('all');

  readonly filteredSubscribers = computed(() => {
    const src = this.subFilterSource();
    const st = this.subFilterStatus();
    return this.mf
      .subscribers()
      .filter((s) => (src === 'all' ? true : s.source === src))
      .filter((s) => (st === 'all' ? true : s.status === st));
  });

  readonly filteredFiscal = computed(() => {
    const from = this.fFromDate();
    const to = this.fToDate();
    const pay = this.fPayStatus();
    return this.mf
      .fiscalRows()
      .filter((r) => (from ? r.dateIso >= from : true))
      .filter((r) => (to ? r.dateIso <= to : true))
      .filter((r) => (pay === 'all' ? true : r.paymentStatus === pay));
  });

  readonly totalPeriodEur = computed(() =>
    this.filteredFiscal().reduce((acc, r) => acc + r.amountEur, 0),
  );
  readonly paidPeriodEur = computed(() =>
    this.filteredFiscal()
      .filter((r) => r.paymentStatus === 'paid')
      .reduce((acc, r) => acc + r.amountEur, 0),
  );

  constructor() {
    void this.mf.loadSubscribers();
    void this.mf.loadFiscalRecords();

    effect(() => {
      this.seo.updatePage({
        title: 'Mailing List & Registro Fiscale',
        description: 'MEA ASTRA Backoffice Marketing & Fiscal Ledger',
        path: '/admin/marketing-fiscale',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }

  async addManualSub(): Promise<void> {
    await this.mf.addManualSubscriber(this.manualEmail, this.manualName, 'it');
    this.manualEmail = '';
    this.manualName = '';
  }

  async sendCampaign(): Promise<void> {
    if (!this.campSubject.trim() || !this.campBody.trim()) return;
    this.sendingCampaign.set(true);
    try {
      const res = await this.mf.sendCampaign({
        subject: this.campSubject.trim(),
        bodyText: this.campBody.trim(),
        targetLang: this.campLang,
        targetSource: this.campSource,
      });
      this.feedback.set(
        res.emailSent
          ? `Campagna inviata via Resend a ${res.recipientCount} iscritti!`
          : `Dry-run OK (${res.recipientCount} destinatari trovati; imposta RESEND_API_KEY per l'invio reale).`,
      );
    } finally {
      this.sendingCampaign.set(false);
    }
  }

  async consolidateLedger(): Promise<void> {
    const count = await this.mf.consolidateToFiscalLedger();
    this.feedback.set(`Consolidati ${count} movimenti nel registro fiscale Firestore.`);
  }
}

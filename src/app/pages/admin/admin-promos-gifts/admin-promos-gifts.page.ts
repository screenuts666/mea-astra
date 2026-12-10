import { CommonModule, DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DEFAULT_GIFT_CARD_TEMPLATE,
  GiftCardDoc,
  GiftCardStatus,
  GiftPaymentStatus,
  PromoDoc,
} from '../../../core/models/m4.models';
import { AuthService } from '../../../core/services/auth.service';
import { GiftCardsService } from '../../../core/services/gift-cards.service';
import { I18nService } from '../../../core/services/i18n.service';
import { PromosService } from '../../../core/services/promos.service';
import { SeoService } from '../../../core/services/seo.service';

type PromosTab = 'promos' | 'gifts';

@Component({
  selector: 'app-admin-promos-gifts-page',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  template: `
    <section class="ma-apg">
      <div class="ma-apg__head">
        <div>
          <p class="ma-eyebrow">BACKOFFICE · HOMEPAGE PROMO &amp; BUONI REGALO</p>
          <h1 class="ma-h2">Promo Stagionali &amp; Gift Card</h1>
        </div>
        @if (auth.isSuperAdmin()) {
          <button
            type="button"
            class="ma-btn ma-btn--outline ma-btn--sm"
            (click)="seedFallback()"
          >
            Crea / Ripristina Promo Fallback Default
          </button>
        }
      </div>

      @if (feedbackMsg(); as msg) {
        <p class="ma-toast ma-mono">{{ msg }}</p>
      }

      <div class="ma-tabs" role="tablist">
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'promos'"
          (click)="activeTab.set('promos')"
        >
          Promo Stagionali &amp; Richieste ({{ promosService.promos().length }})
        </button>
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'gifts'"
          (click)="activeTab.set('gifts')"
        >
          Buoni Regalo &amp; Biglietto ({{ giftCardsService.giftCards().length }})
        </button>
      </div>

      @if (activeTab() === 'promos') {
        <div class="ma-grid2">
          <article class="ma-box">
            <h2 class="ma-h3">{{ pFormId ? 'Modifica Promo / Fallback' : 'Nuova Promo Homepage' }}</h2>
            <div class="ma-stack">
              <div class="ma-row2">
                <input type="text" [(ngModel)]="pBadgeIt" name="pBadIt" placeholder="Badge IT (es. SAN VALENTINO)" class="ma-input" />
                <input type="text" [(ngModel)]="pBadgeEn" name="pBadEn" placeholder="Badge EN" class="ma-input" />
              </div>
              <input type="text" [(ngModel)]="pTitleIt" name="pTitIt" placeholder="Titolo Promo IT *" class="ma-input" />
              <input type="text" [(ngModel)]="pTitleEn" name="pTitEn" placeholder="Titolo Promo EN" class="ma-input" />
              <textarea [(ngModel)]="pSubIt" name="pSubIt" rows="2" placeholder="Sottotitolo IT" class="ma-input"></textarea>
              <div class="ma-row2">
                <input type="text" [(ngModel)]="pCtaIt" name="pCtaIt" placeholder="Testo bottone CTA IT" class="ma-input" />
                <select [(ngModel)]="pCtaRoute" name="pRoute" class="ma-input">
                  <option value="/corsi">Corsi (/corsi)</option>
                  <option value="/buoni-regalo">Buoni Regalo (/buoni-regalo)</option>
                  <option value="/archivio">Archivio (/archivio)</option>
                </select>
              </div>
              <div class="ma-row2">
                <label class="ma-field">
                  <span class="ma-mono">Data Inizio</span>
                  <input type="date" [(ngModel)]="pStartDate" name="pStart" class="ma-input" />
                </label>
                <label class="ma-field">
                  <span class="ma-mono">Data Fine</span>
                  <input type="date" [(ngModel)]="pEndDate" name="pEnd" class="ma-input" />
                </label>
              </div>

              <label class="ma-field">
                <span class="ma-mono">Locandina WebP (carica nuova o lascia URL esistente)</span>
                <input type="file" accept="image/*" (change)="onPosterSelected($event)" />
              </label>
              <input type="text" [(ngModel)]="pImageUrl" name="pImgUrl" placeholder="URL locandina" class="ma-input" />

              <div class="ma-checks">
                <label class="ma-check"><input type="checkbox" [(ngModel)]="pShowCountdown" name="pCd" /> Countdown fine promo</label>
                <label class="ma-check"><input type="checkbox" [(ngModel)]="pQuickForm" name="pQf" /> Form richiesta veloce</label>
                <label class="ma-check"><input type="checkbox" [(ngModel)]="pIsFallback" name="pFb" /> Locandina Fallback Default</label>
                <label class="ma-check"><input type="checkbox" [(ngModel)]="pActive" name="pAct" /> Attiva</label>
              </div>

              <div style="display:flex;gap:0.5rem;">
                <button type="button" class="ma-btn ma-btn--sm" [disabled]="uploadingPoster()" (click)="savePromo()">
                  {{ uploadingPoster() ? 'Upload WebP...' : 'Salva Promo' }}
                </button>
                @if (pFormId) {
                  <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="resetPromoForm()">
                    Annulla
                  </button>
                }
              </div>
            </div>
          </article>

          <div class="ma-col-stack">
            <article class="ma-box">
              <div class="ma-preview-head">
                <div>
                  <p class="ma-eyebrow">ANTEPRIMA LIVE IN HOME</p>
                  <h2 class="ma-h3" style="margin:0;">Come apparirà la promo</h2>
                </div>
                <span class="ma-mono ma-muted">Rotta CTA: {{ pCtaRoute }}</span>
              </div>

              <div class="ma-promo-preview">
                <div class="ma-promo-preview__poster">
                  <img
                    [src]="pImageUrl.trim() || 'assets/images/barattolo-rosso-metallizzato.jpg'"
                    [alt]="pTitleIt || 'Anteprima locandina promo MEA ASTRA'"
                  />
                </div>

                <div class="ma-promo-preview__copy">
                  <div class="ma-promo-preview__pills">
                    <span class="ma-promo-preview__badge">{{ pBadgeIt.trim() || 'PROMO STAGIONALE' }}</span>
                    @if (pShowCountdown && !pIsFallback) {
                      <span class="ma-promo-preview__cd">
                        Termina tra {{ previewRemainingDays() }} giorni
                      </span>
                    }
                  </div>

                  <h3 class="ma-promo-preview__title">
                    {{ pTitleIt.trim() || 'Titolo della promo in Home' }}
                  </h3>
                  <p class="ma-promo-preview__sub">
                    {{
                      pSubIt.trim() ||
                        'Anteprima del sottotitolo descrittivo che apparirà nella sezione promo della landing.'
                    }}
                  </p>

                  <div class="ma-promo-preview__btns">
                    <span class="ma-promo-preview__cta">{{ pCtaIt.trim() || 'Scopri di più' }}</span>
                    @if (pQuickForm) {
                      <span class="ma-promo-preview__cta-out">Richiedi info / Prenota promo</span>
                    }
                  </div>
                </div>
              </div>
            </article>

            <article class="ma-box">
              <h2 class="ma-h3">Promo Configurate</h2>
            <p class="ma-mono ma-muted">
              Attualmente visibile in Home: <strong>{{ promosService.displayedPromo().title.it }}</strong>
              ({{ promosService.displayedPromo().isFallback ? 'FALLBACK' : 'PROMO A TEMPO' }})
            </p>
            <div class="ma-stack" style="margin-top:0.85rem;">
              @for (pr of promosService.promos(); track pr.id) {
                <div class="ma-row-card">
                  <div>
                    <strong>{{ pr.title.it }}</strong>
                    <div class="ma-mono ma-muted">
                      {{ pr.isFallback ? 'FALLBACK' : pr.startDateIso + ' -> ' + pr.endDateIso }} ·
                      {{ pr.active ? 'ATTIVA' : 'SPENTA' }}
                    </div>
                  </div>
                  <div style="display:flex;gap:0.4rem;">
                    <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="editPromo(pr)">
                      Modifica
                    </button>
                    @if (!pr.isFallback) {
                      <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="promosService.deletePromo(pr.id)">
                        Elimina
                      </button>
                    }
                  </div>
                </div>
              }
            </div>

            <h3 class="ma-h3" style="margin-top:1.5rem;">Richieste da Form Promo ({{ promosService.inquiries().length }})</h3>
            <div class="ma-stack">
              @for (inq of promosService.inquiries(); track inq.id) {
                <div class="ma-row-card">
                  <div>
                    <strong>{{ inq.fullName }}</strong> ({{ inq.email }})
                    <div class="ma-mono ma-muted">{{ inq.promoTitle }} · {{ inq.createdAtMs | date: 'dd/MM HH:mm' }}</div>
                    <p style="margin:0.35rem 0 0;">{{ inq.message }}</p>
                  </div>
                </div>
              } @empty {
                <p class="ma-muted">Nessuna richiesta promo ricevuta.</p>
              }
            </div>
            </article>
          </div>
        </div>
      } @else {
        <article class="ma-box" style="margin-bottom: 1.25rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
            <h2 class="ma-h3" style="margin:0;">Template Biglietto di Default (Autocompilazione)</h2>
            <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="showTplEditor.set(!showTplEditor())">
              {{ showTplEditor() ? 'Chiudi Template' : 'Modifica Template Default' }}
            </button>
          </div>
          @if (showTplEditor()) {
            <p class="ma-mono ma-muted" style="margin-top:0.65rem;">
              {{ placeholderHelp }}
            </p>
            <div class="ma-row2">
              <textarea [(ngModel)]="tplIt" name="tplIt" rows="7" class="ma-input"></textarea>
              <textarea [(ngModel)]="tplEn" name="tplEn" rows="7" class="ma-input"></textarea>
            </div>
            <button type="button" class="ma-btn ma-btn--sm" style="margin-top:0.65rem;" (click)="saveTemplate()">
              Salva Template Default
            </button>
          }
        </article>

        <div class="ma-stack">
          @for (card of giftCardsService.giftCards(); track card.id) {
            <article class="ma-box">
              <div class="ma-row-card" style="border:none;padding:0;background:transparent;">
                <div>
                  <span class="ma-mono"><strong>{{ card.code }}</strong> · {{ card.createdAtMs | date: 'dd/MM/yyyy' }}</span>
                  <h3 class="ma-h3">{{ card.experienceTitle }} ({{ card.amountEur }} €)</h3>
                  <p class="ma-mono ma-muted">
                    Da: {{ card.buyerName }} ({{ card.buyerEmail }} · {{ card.buyerPhone }}) &rarr;
                    Per: {{ card.recipientName }}
                  </p>
                </div>
                <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                  <select
                    [ngModel]="card.paymentStatus"
                    (ngModelChange)="updateGiftField(card, 'paymentStatus', $event)"
                    class="ma-input-sm"
                  >
                    <option value="pending">Pagamento in attesa</option>
                    <option value="paid">Saldato</option>
                    <option value="refunded">Rimborsato</option>
                  </select>
                  <select
                    [ngModel]="card.status"
                    (ngModelChange)="updateGiftField(card, 'status', $event)"
                    class="ma-input-sm"
                  >
                    <option value="pending">In attesa</option>
                    <option value="active">Attivo</option>
                    <option value="sent">Biglietto Inviato</option>
                    <option value="redeemed">Riscattato</option>
                  </select>
                </div>
              </div>

              <label class="ma-field" style="margin-top:0.9rem;">
                <span class="ma-mono">Bozza Biglietto (autocompilata e modificabile prima dell’invio)</span>
                <textarea
                  [ngModel]="getDraft(card)"
                  (ngModelChange)="setDraft(card.id, $event)"
                  rows="6"
                  class="ma-input"
                ></textarea>
              </label>

              <div style="display:flex;flex-wrap:wrap;gap:0.55rem;margin-top:0.75rem;">
                <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="regenerateDraft(card)">
                  Rigenera da Template
                </button>
                <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="saveGiftDraft(card)">
                  Salva Bozza
                </button>
                <button type="button" class="ma-btn ma-btn--sm" (click)="sendGiftEmail(card)">
                  Invia Biglietto via Email (Resend)
                </button>
                <a
                  [href]="giftCardsService.buildWhatsappTicketLink(card, false)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="ma-btn ma-btn--outline ma-btn--sm"
                >
                  Invia WhatsApp Acquirente
                </a>
                @if (card.recipientPhone) {
                  <a
                    [href]="giftCardsService.buildWhatsappTicketLink(card, true)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="ma-btn ma-btn--outline ma-btn--sm"
                  >
                    Invia WhatsApp Destinatario
                  </a>
                }
              </div>
            </article>
          } @empty {
            <div class="ma-box">
              <p class="ma-body">Nessun Buono Regalo richiesto finora.</p>
            </div>
          }
        </div>
      }
    </section>
  `,
  styles: [
    `
      .ma-apg__head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        flex-wrap: wrap;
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
          grid-template-columns: 1fr 1fr;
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

      .ma-row2 {
        display: grid;
        gap: 0.65rem;
        @media (min-width: 640px) {
          grid-template-columns: 1fr 1fr;
        }
      }

      .ma-field {
        display: flex;
        flex-direction: column;
        gap: 0.28rem;
      }

      .ma-input,
      .ma-input-sm {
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

      .ma-checks {
        display: flex;
        flex-wrap: wrap;
        gap: 0.9rem;
      }

      .ma-check {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        cursor: pointer;
      }

      .ma-row-card {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 0.75rem;
        flex-wrap: wrap;
        padding: 0.88rem;
        border: 1px solid #eaeae4;
        border-radius: 10px;
        background: #fafaf7;
      }

      .ma-muted {
        color: var(--ma-muted);
      }

      .ma-col-stack {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }

      .ma-preview-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 0.75rem;
        flex-wrap: wrap;
        margin-bottom: 0.9rem;
      }

      .ma-promo-preview {
        background: var(--ma-stone);
        border: 1px solid #d5d2c0;
        border-radius: 10px;
        padding: 1.1rem;
        display: grid;
        gap: 1rem;
        align-items: center;

        @media (min-width: 640px) {
          grid-template-columns: 0.9fr 1.1fr;
        }
      }

      .ma-promo-preview__poster {
        aspect-ratio: 4 / 3;
        border: 1px solid var(--ma-black);
        background: #f6f6f4;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 72%;
        }
      }

      .ma-promo-preview__copy {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 0;
      }

      .ma-promo-preview__pills {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }

      .ma-promo-preview__badge {
        display: inline-block;
        padding: 0.2rem 0.55rem;
        background: #000000;
        color: #ffffff;
        font-family: var(--ma-font-mono);
        font-size: 0.68rem;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }

      .ma-promo-preview__cd {
        display: inline-block;
        padding: 0.2rem 0.55rem;
        background: #ffffff;
        border: 1px solid #000000;
        color: #000000;
        font-family: var(--ma-font-mono);
        font-size: 0.68rem;
        text-transform: uppercase;
      }

      .ma-promo-preview__title {
        margin: 0.15rem 0 0;
        font-size: 1.18rem;
        font-weight: 500;
        line-height: 1.18;
        color: #000000;
      }

      .ma-promo-preview__sub {
        margin: 0;
        font-size: 0.86rem;
        line-height: 1.45;
        color: #262626;
      }

      .ma-promo-preview__btns {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        margin-top: 0.3rem;
      }

      .ma-promo-preview__cta {
        display: inline-block;
        padding: 0.48rem 0.85rem;
        background: #000000;
        color: #ffffff;
        font-family: var(--ma-font-mono);
        font-size: 0.72rem;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }

      .ma-promo-preview__cta-out {
        display: inline-block;
        padding: 0.48rem 0.85rem;
        border: 1px solid #000000;
        color: #000000;
        font-family: var(--ma-font-mono);
        font-size: 0.72rem;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
    `,
  ],
})
export class AdminPromosGiftsPage {
  readonly promosService = inject(PromosService);
  readonly giftCardsService = inject(GiftCardsService);
  readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  readonly activeTab = signal<PromosTab>('promos');
  readonly feedbackMsg = signal<string | null>(null);
  readonly uploadingPoster = signal<boolean>(false);
  readonly showTplEditor = signal<boolean>(false);
  readonly placeholderHelp =
    'Segnaposti: {{recipientName}}, {{senderName}}, {{experienceTitle}}, {{amountEur}}, {{code}}, {{dedication}}';

  // Promo form
  pFormId = '';
  pBadgeIt = 'PROMO STAGIONALE';
  pBadgeEn = 'SEASONAL OFFER';
  pTitleIt = '';
  pTitleEn = '';
  pSubIt = '';
  pCtaIt = 'Scopri di più';
  pCtaRoute = '/corsi';
  pStartDate = new Date().toISOString().slice(0, 10);
  pEndDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  pImageUrl = 'assets/images/barattolo-rosso-metallizzato.jpg';
  pShowCountdown = true;
  pQuickForm = true;
  pIsFallback = false;
  pActive = true;

  // Gift template & inline draft edits
  tplIt = DEFAULT_GIFT_CARD_TEMPLATE.templateIt;
  tplEn = DEFAULT_GIFT_CARD_TEMPLATE.templateEn;
  private readonly draftMap = new Map<string, string>();

  constructor() {
    void this.promosService.loadInquiries();
    void this.giftCardsService.loadGiftCards();

    effect(() => {
      const cfg = this.giftCardsService.templateConfig();
      this.tplIt = cfg.templateIt;
      this.tplEn = cfg.templateEn;
    });

    effect(() => {
      this.seo.updatePage({
        title: 'Promo & Buoni Regalo',
        description: 'MEA ASTRA Backoffice Promos & Gift Cards',
        path: '/admin/promo-regali',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }

  async seedFallback(): Promise<void> {
    await this.promosService.seedDefaultFallbackPromo();
    this.feedbackMsg.set('Promo Fallback Default creata/ripristinata su Firestore.');
  }

  async onPosterSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingPoster.set(true);
    try {
      this.pImageUrl = await this.promosService.uploadPromoPoster(file, this.pTitleIt || 'banner');
      this.feedbackMsg.set('Locandina WebP caricata su Firebase Storage.');
    } finally {
      this.uploadingPoster.set(false);
    }
  }

  editPromo(pr: PromoDoc): void {
    this.pFormId = pr.id;
    this.pBadgeIt = pr.badge.it;
    this.pBadgeEn = pr.badge.en;
    this.pTitleIt = pr.title.it;
    this.pTitleEn = pr.title.en;
    this.pSubIt = pr.subtitle.it;
    this.pCtaIt = pr.ctaLabel.it;
    this.pCtaRoute = pr.ctaRoute;
    this.pStartDate = pr.startDateIso;
    this.pEndDate = pr.endDateIso;
    this.pImageUrl = pr.imageUrl;
    this.pShowCountdown = pr.showCountdown;
    this.pQuickForm = pr.enableQuickForm;
    this.pIsFallback = pr.isFallback;
    this.pActive = pr.active;
  }

  previewRemainingDays(): number {
    const end = new Date(`${this.pEndDate}T23:59:59`).getTime();
    if (Number.isNaN(end)) return 0;
    const diff = Math.ceil((end - Date.now()) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff : 0;
  }

  resetPromoForm(): void {
    this.pFormId = '';
    this.pTitleIt = '';
    this.pTitleEn = '';
    this.pSubIt = '';
    this.pImageUrl = 'assets/images/barattolo-rosso-metallizzato.jpg';
    this.pIsFallback = false;
  }

  async savePromo(): Promise<void> {
    if (this.pTitleIt.trim().length < 2) return;
    await this.promosService.savePromo({
      id: this.pFormId || undefined,
      badge: { it: this.pBadgeIt || 'PROMO', en: this.pBadgeEn || this.pBadgeIt || 'PROMO' },
      title: { it: this.pTitleIt.trim(), en: this.pTitleEn.trim() || this.pTitleIt.trim() },
      subtitle: { it: this.pSubIt.trim(), en: this.pSubIt.trim() },
      ctaLabel: { it: this.pCtaIt.trim() || 'Scopri', en: this.pCtaIt.trim() || 'Explore' },
      ctaRoute: this.pCtaRoute,
      imageUrl: this.pImageUrl,
      startDateIso: this.pStartDate,
      endDateIso: this.pEndDate,
      showCountdown: this.pShowCountdown,
      enableQuickForm: this.pQuickForm,
      isFallback: this.pIsFallback,
      active: this.pActive,
      priority: this.pIsFallback ? 99 : 1,
    });
    this.resetPromoForm();
    this.feedbackMsg.set('Promo salvata su Firestore e attiva in Homepage.');
  }

  async saveTemplate(): Promise<void> {
    await this.giftCardsService.saveTemplateConfig({
      templateIt: this.tplIt,
      templateEn: this.tplEn,
    });
    this.feedbackMsg.set('Template biglietto di default salvato!');
  }

  getDraft(card: GiftCardDoc): string {
    return this.draftMap.get(card.id) ?? card.ticketDraftText;
  }

  setDraft(cardId: string, val: string): void {
    this.draftMap.set(cardId, val);
  }

  regenerateDraft(card: GiftCardDoc): void {
    const regenerated = this.giftCardsService.renderTicketDraft({
      code: card.code,
      experienceTitle: card.experienceTitle,
      amountEur: card.amountEur,
      senderName: card.buyerName,
      recipientName: card.recipientName,
      dedication: card.dedication,
      lang: card.lang,
    });
    this.draftMap.set(card.id, regenerated);
  }

  async saveGiftDraft(card: GiftCardDoc): Promise<void> {
    const text = this.getDraft(card);
    await this.giftCardsService.updateGiftCard(card.id, { ticketDraftText: text });
    this.feedbackMsg.set(`Bozza biglietto ${card.code} salvata.`);
  }

  async sendGiftEmail(card: GiftCardDoc): Promise<void> {
    const updatedCard: GiftCardDoc = { ...card, ticketDraftText: this.getDraft(card) };
    const res = await this.giftCardsService.sendGiftCardEmail(updatedCard);
    this.feedbackMsg.set(
      res.emailSent
        ? `Biglietto ${card.code} inviato via email a ${res.targetEmail}.`
        : `Bozza salvata; email Resend pronta (imposta RESEND_API_KEY) — intanto puoi inviarla via WhatsApp con 1 tap.`,
    );
  }

  async updateGiftField(
    card: GiftCardDoc,
    field: 'status' | 'paymentStatus',
    val: string,
  ): Promise<void> {
    await this.giftCardsService.updateGiftCard(card.id, {
      [field]: val as GiftCardStatus & GiftPaymentStatus,
    });
  }
}

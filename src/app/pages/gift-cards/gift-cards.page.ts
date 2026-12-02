import { CommonModule } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';
import { GiftCardsService } from '../../core/services/gift-cards.service';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';
import { PaymentInfoBoxComponent } from '../../shared/components/payment-info-box.component';

interface GiftPreset {
  readonly id: string;
  readonly titleIt: string;
  readonly titleEn: string;
  readonly amountEur: number;
}

const GIFT_PRESETS: readonly GiftPreset[] = [
  {
    id: 'couple',
    titleIt: 'Lezione di coppia con aperitivo (3h)',
    titleEn: 'Couple Pottery Session with Aperitivo (3h)',
    amountEur: 90,
  },
  {
    id: 'single',
    titleIt: 'Lezione singola di ceramica (2h)',
    titleEn: 'Single Pottery Session (2h)',
    amountEur: 45,
  },
  {
    id: 'pack4',
    titleIt: 'Pacchetto 4 lezioni (4 × 2h)',
    titleEn: '4-Session Pottery Pack (4 × 2h)',
    amountEur: 120,
  },
  {
    id: 'shop50',
    titleIt: 'Buono Shop Ceramiche Artigianali',
    titleEn: 'Handcrafted Ceramics Shop Voucher',
    amountEur: 50,
  },
];

@Component({
  selector: 'app-gift-cards-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    UpdateBannerComponent,
    SiteHeaderComponent,
    SiteFooterComponent,
    RevealOnScrollDirective,
    PaymentInfoBoxComponent,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <app-site-header />

      <main class="ma-section">
        <div class="ma-container">
          <div appReveal>
            <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.giftCards.eyebrow) }}</p>
            <h1 class="ma-h1">{{ i18n.pick(i18n.strings.giftCards.title) }}</h1>
            <p class="ma-lead">{{ i18n.pick(i18n.strings.giftCards.subtitle) }}</p>
          </div>

          @if (confirmed(); as conf) {
            <article class="ma-gift-confirmed" appReveal>
              <span class="ma-pill ma-pill--stone">{{ conf.code }}</span>
              <h2 class="ma-h2">{{ i18n.pick(i18n.strings.giftCards.confirmedTitle) }}</h2>
              <p class="ma-body">{{ i18n.pick(i18n.strings.giftCards.confirmedBody) }}</p>
              <pre class="ma-ticket-preview">{{ conf.ticketDraftText }}</pre>
              <app-payment-info-box [referenceCode]="conf.code" paymentMethod="all" />
              <a
                [href]="conf.whatsappUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="ma-btn"
              >
                {{ i18n.pick(i18n.strings.cart.confirmWhatsapp) }}
              </a>
            </article>
          } @else {
            <div class="ma-gift-grid">
              <div appReveal [revealDelay]="80">
                <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.giftCards.chooseExp) }}</p>
                <div class="ma-preset-list">
                  @for (p of presets; track p.id) {
                    <button
                      type="button"
                      class="ma-preset-btn"
                      [class.is-selected]="selectedPresetId === p.id"
                      (click)="pickPreset(p)"
                    >
                      <span>{{ i18n.lang() === 'en' ? p.titleEn : p.titleIt }}</span>
                      <strong class="ma-mono">{{ p.amountEur }} €</strong>
                    </button>
                  }
                </div>

                @if (selectedPresetId === 'shop50') {
                  <label class="ma-field" style="margin-top: 0.9rem;">
                    <span class="ma-mono">Importo personalizzato (€)</span>
                    <input type="number" min="20" [(ngModel)]="amountEur" name="gAmount" class="ma-input" />
                  </label>
                }

                <div class="ma-preview-box">
                  <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.giftCards.previewLabel) }}</p>
                  <pre class="ma-ticket-preview">{{ livePreview() }}</pre>
                </div>
              </div>

              <div class="ma-gift-form" appReveal [revealDelay]="160">
                <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.giftCards.yourDetails) }}</p>
                <input
                  type="text"
                  [(ngModel)]="buyerName"
                  name="gBuyerName"
                  [placeholder]="i18n.pick(i18n.strings.cart.fullName)"
                  class="ma-input"
                  required
                />
                <input
                  type="email"
                  [(ngModel)]="buyerEmail"
                  name="gBuyerEmail"
                  [placeholder]="i18n.pick(i18n.strings.cart.email)"
                  class="ma-input"
                  required
                />
                <input
                  type="tel"
                  [(ngModel)]="buyerPhone"
                  name="gBuyerPhone"
                  [placeholder]="i18n.pick(i18n.strings.cart.phone)"
                  class="ma-input"
                  required
                />
                <input
                  type="text"
                  [(ngModel)]="recipientName"
                  name="gRecName"
                  [placeholder]="i18n.pick(i18n.strings.giftCards.recipientName)"
                  class="ma-input"
                  required
                />
                <input
                  type="email"
                  [(ngModel)]="recipientEmail"
                  name="gRecEmail"
                  [placeholder]="i18n.pick(i18n.strings.giftCards.recipientEmail)"
                  class="ma-input"
                />
                <input
                  type="tel"
                  [(ngModel)]="recipientPhone"
                  name="gRecPhone"
                  [placeholder]="i18n.pick(i18n.strings.giftCards.recipientPhone)"
                  class="ma-input"
                />
                <textarea
                  [(ngModel)]="dedication"
                  name="gDed"
                  rows="3"
                  [placeholder]="i18n.pick(i18n.strings.giftCards.dedication)"
                  class="ma-input"
                ></textarea>

                @if (errorMsg()) {
                  <p class="ma-err" role="alert">
                    {{ i18n.pick(i18n.strings.cart.errValidation) }}
                  </p>
                }

                <button
                  type="button"
                  class="ma-btn"
                  [disabled]="submitting()"
                  (click)="submit()"
                >
                  {{ i18n.pick(i18n.strings.giftCards.submit) }} ({{ amountEur }} €)
                </button>
              </div>
            </div>
          }
        </div>
      </main>

      <app-site-footer />
    </ion-content>
  `,
  styles: [
    `
      .ma-gift-grid {
        margin-top: 2rem;
        display: grid;
        gap: 2rem;

        @media (min-width: 900px) {
          grid-template-columns: 1fr 1fr;
          align-items: start;
        }
      }

      .ma-preset-list,
      .ma-gift-form {
        display: flex;
        flex-direction: column;
        gap: 0.7rem;
      }

      .ma-preset-btn {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        padding: 1rem 1.15rem;
        border: 1px solid var(--ma-black);
        background: var(--ma-gallery);
        color: var(--ma-black);
        text-align: left;
        cursor: pointer;

        &.is-selected {
          background: var(--ma-black);
          color: var(--ma-white);
        }
      }

      .ma-preview-box {
        margin-top: 1.5rem;
      }

      .ma-ticket-preview {
        white-space: pre-wrap;
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
        line-height: 1.55;
        background: var(--ma-gallery);
        border: 1px solid var(--ma-black);
        padding: 1.25rem;
        margin: 0;
      }

      .ma-field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .ma-input {
        width: 100%;
        padding: 0.75rem 0.85rem;
        border: 1px solid var(--ma-black);
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
      }

      .ma-err {
        padding: 0.7rem 0.9rem;
        background: var(--ma-danger-bg);
        color: var(--ma-danger);
        border: 1px solid var(--ma-danger);
      }

      .ma-gift-confirmed {
        margin-top: 2rem;
        padding: 1.5rem;
        border: 2px solid var(--ma-black);
        background: var(--ma-white);
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }
    `,
  ],
})
export class GiftCardsPage {
  readonly i18n = inject(I18nService);
  private readonly giftCards = inject(GiftCardsService);
  private readonly seo = inject(SeoService);

  readonly presets = GIFT_PRESETS;
  selectedPresetId = 'couple';
  experienceTitle = GIFT_PRESETS[0]?.titleIt ?? 'Lezione di coppia con aperitivo';
  amountEur = 90;

  buyerName = '';
  buyerEmail = '';
  buyerPhone = '';
  recipientName = '';
  recipientEmail = '';
  recipientPhone = '';
  dedication = '';

  readonly submitting = signal<boolean>(false);
  readonly errorMsg = signal<boolean>(false);
  readonly confirmed = signal<{
    code: string;
    ticketDraftText: string;
    whatsappUrl: string;
  } | null>(null);

  constructor() {
    void this.giftCards.loadTemplateConfig();
    effect(() => {
      const lang = this.i18n.lang();
      this.seo.updatePage({
        title: lang === 'en' ? 'Gift Cards' : 'Buoni Regalo',
        description:
          lang === 'en'
            ? 'Gift a pottery workshop or handmade ceramic voucher at MEA ASTRA Studio in Rome.'
            : 'Regala un corso di ceramica o un buono acquisto MEA ASTRA a Roma.',
        path: '/buoni-regalo',
        lang,
      });
    });
  }

  pickPreset(p: GiftPreset): void {
    this.selectedPresetId = p.id;
    this.experienceTitle = this.i18n.lang() === 'en' ? p.titleEn : p.titleIt;
    this.amountEur = p.amountEur;
  }

  livePreview(): string {
    return this.giftCards.renderTicketDraft({
      code: 'MAG-2026-XXXX',
      experienceTitle: this.experienceTitle,
      amountEur: this.amountEur,
      senderName: this.buyerName || 'Nome Mittente',
      recipientName: this.recipientName || 'Nome Destinatario',
      dedication: this.dedication,
      lang: this.i18n.lang(),
    });
  }

  async submit(): Promise<void> {
    if (this.submitting()) return;
    this.errorMsg.set(false);
    this.submitting.set(true);
    try {
      const res = await this.giftCards.createGiftCardRequest({
        experienceTitle: this.experienceTitle,
        amountEur: this.amountEur,
        buyerName: this.buyerName,
        buyerEmail: this.buyerEmail,
        buyerPhone: this.buyerPhone,
        recipientName: this.recipientName,
        recipientEmail: this.recipientEmail,
        recipientPhone: this.recipientPhone,
        dedication: this.dedication,
        lang: this.i18n.lang(),
      });
      if (res.ok && res.code && res.ticketDraftText && res.whatsappUrl) {
        this.confirmed.set({
          code: res.code,
          ticketDraftText: res.ticketDraftText,
          whatsappUrl: res.whatsappUrl,
        });
      } else {
        this.errorMsg.set(true);
      }
    } finally {
      this.submitting.set(false);
    }
  }
}

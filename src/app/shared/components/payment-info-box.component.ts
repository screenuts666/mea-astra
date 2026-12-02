import { CommonModule } from '@angular/common';
import { Component, Input, computed, inject, signal } from '@angular/core';
import { CatalogService } from '../../core/services/catalog.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-payment-info-box',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (shouldDisplay()) {
      <div class="ma-pay-box" aria-label="Coordinate di pagamento">
        <p class="ma-eyebrow">
          {{ i18n.lang() === 'en' ? 'PAYMENT DETAILS' : 'COORDINATE PER IL PAGAMENTO' }}
        </p>

        @if (showBank()) {
          <div class="ma-pay-box__block">
            @if (cfg().bankHolder) {
              <p class="ma-pay-box__line">
                <span class="ma-mono ma-pay-box__lbl">
                  {{ i18n.lang() === 'en' ? 'Beneficiary' : 'Intestatario' }}:
                </span>
                <strong>{{ cfg().bankHolder }}</strong>
              </p>
            }
            <div class="ma-pay-box__iban-row">
              <code class="ma-pay-box__iban">{{ cfg().bankIban }}</code>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="copyIban()">
                @if (copied()) {
                  {{ i18n.lang() === 'en' ? 'Copied!' : 'Copiato!' }}
                } @else {
                  {{ i18n.lang() === 'en' ? 'Copy IBAN' : 'Copia IBAN' }}
                }
              </button>
            </div>
          </div>
        }

        @if (showSatispay()) {
          <div class="ma-pay-box__block">
            <a
              [href]="cfg().satispayUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="ma-btn ma-btn--outline ma-btn--sm"
            >
              {{ i18n.lang() === 'en' ? 'Pay with Satispay' : 'Paga con Satispay' }} &rarr;
            </a>
          </div>
        }

        @if (cfg().paymentInstructionsNote || referenceCode) {
          <p class="ma-pay-box__note">
            {{ cfg().paymentInstructionsNote }}
            @if (referenceCode) {
              <strong> ({{ referenceCode }})</strong>
            }
          </p>
        }
      </div>
    }
  `,
  styles: [
    `
      .ma-pay-box {
        width: 100%;
        padding: 1rem 1.1rem;
        background: var(--ma-gallery);
        border: 1px solid var(--ma-border-strong);
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }

      .ma-pay-box__block {
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
      }

      .ma-pay-box__line {
        margin: 0;
        font-size: 0.92rem;
      }

      .ma-pay-box__lbl {
        color: var(--ma-muted);
      }

      .ma-pay-box__iban-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }

      .ma-pay-box__iban {
        font-family: var(--ma-font-mono);
        font-size: 0.88rem;
        padding: 0.45rem 0.65rem;
        background: var(--ma-white);
        border: 1px solid var(--ma-border);
        word-break: break-all;
      }

      .ma-pay-box__note {
        margin: 0;
        font-size: 0.86rem;
        color: var(--ma-muted);
      }
    `,
  ],
})
export class PaymentInfoBoxComponent {
  private readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);

  @Input() referenceCode = '';
  @Input() paymentMethod: 'in_studio' | 'bank_transfer' | 'satispay' | 'all' = 'all';

  readonly cfg = this.catalog.shippingConfig;
  readonly copied = signal<boolean>(false);

  readonly showBank = computed(
    () =>
      Boolean(this.cfg().bankIban.trim()) &&
      (this.paymentMethod === 'bank_transfer' || this.paymentMethod === 'all'),
  );

  readonly showSatispay = computed(
    () =>
      Boolean(this.cfg().satispayUrl.trim()) &&
      (this.paymentMethod === 'satispay' || this.paymentMethod === 'all'),
  );

  readonly shouldDisplay = computed(() => this.showBank() || this.showSatispay());

  async copyIban(): Promise<void> {
    const iban = this.cfg().bankIban.trim();
    if (!iban || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(iban);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2200);
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  }
}

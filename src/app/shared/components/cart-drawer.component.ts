import { CommonModule } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DeliveryMethod, PaymentMethod } from '../../core/models/catalog.models';
import { CartService } from '../../core/services/cart.service';
import { CatalogService } from '../../core/services/catalog.service';
import { I18nService } from '../../core/services/i18n.service';
import { PaymentInfoBoxComponent } from './payment-info-box.component';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, PaymentInfoBoxComponent],
  template: `
    @if (cart.drawerOpen()) {
      <div class="ma-cart-backdrop" (click)="close()">
        <aside
          class="ma-cart-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Carrello MEA ASTRA"
          (click)="$event.stopPropagation()"
        >
          <header class="ma-cart-head">
            <div>
              <p class="ma-eyebrow">MEA ASTRA · SHOP</p>
              <h2 class="ma-h3">{{ i18n.pick(i18n.strings.cart.title) }}</h2>
            </div>
            <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="close()">
              {{ i18n.pick(i18n.strings.cart.close) }}
            </button>
          </header>

          @if (confirmedOrder(); as confirmed) {
            <div class="ma-cart-confirmed">
              <span class="ma-pill ma-pill--stone">OK · {{ confirmed.orderNumber }}</span>
              <h3 class="ma-h2">{{ i18n.pick(i18n.strings.cart.confirmedTitle) }}</h3>
              <p class="ma-body">{{ i18n.pick(i18n.strings.cart.confirmedBody) }}</p>

              <div class="ma-cart-confirmed__ref">
                <span class="ma-mono">{{ i18n.pick(i18n.strings.cart.orderRef) }}</span>
                <strong class="ma-mono">{{ confirmed.orderNumber }} · {{ confirmed.totalEur }} €</strong>
              </div>

              <app-payment-info-box
                [referenceCode]="confirmed.orderNumber"
                [paymentMethod]="confirmed.paymentMethod"
              />

              <a
                [href]="confirmed.whatsappUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="ma-btn"
              >
                {{ i18n.pick(i18n.strings.cart.confirmWhatsapp) }}
              </a>
              <button type="button" class="ma-btn ma-btn--outline" (click)="close()">
                {{ i18n.pick(i18n.strings.cart.close) }}
              </button>
            </div>
          } @else if (cart.items().length === 0) {
            <div class="ma-cart-empty">
              <p class="ma-body">{{ i18n.pick(i18n.strings.cart.empty) }}</p>
              <button type="button" class="ma-btn" (click)="goToArchive()">
                {{ i18n.pick(i18n.strings.cart.exploreBtn) }}
              </button>
            </div>
          } @else {
            <div class="ma-cart-body">
              <ul class="ma-cart-items">
                @for (item of cart.items(); track item.productId) {
                  <li class="ma-cart-item">
                    <img [src]="item.imageUrl" [alt]="item.name" class="ma-cart-item__img" />
                    <div class="ma-cart-item__info">
                      <strong>{{ item.name }}</strong>
                      <span class="ma-mono ma-muted">
                        {{ item.priceEur }} €
                        @if (item.isUniquePiece) {
                          · {{ i18n.pick(i18n.strings.cart.uniqueLabel) }}
                        }
                      </span>
                      <div class="ma-cart-item__controls">
                        @if (!item.isUniquePiece) {
                          <button
                            type="button"
                            class="ma-qty-btn"
                            (click)="cart.updateQuantity(item.productId, -1)"
                          >
                            −
                          </button>
                          <span class="ma-mono">{{ item.quantity }}</span>
                          <button
                            type="button"
                            class="ma-qty-btn"
                            [disabled]="item.quantity >= item.maxStock"
                            (click)="cart.updateQuantity(item.productId, 1)"
                          >
                            +
                          </button>
                        }
                        <button
                          type="button"
                          class="ma-remove-link ma-mono"
                          (click)="cart.removeItem(item.productId)"
                        >
                          Rimuovi
                        </button>
                      </div>
                    </div>
                  </li>
                }
              </ul>

              <div class="ma-cart-section">
                <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.cart.deliveryTitle) }}</p>
                <div class="ma-radio-stack">
                  @if (catalog.shippingConfig().pickupRomaEnabled) {
                    <label class="ma-radio-box">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value="pickup_roma"
                        [(ngModel)]="deliveryMethod"
                      />
                      <span>{{ i18n.pick(i18n.strings.cart.pickupRoma) }}</span>
                    </label>
                  }
                  <label class="ma-radio-box">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="shipping_it"
                      [(ngModel)]="deliveryMethod"
                    />
                    <span>
                      {{ i18n.pick(i18n.strings.cart.shippingIt) }}
                      ({{ cart.calculateShipping('shipping_it') === 0 ? i18n.pick(i18n.strings.cart.free) : catalog.shippingConfig().shippingItalyEur + ' €' }})
                    </span>
                  </label>
                  <label class="ma-radio-box">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="shipping_eu"
                      [(ngModel)]="deliveryMethod"
                    />
                    <span>
                      {{ i18n.pick(i18n.strings.cart.shippingEu) }}
                      ({{ catalog.shippingConfig().shippingEuEur }} €)
                    </span>
                  </label>
                </div>
              </div>

              <div class="ma-cart-section">
                <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.cart.paymentTitle) }}</p>
                <div class="ma-radio-stack">
                  @if (deliveryMethod === 'pickup_roma') {
                    <label class="ma-radio-box">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="in_studio"
                        [(ngModel)]="paymentMethod"
                      />
                      <span>{{ i18n.pick(i18n.strings.cart.payStudio) }}</span>
                    </label>
                  }
                  <label class="ma-radio-box">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank_transfer"
                      [(ngModel)]="paymentMethod"
                    />
                    <span>{{ i18n.pick(i18n.strings.cart.payBank) }}</span>
                  </label>
                  <label class="ma-radio-box">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="satispay"
                      [(ngModel)]="paymentMethod"
                    />
                    <span>{{ i18n.pick(i18n.strings.cart.paySatispay) }}</span>
                  </label>
                </div>
              </div>

              <div class="ma-cart-section">
                <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.cart.customerTitle) }}</p>
                <div class="ma-form-stack">
                  <input
                    type="text"
                    name="fullName"
                    [(ngModel)]="fullName"
                    [placeholder]="i18n.pick(i18n.strings.cart.fullName)"
                    class="ma-input"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    [(ngModel)]="email"
                    [placeholder]="i18n.pick(i18n.strings.cart.email)"
                    class="ma-input"
                    required
                  />
                  <input
                    type="tel"
                    name="phone"
                    [(ngModel)]="phone"
                    [placeholder]="i18n.pick(i18n.strings.cart.phone)"
                    class="ma-input"
                    required
                  />

                  @if (deliveryMethod !== 'pickup_roma') {
                    <input
                      type="text"
                      name="address"
                      [(ngModel)]="address"
                      [placeholder]="i18n.pick(i18n.strings.cart.address)"
                      class="ma-input"
                      required
                    />
                    <div class="ma-form-row2">
                      <input
                        type="text"
                        name="city"
                        [(ngModel)]="city"
                        [placeholder]="i18n.pick(i18n.strings.cart.city)"
                        class="ma-input"
                        required
                      />
                      <input
                        type="text"
                        name="postalCode"
                        [(ngModel)]="postalCode"
                        [placeholder]="i18n.pick(i18n.strings.cart.postalCode)"
                        class="ma-input"
                      />
                    </div>
                  }

                  <textarea
                    name="notes"
                    [(ngModel)]="notes"
                    [placeholder]="i18n.pick(i18n.strings.cart.notes)"
                    rows="2"
                    class="ma-input"
                  ></textarea>

                  <label class="ma-optin-check">
                    <input type="checkbox" [(ngModel)]="newsletterOptIn" name="newsletterOptIn" />
                    <span>{{ i18n.pick(i18n.strings.cart.newsletterOptIn) }}</span>
                  </label>
                </div>
              </div>

              @if (errorCode(); as code) {
                <p class="ma-cart-error" role="alert">
                  @if (code === 'validation') {
                    {{ i18n.pick(i18n.strings.cart.errValidation) }}
                  } @else if (code === 'out_of_stock') {
                    {{ i18n.pick(i18n.strings.cart.errOutOfStock) }}
                  } @else {
                    {{ i18n.pick(i18n.strings.cart.errFailed) }}
                  }
                </p>
              }
            </div>

            <footer class="ma-cart-foot">
              <div class="ma-cart-totals">
                <div>
                  <span class="ma-mono">{{ i18n.pick(i18n.strings.cart.subtotal) }}</span>
                  <span class="ma-mono">{{ cart.subtotalEur() }} €</span>
                </div>
                <div>
                  <span class="ma-mono">{{ i18n.pick(i18n.strings.cart.shipping) }}</span>
                  <span class="ma-mono">
                    @if (cart.calculateShipping(deliveryMethod) === 0) {
                      {{ i18n.pick(i18n.strings.cart.free) }}
                    } @else {
                      {{ cart.calculateShipping(deliveryMethod) }} €
                    }
                  </span>
                </div>
                <div class="ma-cart-totals__grand">
                  <strong>{{ i18n.pick(i18n.strings.cart.total) }}</strong>
                  <strong>{{ cart.subtotalEur() + cart.calculateShipping(deliveryMethod) }} €</strong>
                </div>
              </div>

              <button
                type="button"
                class="ma-btn ma-cart-submit"
                [disabled]="cart.submitting()"
                (click)="submit()"
              >
                @if (cart.submitting()) {
                  {{ i18n.pick(i18n.strings.cart.submitting) }}
                } @else {
                  {{ i18n.pick(i18n.strings.cart.submit) }}
                }
              </button>
            </footer>
          }
        </aside>
      </div>
    }
  `,
  styles: [
    `
      .ma-cart-backdrop {
        position: fixed;
        inset: 0;
        z-index: 120;
        background: rgba(0, 0, 0, 0.55);
        display: flex;
        justify-content: flex-end;
      }

      .ma-cart-drawer {
        width: 100%;
        max-width: 470px;
        height: 100%;
        background: var(--ma-white);
        border-left: 1px solid var(--ma-black);
        display: flex;
        flex-direction: column;
      }

      .ma-cart-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.1rem 1.25rem;
        border-bottom: 1px solid var(--ma-border-strong);

        .ma-eyebrow {
          margin-bottom: 0.25rem;
        }
        .ma-h3 {
          margin: 0;
        }
      }

      .ma-cart-empty,
      .ma-cart-confirmed {
        padding: 2rem 1.25rem;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .ma-cart-confirmed__ref {
        width: 100%;
        padding: 0.85rem 1rem;
        background: var(--ma-gallery);
        border: 1px solid var(--ma-black);
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
      }

      .ma-cart-body {
        flex: 1;
        overflow-y: auto;
        padding: 1.25rem;
      }

      .ma-cart-items {
        list-style: none;
        padding: 0;
        margin: 0 0 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }

      .ma-cart-item {
        display: grid;
        grid-template-columns: 72px 1fr;
        gap: 0.85rem;
        padding-bottom: 0.85rem;
        border-bottom: 1px solid var(--ma-border);
      }

      .ma-cart-item__img {
        width: 72px;
        height: 84px;
        object-fit: cover;
        background: var(--ma-gallery);
      }

      .ma-cart-item__info {
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
      }

      .ma-muted {
        color: var(--ma-muted);
      }

      .ma-cart-item__controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.25rem;
      }

      .ma-qty-btn {
        width: 26px;
        height: 26px;
        border: 1px solid var(--ma-black);
        background: var(--ma-white);
        cursor: pointer;
      }

      .ma-remove-link {
        background: none;
        border: none;
        padding: 0;
        color: var(--ma-muted);
        text-decoration: underline;
        cursor: pointer;
        font-size: 0.68rem;
      }

      .ma-cart-section {
        margin-bottom: 1.25rem;
      }

      .ma-radio-stack,
      .ma-form-stack {
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
      }

      .ma-radio-box {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.65rem 0.8rem;
        border: 1px solid var(--ma-border);
        background: var(--ma-gallery);
        cursor: pointer;
        font-size: 0.92rem;
      }

      .ma-input {
        width: 100%;
        padding: 0.72rem 0.85rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
      }

      .ma-form-row2 {
        display: grid;
        grid-template-columns: 1fr 0.6fr;
        gap: 0.55rem;
      }

      .ma-optin-check {
        display: flex;
        align-items: flex-start;
        gap: 0.55rem;
        font-size: 0.84rem;
        color: #262626;
        margin-top: 0.25rem;
        cursor: pointer;

        input {
          margin-top: 0.2rem;
        }
      }

      .ma-cart-error {
        padding: 0.75rem 0.9rem;
        background: var(--ma-danger-bg);
        color: var(--ma-danger);
        border: 1px solid var(--ma-danger);
        font-size: 0.88rem;
      }

      .ma-cart-foot {
        padding: 1rem 1.25rem 1.25rem;
        border-top: 1px solid var(--ma-border-strong);
        background: var(--ma-gallery);
      }

      .ma-cart-totals {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        margin-bottom: 0.85rem;

        > div {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
      }

      .ma-cart-totals__grand {
        padding-top: 0.45rem;
        border-top: 1px solid var(--ma-border);
        font-size: 1.05rem;
      }

      .ma-cart-submit {
        width: 100%;
      }
    `,
  ],
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);

  deliveryMethod: DeliveryMethod = 'pickup_roma';
  paymentMethod: PaymentMethod = 'in_studio';
  fullName = '';
  email = '';
  phone = '';
  address = '';
  city = '';
  postalCode = '';
  notes = '';
  newsletterOptIn = true;

  readonly errorCode = signal<'out_of_stock' | 'validation' | 'failed' | null>(null);
  readonly confirmedOrder = signal<{
    orderNumber: string;
    totalEur: number;
    paymentMethod: PaymentMethod;
    whatsappUrl: string;
  } | null>(null);

  constructor() {
    effect(() => {
      this.newsletterOptIn = this.catalog.shippingConfig().newsletterOptInDefault;
    });
  }

  close(): void {
    this.confirmedOrder.set(null);
    this.errorCode.set(null);
    this.cart.closeDrawer();
  }

  async goToArchive(): Promise<void> {
    this.close();
    await this.router.navigate(['/archivio']);
  }

  async submit(): Promise<void> {
    this.errorCode.set(null);
    if (this.deliveryMethod !== 'pickup_roma' && this.paymentMethod === 'in_studio') {
      this.paymentMethod = 'bank_transfer';
    }

    const res = await this.cart.submitOrderRequest({
      deliveryMethod: this.deliveryMethod,
      paymentMethod: this.paymentMethod,
      customer: {
        fullName: this.fullName,
        email: this.email,
        phone: this.phone,
        address: this.address,
        city: this.city,
        postalCode: this.postalCode,
        notes: this.notes,
      },
      newsletterOptIn: this.newsletterOptIn,
      lang: this.i18n.lang(),
    });

    if (res.ok && res.orderNumber && res.whatsappUrl !== undefined) {
      this.confirmedOrder.set({
        orderNumber: res.orderNumber,
        totalEur: res.totalEur ?? 0,
        paymentMethod: this.paymentMethod,
        whatsappUrl: res.whatsappUrl,
      });
      this.notes = '';
    } else {
      this.errorCode.set(res.errorCode ?? 'failed');
    }
  }
}

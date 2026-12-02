import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  DeliveryMethod,
  OrderDoc,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../../../core/models/catalog.models';
import { FirebaseService } from '../../../core/services/firebase.service';
import { I18nService } from '../../../core/services/i18n.service';
import { SeoService } from '../../../core/services/seo.service';

@Component({
  selector: 'app-admin-orders-page',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  template: `
    <section class="ma-orders">
      <div class="ma-orders__head">
        <div>
          <p class="ma-eyebrow">BACKOFFICE · RICHIESTE D’ORDINE</p>
          <h1 class="ma-h2">Ordini Prodotti ({{ filteredOrders().length }})</h1>
        </div>
        <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="loadOrders()">
          Aggiorna lista
        </button>
      </div>

      <div class="ma-orders__filters">
        <select [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)" class="ma-input-sm">
          <option value="all">Tutti gli stati ordine</option>
          <option value="new">Nuovi</option>
          <option value="confirmed">Confermati</option>
          <option value="ready_pickup">Pronti al ritiro</option>
          <option value="shipped">Spediti</option>
          <option value="completed">Completati</option>
          <option value="cancelled">Annullati</option>
        </select>
      </div>

      @if (loading()) {
        <p class="ma-mono">Caricamento ordini...</p>
      } @else if (filteredOrders().length === 0) {
        <div class="ma-empty-box">
          <p class="ma-body">Nessuna richiesta d’ordine trovata per il filtro corrente.</p>
        </div>
      } @else {
        <div class="ma-orders__list">
          @for (o of filteredOrders(); track o.id) {
            <article class="ma-order-card">
              <div class="ma-order-card__top">
                <div>
                  <span class="ma-mono"><strong>{{ o.orderNumber }}</strong> · {{ o.createdAtMs | date: 'dd/MM/yyyy HH:mm' }}</span>
                  <h2 class="ma-h3">{{ o.customer.fullName }}</h2>
                </div>
                <div class="ma-order-card__badges">
                  <span class="ma-pill ma-pill--stone">{{ o.totalEur }} €</span>
                  @if (o.newsletterOptIn) {
                    <span class="ma-pill">NEWSLETTER OK</span>
                  }
                </div>
              </div>

              <div class="ma-order-card__meta ma-mono">
                {{ o.customer.email }} · {{ o.customer.phone }} ·
                {{ deliveryLabel(o.deliveryMethod) }} · {{ paymentMethodLabel(o.paymentMethod) }}
              </div>

              @if (o.deliveryMethod !== 'pickup_roma' && o.customer.address) {
                <p class="ma-body ma-addr">
                  Spedizione: {{ o.customer.address }}, {{ o.customer.postalCode }} {{ o.customer.city }}
                </p>
              }

              @if (o.customer.notes) {
                <p class="ma-body ma-notes">Note: {{ o.customer.notes }}</p>
              }

              <ul class="ma-order-items">
                @for (item of o.items; track item.productId) {
                  <li>
                    <span>{{ item.quantity }} × {{ item.name }}</span>
                    <span class="ma-mono">{{ item.lineTotalEur }} €</span>
                  </li>
                }
              </ul>

              <div class="ma-order-card__controls">
                <label class="ma-ctrl">
                  <span class="ma-mono">Pagamento</span>
                  <select
                    [ngModel]="o.paymentStatus"
                    (ngModelChange)="updateOrderField(o, 'paymentStatus', $event)"
                    class="ma-input-sm"
                  >
                    <option value="pending">In attesa</option>
                    <option value="deposit_paid">Caparra ricevuta</option>
                    <option value="paid">Saldato</option>
                    <option value="refunded">Rimborsato</option>
                  </select>
                </label>

                <label class="ma-ctrl">
                  <span class="ma-mono">Stato ordine</span>
                  <select
                    [ngModel]="o.orderStatus"
                    (ngModelChange)="updateOrderField(o, 'orderStatus', $event)"
                    class="ma-input-sm"
                  >
                    <option value="new">Nuovo</option>
                    <option value="confirmed">Confermato</option>
                    <option value="ready_pickup">Pronto al ritiro</option>
                    <option value="shipped">Spedito</option>
                    <option value="completed">Completato</option>
                    <option value="cancelled">Annullato</option>
                  </select>
                </label>

                <a
                  [href]="buildWhatsappReply(o)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="ma-btn ma-btn--sm"
                >
                  Rispondi WhatsApp
                </a>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [
    `
      .ma-orders__head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 1rem;
      }

      .ma-orders__filters {
        margin-bottom: 1.25rem;
      }

      .ma-input-sm {
        padding: 0.5rem 0.78rem;
        border: 1px solid #d5d5cd;
        border-radius: 8px;
        background: var(--ma-white);
        font-family: var(--ma-font-sans);
        font-size: 0.92rem;
        transition: border-color 150ms ease, box-shadow 150ms ease;

        &:focus {
          outline: none;
          border-color: #1c1c1a;
          box-shadow: 0 0 0 3px rgba(28, 28, 26, 0.08);
        }
      }

      .ma-empty-box {
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        padding: 1.75rem;
      }

      .ma-orders__list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .ma-order-card {
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.025);
        padding: 1.35rem;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }

      .ma-order-card__top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 0.75rem;
        flex-wrap: wrap;

        .ma-h3 {
          margin: 0.25rem 0 0;
        }
      }

      .ma-order-card__badges {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .ma-order-card__meta {
        color: var(--ma-muted);
      }

      .ma-addr,
      .ma-notes {
        margin: 0;
        font-size: 0.92rem;
      }

      .ma-order-items {
        list-style: none;
        padding: 0.65rem 0;
        margin: 0;
        border-top: 1px solid var(--ma-border);
        border-bottom: 1px solid var(--ma-border);
        display: flex;
        flex-direction: column;
        gap: 0.35rem;

        li {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
        }
      }

      .ma-order-card__controls {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 0.85rem;
      }

      .ma-ctrl {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
    `,
  ],
})
export class AdminOrdersPage {
  private readonly firebase = inject(FirebaseService);
  private readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  readonly orders = signal<readonly OrderDoc[]>([]);
  readonly loading = signal<boolean>(false);
  readonly statusFilter = signal<'all' | OrderStatus>('all');

  readonly filteredOrders = computed(() => {
    const f = this.statusFilter();
    const list = this.orders();
    return f === 'all' ? list : list.filter((o) => o.orderStatus === f);
  });

  constructor() {
    void this.loadOrders();
    effect(() => {
      this.seo.updatePage({
        title: 'Gestione Ordini',
        description: 'MEA ASTRA Backoffice Orders',
        path: '/admin/ordini',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }

  async loadOrders(): Promise<void> {
    this.loading.set(true);
    try {
      const snap = await getDocs(
        query(collection(this.firebase.db, 'orders'), orderBy('createdAt', 'desc')),
      );
      const list: OrderDoc[] = snap.docs.map((d) => {
        const raw = d.data();
        const cust = (raw['customer'] as Record<string, unknown> | undefined) ?? {};
        const created = raw['createdAt'] as { toMillis?: () => number } | undefined;
        return {
          id: d.id,
          orderNumber: typeof raw['orderNumber'] === 'string' ? raw['orderNumber'] : d.id,
          items: Array.isArray(raw['items']) ? raw['items'] : [],
          subtotalEur: typeof raw['subtotalEur'] === 'number' ? raw['subtotalEur'] : 0,
          shippingEur: typeof raw['shippingEur'] === 'number' ? raw['shippingEur'] : 0,
          totalEur: typeof raw['totalEur'] === 'number' ? raw['totalEur'] : 0,
          deliveryMethod: (raw['deliveryMethod'] as DeliveryMethod) ?? 'pickup_roma',
          paymentMethod: (raw['paymentMethod'] as PaymentMethod) ?? 'in_studio',
          paymentStatus: (raw['paymentStatus'] as PaymentStatus) ?? 'pending',
          orderStatus: (raw['orderStatus'] as OrderStatus) ?? 'new',
          customer: {
            fullName: typeof cust['fullName'] === 'string' ? cust['fullName'] : '',
            email: typeof cust['email'] === 'string' ? cust['email'] : '',
            phone: typeof cust['phone'] === 'string' ? cust['phone'] : '',
            address: typeof cust['address'] === 'string' ? cust['address'] : '',
            city: typeof cust['city'] === 'string' ? cust['city'] : '',
            postalCode: typeof cust['postalCode'] === 'string' ? cust['postalCode'] : '',
            notes: typeof cust['notes'] === 'string' ? cust['notes'] : '',
          },
          newsletterOptIn: raw['newsletterOptIn'] === true,
          lang: raw['lang'] === 'en' ? 'en' : 'it',
          createdAtMs: typeof created?.toMillis === 'function' ? created.toMillis() : Date.now(),
        };
      });
      this.orders.set(list);
    } finally {
      this.loading.set(false);
    }
  }

  async updateOrderField(
    order: OrderDoc,
    field: 'paymentStatus' | 'orderStatus',
    value: string,
  ): Promise<void> {
    await updateDoc(doc(this.firebase.db, 'orders', order.id), {
      [field]: value,
      updatedAt: serverTimestamp(),
    });
    this.orders.set(
      this.orders().map((o) =>
        o.id === order.id ? { ...o, [field]: value } : o,
      ),
    );
  }

  deliveryLabel(m: DeliveryMethod): string {
    if (m === 'pickup_roma') return 'Ritiro studio Roma';
    if (m === 'shipping_it') return 'Spedizione IT';
    return 'Spedizione UE';
  }

  paymentMethodLabel(m: PaymentMethod): string {
    if (m === 'in_studio') return 'In studio';
    if (m === 'bank_transfer') return 'Bonifico';
    return 'Satispay';
  }

  buildWhatsappReply(order: OrderDoc): string {
    const cleanPhone = order.customer.phone.replace(/[^+\d]/g, '').replace(/^00/, '+');
    const target = cleanPhone.startsWith('+')
      ? cleanPhone.slice(1)
      : cleanPhone.startsWith('39')
        ? cleanPhone
        : `39${cleanPhone}`;
    const msg = `Ciao ${order.customer.fullName}! Ti scriviamo da MEA ASTRA per il tuo ordine ${order.orderNumber} (${order.totalEur}€).`;
    return `https://wa.me/${target}?text=${encodeURIComponent(msg)}`;
  }
}

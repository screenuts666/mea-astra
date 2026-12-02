import { Injectable, computed, inject, signal } from '@angular/core';
import {
  addDoc,
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { AppLang } from '../i18n/translations';
import {
  CartItem,
  DeliveryMethod,
  OrderCustomer,
  OrderLineItem,
  PaymentMethod,
  ProductDoc,
} from '../models/catalog.models';
import { CatalogService } from './catalog.service';
import { FirebaseService } from './firebase.service';

const CART_STORAGE_KEY = 'mea_astra_cart_v1';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface SubmitOrderResult {
  readonly ok: boolean;
  readonly orderNumber?: string;
  readonly totalEur?: number;
  readonly whatsappUrl?: string;
  readonly errorCode?: 'out_of_stock' | 'validation' | 'failed';
}

/**
 * Manages the Order Request Cart, shipping calculations, atomic Firestore stock transactions,
 * and optional checkout Mailing List opt-in.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly firebase = inject(FirebaseService);
  private readonly catalog = inject(CatalogService);

  readonly items = signal<readonly CartItem[]>(this.readCart());
  readonly drawerOpen = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);

  readonly itemCount = computed<number>(() =>
    this.items().reduce((acc, item) => acc + item.quantity, 0),
  );

  readonly subtotalEur = computed<number>(() =>
    this.items().reduce((acc, item) => acc + item.priceEur * item.quantity, 0),
  );

  openDrawer(): void {
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  isInCart(productId: string): boolean {
    return this.items().some((i) => i.productId === productId);
  }

  addItem(product: ProductDoc): void {
    if (product.status === 'sold' || product.stock <= 0) {
      return;
    }

    const current = [...this.items()];
    const existingIndex = current.findIndex((i) => i.productId === product.id);
    const maxStock = product.isUniquePiece ? 1 : Math.max(1, product.stock);

    if (existingIndex >= 0) {
      const existing = current[existingIndex];
      if (!existing) return;
      const nextQty = Math.min(maxStock, existing.quantity + 1);
      current[existingIndex] = { ...existing, quantity: nextQty, maxStock };
    } else {
      current.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceEur: product.priceEur,
        imageUrl: this.catalog.getPrimaryImageUrl(product),
        isUniquePiece: product.isUniquePiece,
        maxStock,
        quantity: 1,
      });
    }

    this.persistCart(current);
    this.drawerOpen.set(true);
  }

  updateQuantity(productId: string, delta: number): void {
    const next = this.items()
      .map((item) => {
        if (item.productId !== productId) return item;
        const qty = Math.min(item.maxStock, item.quantity + delta);
        return qty > 0 ? { ...item, quantity: qty } : null;
      })
      .filter((item): item is CartItem => item !== null);
    this.persistCart(next);
  }

  removeItem(productId: string): void {
    this.persistCart(this.items().filter((i) => i.productId !== productId));
  }

  clearCart(): void {
    this.persistCart([]);
  }

  calculateShipping(deliveryMethod: DeliveryMethod): number {
    if (deliveryMethod === 'pickup_roma') {
      return 0;
    }
    const cfg = this.catalog.shippingConfig();
    const sub = this.subtotalEur();
    if (deliveryMethod === 'shipping_it') {
      return cfg.freeShippingOverEur > 0 && sub >= cfg.freeShippingOverEur
        ? 0
        : cfg.shippingItalyEur;
    }
    return cfg.shippingEuEur;
  }

  async submitOrderRequest(input: {
    deliveryMethod: DeliveryMethod;
    paymentMethod: PaymentMethod;
    customer: OrderCustomer;
    newsletterOptIn: boolean;
    lang: AppLang;
  }): Promise<SubmitOrderResult> {
    const cartItems = this.items();
    const email = input.customer.email.trim().toLowerCase();
    const fullName = input.customer.fullName.trim();
    const phone = input.customer.phone.trim();

    if (
      cartItems.length === 0 ||
      fullName.length < 2 ||
      !EMAIL_PATTERN.test(email) ||
      phone.length < 6
    ) {
      return { ok: false, errorCode: 'validation' };
    }

    if (
      input.deliveryMethod !== 'pickup_roma' &&
      ((input.customer.address?.trim().length ?? 0) < 4 ||
        (input.customer.city?.trim().length ?? 0) < 2)
    ) {
      return { ok: false, errorCode: 'validation' };
    }

    this.submitting.set(true);
    try {
      const subtotalEur = this.subtotalEur();
      const shippingEur = this.calculateShipping(input.deliveryMethod);
      const totalEur = subtotalEur + shippingEur;
      const orderNumber = this.generateOrderNumber();

      const lineItems: OrderLineItem[] = cartItems.map((i) => ({
        productId: i.productId,
        slug: i.slug,
        name: i.name,
        unitPriceEur: i.priceEur,
        quantity: i.quantity,
        lineTotalEur: i.priceEur * i.quantity,
      }));

      const cleanCustomer: OrderCustomer = {
        fullName,
        email,
        phone,
        address: input.customer.address?.trim() ?? '',
        city: input.customer.city?.trim() ?? '',
        postalCode: input.customer.postalCode?.trim() ?? '',
        country: input.customer.country?.trim() || 'Italia',
        notes: input.customer.notes?.trim() ?? '',
      };

      const ordersCol = collection(this.firebase.db, 'orders');
      const newOrderRef = doc(ordersCol);

      await runTransaction(this.firebase.db, async (tx) => {
        // 1. Read all live Firestore products first (all reads before writes)
        const productChecks: Array<{
          ref: ReturnType<typeof doc>;
          nextStock: number;
          nextStatus: string;
        }> = [];

        for (const item of cartItems) {
          const pRef = doc(this.firebase.db, 'products', item.productId);
          const snap = await tx.get(pRef);
          if (!snap.exists()) {
            continue;
          }
          const data = snap.data();
          const currentStock = typeof data['stock'] === 'number' ? data['stock'] : 0;
          const currentStatus = typeof data['status'] === 'string' ? data['status'] : 'sold';
          if (
            (currentStatus !== 'available' && currentStatus !== 'unique_available') ||
            currentStock < item.quantity
          ) {
            throw new Error('OUT_OF_STOCK');
          }
          const nextStock = Math.max(0, currentStock - item.quantity);
          const nextStatus = nextStock === 0 ? 'sold' : currentStatus;
          productChecks.push({ ref: pRef, nextStock, nextStatus });
        }

        // 2. Apply atomic stock updates
        for (const upd of productChecks) {
          tx.update(upd.ref, {
            stock: upd.nextStock,
            status: upd.nextStatus,
            updatedAt: serverTimestamp(),
          });
        }

        // 3. Create Order document
        tx.set(newOrderRef, {
          orderNumber,
          items: lineItems,
          subtotalEur,
          shippingEur,
          totalEur,
          deliveryMethod: input.deliveryMethod,
          paymentMethod: input.paymentMethod,
          paymentStatus: 'pending',
          orderStatus: 'new',
          customer: cleanCustomer,
          newsletterOptIn: input.newsletterOptIn,
          lang: input.lang,
          createdAt: serverTimestamp(),
        });
      });

      // Best-effort mailing list opt-in when requested
      if (input.newsletterOptIn) {
        try {
          await addDoc(collection(this.firebase.db, 'newsletter_subscribers'), {
            email,
            name: fullName,
            status: 'subscribed',
            source: 'order',
            lang: input.lang,
            consentVersion: '1.0',
            unsubscribeToken: this.createToken(),
            createdAt: serverTimestamp(),
          });
        } catch {
          // Do not fail completed order if mailing list write encounters duplicate/network hiccup
        }
      }

      await this.catalog.refresh();
      this.clearCart();

      const itemsSummary = lineItems.map((l) => `${l.quantity}x ${l.name}`).join(', ');
      const waMsg =
        input.lang === 'en'
          ? `Hi MEA ASTRA! I just submitted order request ${orderNumber} (${itemsSummary} — Total ${totalEur}€).`
          : `Ciao MEA ASTRA! Ho appena inviato la richiesta d'ordine ${orderNumber} (${itemsSummary} — Totale ${totalEur}€).`;

      return {
        ok: true,
        orderNumber,
        totalEur,
        whatsappUrl: `https://wa.me/393895519583?text=${encodeURIComponent(waMsg)}`,
      };
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'OUT_OF_STOCK') {
        await this.catalog.refresh();
        return { ok: false, errorCode: 'out_of_stock' };
      }
      return { ok: false, errorCode: 'failed' };
    } finally {
      this.submitting.set(false);
    }
  }

  private generateOrderNumber(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `MA-${year}-${rand}`;
  }

  private createToken(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '');
    }
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  }

  private readCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private persistCart(next: readonly CartItem[]): void {
    this.items.set(next);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
}

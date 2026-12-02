import { LocalizedText } from '../i18n/translations';

export type ProductStatus = 'available' | 'unique_available' | 'sold' | 'made_to_order';

export type DeliveryMethod = 'pickup_roma' | 'shipping_it' | 'shipping_eu';
export type PaymentMethod = 'in_studio' | 'bank_transfer' | 'satispay';
export type PaymentStatus = 'pending' | 'deposit_paid' | 'paid' | 'refunded';
export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'ready_pickup' | 'completed' | 'cancelled';

export interface CategoryDoc {
  readonly id: string;
  readonly slug: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly parentId: string | null;
  readonly sortOrder: number;
}

export interface ProductMedia {
  readonly url: string;
  readonly storagePath: string;
  readonly filename: string;
  readonly alt: LocalizedText;
  readonly title: string;
  readonly width?: number;
  readonly height?: number;
  readonly isPrimary: boolean;
}

export interface ProductSpecs {
  readonly dimensions: LocalizedText;
  readonly materials: LocalizedText;
  readonly glaze?: LocalizedText;
  readonly technique: LocalizedText;
  readonly careNote?: LocalizedText;
}

export interface ProductDoc {
  readonly id: string;
  readonly slug: string;
  readonly categoryId: string;
  readonly subcategoryId: string | null;
  readonly name: string;
  readonly priceEur: number;
  readonly priceShort: LocalizedText;
  readonly priceDetail: LocalizedText;
  readonly status: ProductStatus;
  readonly isUniquePiece: boolean;
  readonly stock: number;
  readonly featured: boolean;
  readonly sortOrder: number;
  readonly description: LocalizedText;
  readonly specs: ProductSpecs;
  readonly media: readonly ProductMedia[];
  readonly fromFirestore?: boolean;
}

export interface StoreShippingConfig {
  readonly pickupRomaEnabled: boolean;
  readonly shippingItalyEur: number;
  readonly shippingEuEur: number;
  readonly freeShippingOverEur: number;
  readonly newsletterOptInDefault: boolean;
  readonly bankHolder: string;
  readonly bankIban: string;
  readonly satispayUrl: string;
  readonly paymentInstructionsNote: string;
}

export const DEFAULT_SHIPPING_CONFIG: StoreShippingConfig = {
  pickupRomaEnabled: true,
  shippingItalyEur: 9,
  shippingEuEur: 18,
  freeShippingOverEur: 150,
  newsletterOptInDefault: true,
  bankHolder: 'MEA ASTRA — Barbara Muratori',
  bankIban: '',
  satispayUrl: '',
  paymentInstructionsNote: 'Indica il codice ordine o prenotazione nella causale.',
};

export interface CartItem {
  readonly productId: string;
  readonly slug: string;
  readonly name: string;
  readonly priceEur: number;
  readonly imageUrl: string;
  readonly isUniquePiece: boolean;
  readonly maxStock: number;
  readonly quantity: number;
}

export interface OrderCustomer {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly address?: string;
  readonly city?: string;
  readonly postalCode?: string;
  readonly country?: string;
  readonly notes?: string;
}

export interface OrderLineItem {
  readonly productId: string;
  readonly slug: string;
  readonly name: string;
  readonly unitPriceEur: number;
  readonly quantity: number;
  readonly lineTotalEur: number;
}

export interface OrderDoc {
  readonly id: string;
  readonly orderNumber: string;
  readonly items: readonly OrderLineItem[];
  readonly subtotalEur: number;
  readonly shippingEur: number;
  readonly totalEur: number;
  readonly deliveryMethod: DeliveryMethod;
  readonly paymentMethod: PaymentMethod;
  readonly paymentStatus: PaymentStatus;
  readonly orderStatus: OrderStatus;
  readonly customer: OrderCustomer;
  readonly newsletterOptIn: boolean;
  readonly lang: 'it' | 'en';
  readonly createdAtMs: number;
}

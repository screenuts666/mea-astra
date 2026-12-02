import { LocalizedText } from '../i18n/translations';

export interface PromoDoc {
  readonly id: string;
  readonly badge: LocalizedText;
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly ctaLabel: LocalizedText;
  readonly ctaRoute: string;
  readonly imageUrl: string;
  readonly startDateIso: string; // YYYY-MM-DD
  readonly endDateIso: string; // YYYY-MM-DD
  readonly showCountdown: boolean;
  readonly enableQuickForm: boolean;
  readonly isFallback: boolean;
  readonly active: boolean;
  readonly priority: number;
}

export interface PromoInquiryDoc {
  readonly id: string;
  readonly promoId: string;
  readonly promoTitle: string;
  readonly fullName: string;
  readonly email: string;
  readonly phone?: string;
  readonly message: string;
  readonly createdAtMs: number;
}

export type GiftCardStatus = 'pending' | 'active' | 'sent' | 'redeemed' | 'cancelled';
export type GiftPaymentStatus = 'pending' | 'paid' | 'refunded';

export interface GiftCardTemplateConfig {
  readonly templateIt: string;
  readonly templateEn: string;
}

export const DEFAULT_GIFT_CARD_TEMPLATE: GiftCardTemplateConfig = {
  templateIt: `Caro/a {{recipientName}},

{{senderName}} ti ha regalato un’esperienza creativa presso lo studio MEA ASTRA di Roma:
{{experienceTitle}} (valore {{amountEur}} €)

Codice Buono: {{code}}
Dedica: "{{dedication}}"

Per scegliere la data che preferisci, scrivici su WhatsApp al +39 389 551 9583 oppure via email a mea.astra.ceramic@gmail.com indicando il tuo codice.
Ti aspettiamo in Via Giuseppe Cei 23, Roma!`,
  templateEn: `Dear {{recipientName}},

{{senderName}} gifted you a creative pottery experience at MEA ASTRA Studio in Rome:
{{experienceTitle}} (value {{amountEur}} €)

Gift Code: {{code}}
Message: "{{dedication}}"

To pick your preferred date, message us on WhatsApp at +39 389 551 9583 or email mea.astra.ceramic@gmail.com with your code.
See you at Via Giuseppe Cei 23, Rome!`,
};

export interface GiftCardDoc {
  readonly id: string;
  readonly code: string;
  readonly experienceTitle: string;
  readonly amountEur: number;
  readonly buyerName: string;
  readonly buyerEmail: string;
  readonly buyerPhone: string;
  readonly recipientName: string;
  readonly recipientEmail?: string;
  readonly recipientPhone?: string;
  readonly dedication?: string;
  readonly ticketDraftText: string;
  readonly status: GiftCardStatus;
  readonly paymentStatus: GiftPaymentStatus;
  readonly lang: 'it' | 'en';
  readonly createdAtMs: number;
}

export interface NewsletterSubscriberDoc {
  readonly id: string;
  readonly email: string;
  readonly name: string | null;
  readonly status: 'subscribed' | 'unsubscribed';
  readonly source: 'standalone' | 'order' | 'course';
  readonly lang: 'it' | 'en';
  readonly unsubscribeToken: string;
  readonly createdAtMs: number;
}

export type FiscalSourceType = 'order' | 'booking' | 'gift_card';

export interface FiscalRecordRow {
  readonly id: string;
  readonly sourceType: FiscalSourceType;
  readonly sourceDocId: string;
  readonly referenceCode: string;
  readonly fiscalProgressive?: string;
  readonly dateIso: string;
  readonly createdAtMs: number;
  readonly customerName: string;
  readonly customerEmail: string;
  readonly description: string;
  readonly amountEur: number;
  readonly paymentMethod: string;
  readonly paymentStatus: string;
  readonly fulfillmentStatus: string;
}

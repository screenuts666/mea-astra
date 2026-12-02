import { Injectable, inject, signal } from '@angular/core';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { environment } from '../../../environments/environment';
import { AppLang } from '../i18n/translations';
import {
  DEFAULT_GIFT_CARD_TEMPLATE,
  GiftCardDoc,
  GiftCardStatus,
  GiftCardTemplateConfig,
  GiftPaymentStatus,
} from '../models/m4.models';
import { FirebaseService } from './firebase.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Manages Gift Cards, editable default ticket templates with placeholder auto-fill,
 * and sending customized Gift Card tickets via Resend or WhatsApp.
 */
@Injectable({ providedIn: 'root' })
export class GiftCardsService {
  private readonly firebase = inject(FirebaseService);

  readonly templateConfig = signal<GiftCardTemplateConfig>(DEFAULT_GIFT_CARD_TEMPLATE);
  readonly giftCards = signal<readonly GiftCardDoc[]>([]);
  readonly loading = signal<boolean>(false);

  async loadTemplateConfig(): Promise<void> {
    try {
      const snap = await getDoc(doc(this.firebase.db, 'app_config', 'gift_card_template'));
      if (!snap.exists()) {
        this.templateConfig.set(DEFAULT_GIFT_CARD_TEMPLATE);
        return;
      }
      const d = snap.data();
      this.templateConfig.set({
        templateIt:
          typeof d['templateIt'] === 'string' && d['templateIt'].length > 0
            ? d['templateIt']
            : DEFAULT_GIFT_CARD_TEMPLATE.templateIt,
        templateEn:
          typeof d['templateEn'] === 'string' && d['templateEn'].length > 0
            ? d['templateEn']
            : DEFAULT_GIFT_CARD_TEMPLATE.templateEn,
      });
    } catch {
      this.templateConfig.set(DEFAULT_GIFT_CARD_TEMPLATE);
    }
  }

  async saveTemplateConfig(cfg: GiftCardTemplateConfig): Promise<void> {
    await setDoc(
      doc(this.firebase.db, 'app_config', 'gift_card_template'),
      {
        templateIt: cfg.templateIt,
        templateEn: cfg.templateEn,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    this.templateConfig.set(cfg);
  }

  renderTicketDraft(input: {
    code: string;
    experienceTitle: string;
    amountEur: number;
    senderName: string;
    recipientName: string;
    dedication?: string;
    lang: AppLang;
  }): string {
    const tpl =
      input.lang === 'en' ? this.templateConfig().templateEn : this.templateConfig().templateIt;

    return tpl
      .replace(/\{\{recipientName\}\}/g, input.recipientName.trim() || '—')
      .replace(/\{\{senderName\}\}/g, input.senderName.trim() || '—')
      .replace(/\{\{experienceTitle\}\}/g, input.experienceTitle.trim())
      .replace(/\{\{amountEur\}\}/g, String(input.amountEur))
      .replace(/\{\{code\}\}/g, input.code)
      .replace(
        /\{\{dedication\}\}/g,
        input.dedication?.trim() ||
          (input.lang === 'en' ? 'Un momento creativo tutto per te!' : 'Un momento creativo tutto per te!'),
      );
  }

  async createGiftCardRequest(input: {
    experienceTitle: string;
    amountEur: number;
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    recipientName: string;
    recipientEmail?: string;
    recipientPhone?: string;
    dedication?: string;
    lang: AppLang;
  }): Promise<{ ok: boolean; code?: string; ticketDraftText?: string; whatsappUrl?: string }> {
    const buyerName = input.buyerName.trim();
    const buyerEmail = input.buyerEmail.trim().toLowerCase();
    const recipientName = input.recipientName.trim();
    if (
      buyerName.length < 2 ||
      !EMAIL_PATTERN.test(buyerEmail) ||
      recipientName.length < 2 ||
      input.amountEur <= 0
    ) {
      return { ok: false };
    }

    await this.loadTemplateConfig();
    const code = `MAG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const ticketDraftText = this.renderTicketDraft({
      code,
      experienceTitle: input.experienceTitle,
      amountEur: input.amountEur,
      senderName: buyerName,
      recipientName,
      dedication: input.dedication,
      lang: input.lang,
    });

    await addDoc(collection(this.firebase.db, 'gift_cards'), {
      code,
      experienceTitle: input.experienceTitle,
      amountEur: Number(input.amountEur),
      buyerName,
      buyerEmail,
      buyerPhone: input.buyerPhone.trim(),
      recipientName,
      recipientEmail: input.recipientEmail?.trim().toLowerCase() ?? '',
      recipientPhone: input.recipientPhone?.trim() ?? '',
      dedication: input.dedication?.trim() ?? '',
      ticketDraftText,
      status: 'pending',
      paymentStatus: 'pending',
      lang: input.lang,
      createdAt: serverTimestamp(),
    });

    const waMsg =
      input.lang === 'en'
        ? `Hi MEA ASTRA! I requested a Gift Card (${code}) for ${recipientName}: "${input.experienceTitle}" (${input.amountEur}€).`
        : `Ciao MEA ASTRA! Ho richiesto un Buono Regalo (${code}) per ${recipientName}: "${input.experienceTitle}" (${input.amountEur}€).`;

    return {
      ok: true,
      code,
      ticketDraftText,
      whatsappUrl: `https://wa.me/393895519583?text=${encodeURIComponent(waMsg)}`,
    };
  }

  async loadGiftCards(): Promise<void> {
    this.loading.set(true);
    try {
      await this.loadTemplateConfig();
      const snap = await getDocs(
        query(collection(this.firebase.db, 'gift_cards'), orderBy('createdAt', 'desc')),
      );
      this.giftCards.set(
        snap.docs.map((d) => {
          const raw = d.data();
          const created = raw['createdAt'] as { toMillis?: () => number } | undefined;
          return {
            id: d.id,
            code: typeof raw['code'] === 'string' ? raw['code'] : d.id,
            experienceTitle:
              typeof raw['experienceTitle'] === 'string' ? raw['experienceTitle'] : 'Buono Regalo',
            amountEur: typeof raw['amountEur'] === 'number' ? raw['amountEur'] : 90,
            buyerName: typeof raw['buyerName'] === 'string' ? raw['buyerName'] : '',
            buyerEmail: typeof raw['buyerEmail'] === 'string' ? raw['buyerEmail'] : '',
            buyerPhone: typeof raw['buyerPhone'] === 'string' ? raw['buyerPhone'] : '',
            recipientName: typeof raw['recipientName'] === 'string' ? raw['recipientName'] : '',
            recipientEmail: typeof raw['recipientEmail'] === 'string' ? raw['recipientEmail'] : '',
            recipientPhone: typeof raw['recipientPhone'] === 'string' ? raw['recipientPhone'] : '',
            dedication: typeof raw['dedication'] === 'string' ? raw['dedication'] : '',
            ticketDraftText:
              typeof raw['ticketDraftText'] === 'string' ? raw['ticketDraftText'] : '',
            status: (raw['status'] as GiftCardStatus) ?? 'pending',
            paymentStatus: (raw['paymentStatus'] as GiftPaymentStatus) ?? 'pending',
            lang: raw['lang'] === 'en' ? 'en' : 'it',
            createdAtMs: typeof created?.toMillis === 'function' ? created.toMillis() : Date.now(),
          };
        }),
      );
    } finally {
      this.loading.set(false);
    }
  }

  async updateGiftCard(
    id: string,
    patch: Partial<{
      ticketDraftText: string;
      status: GiftCardStatus;
      paymentStatus: GiftPaymentStatus;
      recipientEmail: string;
      recipientPhone: string;
    }>,
  ): Promise<void> {
    await updateDoc(doc(this.firebase.db, 'gift_cards', id), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
    this.giftCards.set(
      this.giftCards().map((g) => (g.id === id ? { ...g, ...patch } : g)),
    );
  }

  async sendGiftCardEmail(card: GiftCardDoc, targetEmail?: string): Promise<{ emailSent: boolean; targetEmail?: string }> {
    // Save latest draft before sending
    await this.updateGiftCard(card.id, { ticketDraftText: card.ticketDraftText });
    const user = this.firebase.auth.currentUser;
    const idToken = user ? await user.getIdToken() : '';
    const res = await fetch('/api/send-gift-card', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        env: environment.envName === 'DEV' ? 'dev' : 'prod',
        giftCardId: card.id,
        targetEmail,
      }),
    });

    if (!res.ok) {
      return { emailSent: false };
    }
    const json = (await res.json()) as { emailSent?: boolean; targetEmail?: string };
    if (json.emailSent) {
      await this.loadGiftCards();
    }
    return { emailSent: json.emailSent === true, targetEmail: json.targetEmail };
  }

  buildWhatsappTicketLink(card: GiftCardDoc, sendToRecipient = false): string {
    const rawPhone =
      sendToRecipient && card.recipientPhone?.trim()
        ? card.recipientPhone
        : card.buyerPhone;
    const cleanPhone = rawPhone.replace(/[^+\d]/g, '').replace(/^00/, '+');
    const target = cleanPhone.startsWith('+')
      ? cleanPhone.slice(1)
      : cleanPhone.startsWith('39')
        ? cleanPhone
        : `39${cleanPhone}`;
    const text = card.ticketDraftText || `${card.experienceTitle} — Codice: ${card.code}`;
    return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
  }
}

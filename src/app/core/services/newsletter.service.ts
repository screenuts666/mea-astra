import { Injectable, inject } from '@angular/core';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AppLang } from '../i18n/translations';
import { FirebaseService } from './firebase.service';

export interface NewsletterSubscribeResult {
  readonly ok: boolean;
  readonly errorCode?: 'invalid_email' | 'firestore_unavailable' | 'unknown';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Handles standalone newsletter subscriptions into Firestore `newsletter_subscribers`
 * while respecting strict Firestore validation rules.
 */
@Injectable({ providedIn: 'root' })
export class NewsletterService {
  private readonly firebase = inject(FirebaseService);

  async subscribeStandalone(
    rawEmail: string,
    rawName: string | undefined,
    lang: AppLang,
  ): Promise<NewsletterSubscribeResult> {
    const email = rawEmail.trim().toLowerCase();
    const name = rawName?.trim() ?? '';

    if (!EMAIL_PATTERN.test(email) || email.length > 160) {
      return { ok: false, errorCode: 'invalid_email' };
    }

    try {
      const token = this.createUnsubscribeToken();
      await addDoc(collection(this.firebase.db, 'newsletter_subscribers'), {
        email,
        name: name.length > 0 ? name : null,
        status: 'subscribed',
        source: 'standalone',
        lang,
        consentVersion: '1.0',
        unsubscribeToken: token,
        createdAt: serverTimestamp(),
      });
      return { ok: true };
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'permission-denied' || code === 'unavailable' || code === 'failed-precondition') {
        return { ok: false, errorCode: 'firestore_unavailable' };
      }
      return { ok: false, errorCode: 'unknown' };
    }
  }

  private createUnsubscribeToken(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '');
    }
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  }
}

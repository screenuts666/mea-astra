import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { AppLang, LocalizedText, TRANSLATIONS } from '../i18n/translations';

const LANG_STORAGE_KEY = 'mea_astra_lang';

/**
 * Manages active UI language (`it` primary, `en` secondary) with persistence and HTML lang sync.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);

  readonly lang = signal<AppLang>(this.readInitialLang());
  readonly strings = TRANSLATIONS;

  constructor() {
    this.syncDocumentLang(this.lang());
  }

  setLang(next: AppLang): void {
    this.lang.set(next);
    this.syncDocumentLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota / privacy mode errors.
    }
  }

  toggleLang(): void {
    this.setLang(this.lang() === 'it' ? 'en' : 'it');
  }

  pick(text: LocalizedText): string {
    return this.lang() === 'en' ? text.en : text.it;
  }

  private readInitialLang(): AppLang {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'it') {
        return saved;
      }
    } catch {
      // Ignore storage access errors.
    }
    return 'it';
  }

  private syncDocumentLang(lang: AppLang): void {
    if (this.document?.documentElement) {
      this.document.documentElement.lang = lang === 'en' ? 'en' : 'it-IT';
    }
  }
}

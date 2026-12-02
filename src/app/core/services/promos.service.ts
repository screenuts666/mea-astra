import { Injectable, computed, inject, signal } from '@angular/core';
import {
  DocumentData,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { LocalizedText } from '../i18n/translations';
import { PromoDoc, PromoInquiryDoc } from '../models/m4.models';
import { FirebaseService } from './firebase.service';
import { PhotoStudioService } from './photo-studio.service';

const DEFAULT_FALLBACK_PROMO: PromoDoc = {
  id: 'default-fallback',
  badge: { it: 'ESPERIENZA IN STUDIO', en: 'STUDIO EXPERIENCE' },
  title: {
    it: 'Regala o vivi una sessione di ceramica a Roma',
    en: 'Gift or experience a pottery session in Rome',
  },
  subtitle: {
    it: 'Lezioni singole, pacchetti creativi e serate di coppia con aperitivo in Via Giuseppe Cei 23. Materiali e cotture sempre inclusi.',
    en: 'Single sessions, 4-session packs and couple workshops with aperitivo at Via Giuseppe Cei 23. All materials and kiln firings included.',
  },
  ctaLabel: { it: 'Scopri i corsi o richiedi info', en: 'Explore courses or inquire' },
  ctaRoute: '/corsi',
  imageUrl: 'assets/images/corsi-ceramica-roma-studio.jpg',
  startDateIso: '2024-01-01',
  endDateIso: '2030-12-31',
  showCountdown: false,
  enableQuickForm: true,
  isFallback: true,
  active: true,
  priority: 99,
};

/**
 * Manages Homepage seasonal promos (with date-range activation & automatic fallback)
 * and quick promo/support inquiries.
 */
@Injectable({ providedIn: 'root' })
export class PromosService {
  private readonly firebase = inject(FirebaseService);
  private readonly studio = inject(PhotoStudioService);

  readonly promos = signal<readonly PromoDoc[]>([DEFAULT_FALLBACK_PROMO]);
  readonly inquiries = signal<readonly PromoInquiryDoc[]>([]);
  readonly loading = signal<boolean>(false);

  readonly activeTimedPromo = computed<PromoDoc | null>(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return (
      this.promos().find(
        (p) =>
          p.active &&
          !p.isFallback &&
          p.startDateIso <= todayIso &&
          p.endDateIso >= todayIso,
      ) ?? null
    );
  });

  readonly fallbackPromo = computed<PromoDoc>(
    () =>
      this.promos().find((p) => p.active && p.isFallback) ?? DEFAULT_FALLBACK_PROMO,
  );

  readonly displayedPromo = computed<PromoDoc>(
    () => this.activeTimedPromo() ?? this.fallbackPromo(),
  );

  constructor() {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    try {
      const snap = await getDocs(
        query(collection(this.firebase.db, 'promos'), orderBy('priority', 'asc')),
      );
      if (!snap.empty) {
        this.promos.set(snap.docs.map((d) => this.deserializePromo(d.id, d.data())));
      } else {
        this.promos.set([DEFAULT_FALLBACK_PROMO]);
      }
    } catch {
      this.promos.set([DEFAULT_FALLBACK_PROMO]);
    } finally {
      this.loading.set(false);
    }
  }

  async savePromo(promo: Omit<PromoDoc, 'id'> & { id?: string }): Promise<string> {
    const id = promo.id?.trim() || (promo.isFallback ? 'default-fallback' : `promo-${Date.now()}`);
    await setDoc(
      doc(this.firebase.db, 'promos', id),
      {
        badge: promo.badge,
        title: promo.title,
        subtitle: promo.subtitle,
        ctaLabel: promo.ctaLabel,
        ctaRoute: promo.ctaRoute || '/corsi',
        imageUrl: promo.imageUrl,
        startDateIso: promo.startDateIso,
        endDateIso: promo.endDateIso,
        showCountdown: promo.showCountdown,
        enableQuickForm: promo.enableQuickForm,
        isFallback: promo.isFallback,
        active: promo.active,
        priority: Number(promo.priority),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await this.refresh();
    return id;
  }

  async deletePromo(id: string): Promise<void> {
    await deleteDoc(doc(this.firebase.db, 'promos', id));
    await this.refresh();
  }

  async seedDefaultFallbackPromo(): Promise<void> {
    await this.savePromo({
      badge: DEFAULT_FALLBACK_PROMO.badge,
      title: DEFAULT_FALLBACK_PROMO.title,
      subtitle: DEFAULT_FALLBACK_PROMO.subtitle,
      ctaLabel: DEFAULT_FALLBACK_PROMO.ctaLabel,
      ctaRoute: DEFAULT_FALLBACK_PROMO.ctaRoute,
      imageUrl: DEFAULT_FALLBACK_PROMO.imageUrl,
      startDateIso: DEFAULT_FALLBACK_PROMO.startDateIso,
      endDateIso: DEFAULT_FALLBACK_PROMO.endDateIso,
      showCountdown: false,
      enableQuickForm: true,
      isFallback: true,
      active: true,
      priority: 99,
      id: 'default-fallback',
    });
  }

  async uploadPromoPoster(file: File, slugHint: string): Promise<string> {
    const processed = await this.studio.processImage(file, {
      removeBackground: false,
      autoWhiteBalance: true,
      exposure: 2,
      backgroundHex: '#F3F3F3',
      maxDimension: 1600,
      webpQuality: 0.88,
      paddingRatio: 0,
    });
    const filename = this.studio.slugifyFilename(`promo-${slugHint}-${Date.now().toString().slice(-4)}`);
    const fullPath = this.firebase.storagePath(`public/promos/${filename}`);
    const sRef = ref(this.firebase.storage, fullPath);
    await uploadBytes(sRef, processed.processedBlob, {
      contentType: 'image/webp',
      cacheControl: 'public, max-age=31536000',
    });
    return getDownloadURL(sRef);
  }

  async submitPromoInquiry(input: {
    promoId: string;
    promoTitle: string;
    fullName: string;
    email: string;
    phone?: string;
    message: string;
  }): Promise<boolean> {
    const fullName = input.fullName.trim();
    const email = input.email.trim().toLowerCase();
    const message = input.message.trim();
    if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3) {
      return false;
    }

    await addDoc(collection(this.firebase.db, 'promo_inquiries'), {
      promoId: input.promoId,
      promoTitle: input.promoTitle,
      fullName,
      email,
      phone: input.phone?.trim() ?? '',
      message,
      createdAt: serverTimestamp(),
    });
    return true;
  }

  async loadInquiries(): Promise<void> {
    const snap = await getDocs(
      query(collection(this.firebase.db, 'promo_inquiries'), orderBy('createdAt', 'desc')),
    );
    this.inquiries.set(
      snap.docs.map((d) => {
        const raw = d.data();
        const created = raw['createdAt'] as { toMillis?: () => number } | undefined;
        return {
          id: d.id,
          promoId: typeof raw['promoId'] === 'string' ? raw['promoId'] : '',
          promoTitle: typeof raw['promoTitle'] === 'string' ? raw['promoTitle'] : '',
          fullName: typeof raw['fullName'] === 'string' ? raw['fullName'] : '',
          email: typeof raw['email'] === 'string' ? raw['email'] : '',
          phone: typeof raw['phone'] === 'string' ? raw['phone'] : '',
          message: typeof raw['message'] === 'string' ? raw['message'] : '',
          createdAtMs: typeof created?.toMillis === 'function' ? created.toMillis() : Date.now(),
        };
      }),
    );
  }

  private deserializePromo(id: string, raw: DocumentData): PromoDoc {
    return {
      id,
      badge: this.asLocalized(raw['badge'], 'PROMO'),
      title: this.asLocalized(raw['title'], 'MEA ASTRA'),
      subtitle: this.asLocalized(raw['subtitle'], ''),
      ctaLabel: this.asLocalized(raw['ctaLabel'], 'Scopri di più'),
      ctaRoute: typeof raw['ctaRoute'] === 'string' ? raw['ctaRoute'] : '/corsi',
      imageUrl:
        typeof raw['imageUrl'] === 'string' && raw['imageUrl'].length > 0
          ? raw['imageUrl']
          : DEFAULT_FALLBACK_PROMO.imageUrl,
      startDateIso: typeof raw['startDateIso'] === 'string' ? raw['startDateIso'] : '2026-01-01',
      endDateIso: typeof raw['endDateIso'] === 'string' ? raw['endDateIso'] : '2026-12-31',
      showCountdown: raw['showCountdown'] === true,
      enableQuickForm: raw['enableQuickForm'] !== false,
      isFallback: raw['isFallback'] === true,
      active: raw['active'] !== false,
      priority: typeof raw['priority'] === 'number' ? raw['priority'] : 10,
    };
  }

  private asLocalized(val: unknown, fallback: string): LocalizedText {
    const rec = typeof val === 'object' && val !== null ? (val as Record<string, unknown>) : null;
    const it = typeof rec?.['it'] === 'string' ? rec['it'] : fallback;
    const en = typeof rec?.['en'] === 'string' ? rec['en'] : it;
    return { it, en };
  }
}

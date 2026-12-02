import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { doc, getDoc } from 'firebase/firestore';
import { environment } from '../../../environments/environment';
import { FirebaseService } from './firebase.service';

export interface VersionManifest {
  readonly version: string;
  readonly milestone: string;
  readonly buildDate: string;
  readonly forceRefresh: boolean;
  readonly notes: string;
}

export interface MilestoneEntry {
  readonly code: string;
  readonly version: string;
  readonly status: 'completed' | 'planned';
  readonly titleIt: string;
  readonly titleEn: string;
  readonly summaryIt: string;
  readonly summaryEn: string;
}

export const PROJECT_MILESTONES: readonly MilestoneEntry[] = [
  {
    code: 'M1',
    version: '0.1.0',
    status: 'completed',
    titleIt: 'Fondamenta, Dual-Env, Auth & Vetrina IT/EN',
    titleEn: 'Foundation, Dual-Env, Auth & Storefront IT/EN',
    summaryIt:
      'Ionic+Angular Standalone strict, Firebase Dual-DB (PROD/DEV), Google Auth RBAC, Design System fedele, SEO base, Mailing List standalone e PWA Auto-Update.',
    summaryEn:
      'Ionic+Angular Standalone strict, Firebase Dual-DB (PROD/DEV), Google Auth RBAC, faithful Design System, SEO base, standalone Mailing List & PWA Auto-Update.',
  },
  {
    code: 'M2',
    version: '0.2.0',
    status: 'completed',
    titleIt: 'Catalogo Prodotti, Photo Studio AI & Carrello',
    titleEn: 'Product Catalog, AI Photo Studio & Cart',
    summaryIt:
      'CRUD catalogo ceramica, scontorno client-side ONNX + auto white balance + WebP, archivio SEO pezzi venduti e Carrello Richiesta d’ordine con opt-in newsletter.',
    summaryEn:
      'Ceramic catalog CRUD, client-side ONNX background removal + auto white balance + WebP, sold-piece SEO archive & Order Request Cart with newsletter opt-in.',
  },
  {
    code: 'M3',
    version: '0.3.0',
    status: 'completed',
    titleIt: 'Calendario Corsi Airbnb-Style, Ritiro Pezzi & Sync Calendari',
    titleEn: 'Airbnb-Style Course Calendar, Piece Pickup & Calendar Sync',
    summaryIt:
      'Gestione slot/capienze, pacchetti 4 lezioni, stato “Pronto per il ritiro”, email Resend con .ics, feed iCal Apple/Google Calendar e smart link WhatsApp.',
    summaryEn:
      'Slot/capacity management, 4-lesson packs, “Ready for pickup” tracking, Resend emails with .ics, Apple/Google iCal feed & WhatsApp smart links.',
  },
  {
    code: 'M4',
    version: '0.4.0',
    status: 'completed',
    titleIt: 'Promo Stagionali, Buoni Regalo, Mailing List & Registro Fiscale',
    titleEn: 'Seasonal Promos, Gift Cards, Mailing List & Fiscal Ledger',
    summaryIt:
      'Locandine promo con fallback automatico, Buoni Regalo con bozza biglietto modificabile, gestione/invio Mailing List via Resend ed export CSV/Excel commercialista.',
    summaryEn:
      'Timed homepage promos with automatic fallback, Gift Cards with editable ticket draft, Resend Mailing List campaigns & accountant CSV/Excel export.',
  },
  {
    code: 'M5',
    version: '1.0.0',
    status: 'planned',
    titleIt: 'Audit SEO, Hardening Rules & Go-Live PROD',
    titleEn: 'SEO Audit, Rules Hardening & PROD Go-Live',
    summaryIt:
      'Test mobile reali iOS/Android/Mac, verifica Security Rules DEV/PROD, Core Web Vitals, Rich Results JSON-LD e switch DNS su mea-astra.com.',
    summaryEn:
      'Real mobile testing iOS/Android/Mac, DEV/PROD Security Rules verification, Core Web Vitals, JSON-LD Rich Results & DNS cutover to mea-astra.com.',
  },
];

/**
 * Tracks Semantic Versioning, checks `/version.json` + Firestore + Angular SwUpdate,
 * and triggers clean cache refreshes when a new release is deployed.
 */
@Injectable({ providedIn: 'root' })
export class VersionService {
  private readonly swUpdate = inject(SwUpdate, { optional: true });
  private readonly firebase = inject(FirebaseService);
  private readonly document = inject(DOCUMENT);

  readonly currentVersion = environment.appVersion;
  readonly currentMilestone = environment.milestone;
  readonly envName = environment.envName;
  readonly databaseId = environment.firestoreDatabaseId;
  readonly storagePrefix = environment.storagePrefix;
  readonly region = environment.region;
  readonly milestones = PROJECT_MILESTONES;

  readonly swEnabled = signal<boolean>(Boolean(this.swUpdate?.isEnabled));
  readonly remoteVersion = signal<string>(environment.appVersion);
  readonly remoteNotes = signal<string>('');
  readonly updateAvailable = signal<boolean>(false);
  readonly forceRefresh = signal<boolean>(false);
  readonly checking = signal<boolean>(false);
  readonly lastCheckedAt = signal<Date | null>(null);

  constructor() {
    this.listenToServiceWorker();
    void this.checkForUpdates();

    if (typeof window !== 'undefined') {
      this.document.addEventListener('visibilitychange', () => {
        if (this.document.visibilityState === 'visible') {
          void this.checkForUpdates();
        }
      });
    }
  }

  private listenToServiceWorker(): void {
    if (!this.swUpdate?.isEnabled) {
      return;
    }
    this.swUpdate.versionUpdates.subscribe((event) => {
      if (event.type === 'VERSION_READY') {
        this.updateAvailable.set(true);
        void this.applyUpdateOnce(this.remoteVersion());
      }
    });
  }

  async checkForUpdates(): Promise<void> {
    if (this.checking()) {
      return;
    }
    this.checking.set(true);
    try {
      if (this.swUpdate?.isEnabled) {
        const hasNewSw = await this.swUpdate.checkForUpdate().catch(() => false);
        if (hasNewSw) {
          this.updateAvailable.set(true);
        }
      }

      const response = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (response.ok) {
        const manifest = (await response.json()) as Partial<VersionManifest>;
        if (typeof manifest.version === 'string' && manifest.version.length > 0) {
          this.remoteVersion.set(manifest.version);
          if (typeof manifest.notes === 'string') {
            this.remoteNotes.set(manifest.notes);
          }
          if (this.compareSemver(manifest.version, this.currentVersion) > 0) {
            this.updateAvailable.set(true);
            if (manifest.forceRefresh === true) {
              this.forceRefresh.set(true);
              await this.applyUpdateOnce(manifest.version);
              return;
            }
          }
        }
      }

      // Optional Firestore check (`app_config/public`) — silently skipped if DB/doc not seeded yet.
      try {
        const snap = await getDoc(doc(this.firebase.db, 'app_config', 'public'));
        if (snap.exists()) {
          const data = snap.data();
          const minVersion = typeof data['minVersion'] === 'string' ? data['minVersion'] : null;
          const latestVersion = typeof data['latestVersion'] === 'string' ? data['latestVersion'] : null;
          if (latestVersion && this.compareSemver(latestVersion, this.currentVersion) > 0) {
            this.remoteVersion.set(latestVersion);
            this.updateAvailable.set(true);
          }
          if (minVersion && this.compareSemver(minVersion, this.currentVersion) > 0) {
            this.forceRefresh.set(true);
            this.updateAvailable.set(true);
          }
        }
      } catch {
        // Ignore if Firestore API or public doc is not initialized yet.
      }

      this.lastCheckedAt.set(new Date());
    } finally {
      this.checking.set(false);
    }
  }

  private async applyUpdateOnce(targetVersion: string): Promise<void> {
    const key = 'ma_reloaded_to_version';
    try {
      if (sessionStorage.getItem(key) === targetVersion) {
        return;
      }
      sessionStorage.setItem(key, targetVersion);
    } catch {
      return;
    }
    await this.applyUpdate();
  }

  async applyUpdate(): Promise<void> {
    try {
      if (this.swUpdate?.isEnabled) {
        await this.swUpdate.activateUpdate().catch(() => undefined);
      }
      if (typeof caches !== 'undefined') {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } finally {
      this.document.location.reload();
    }
  }

  private compareSemver(a: string, b: string): number {
    const pa = a.split('.').map((n) => Number.parseInt(n, 10) || 0);
    const pb = b.split('.').map((n) => Number.parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i += 1) {
      const va = pa[i] ?? 0;
      const vb = pb[i] ?? 0;
      if (va > vb) return 1;
      if (va < vb) return -1;
    }
    return 0;
  }
}

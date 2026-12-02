import { Injectable, inject, signal } from '@angular/core';
import {
  DocumentData,
  Firestore,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { FirebaseService } from './firebase.service';

export const SYNCABLE_COLLECTIONS = [
  'app_config',
  'categories',
  'products',
  'courses',
  'course_slots',
  'bookings',
  'orders',
  'gift_cards',
  'promos',
  'fiscal_ledger',
  'newsletter_subscribers',
] as const;

export type SyncableCollection = (typeof SYNCABLE_COLLECTIONS)[number];

export interface CollectionSyncReport {
  readonly collection: SyncableCollection;
  readonly copied: number;
  readonly deleted: number;
  readonly skipped: number;
}

export interface DevSyncResult {
  readonly startedAt: Date;
  readonly completedAt: Date;
  readonly totalCopied: number;
  readonly totalDeleted: number;
  readonly reports: readonly CollectionSyncReport[];
  readonly error?: string;
}

interface BatchWriteOp {
  readonly type: 'set' | 'delete';
  readonly docId: string;
  readonly data?: DocumentData;
}

const MAX_BATCH_OPS = 400;

/**
 * Super-Admin DEV-only service to clone collections from the PROD `(default)` Firestore
 * database into the isolated `mea-astra-dev` Firestore database.
 */
@Injectable({ providedIn: 'root' })
export class DevSyncService {
  private readonly firebase = inject(FirebaseService);
  private readonly auth = inject(AuthService);

  readonly syncing = signal<boolean>(false);
  readonly currentStep = signal<string>('');
  readonly lastResult = signal<DevSyncResult | null>(null);
  readonly lastError = signal<string | null>(null);

  async cloneProdToDev(options: {
    collections: readonly SyncableCollection[];
    mirrorDeleteExtraDevDocs: boolean;
  }): Promise<DevSyncResult> {
    if (environment.envName !== 'DEV' || environment.firestoreDatabaseId !== 'mea-astra-dev') {
      throw new Error('La clonazione PROD -> DEV è consentita esclusivamente in ambiente DEV.');
    }
    if (!this.auth.isSuperAdmin()) {
      throw new Error('Operazione riservata al Super Admin.');
    }
    if (this.syncing()) {
      throw new Error('Sincronizzazione già in corso.');
    }

    const startedAt = new Date();
    this.syncing.set(true);
    this.lastError.set(null);
    this.currentStep.set('Connessione ai database (default) -> mea-astra-dev...');

    const reports: CollectionSyncReport[] = [];
    let totalCopied = 0;
    let totalDeleted = 0;

    try {
      const prodDb = this.firebase.getProdFirestoreForDevClone();
      const devDb = this.firebase.db;

      for (const colName of options.collections) {
        this.currentStep.set(`Lettura PROD: ${colName}...`);
        const prodSnap = await getDocs(collection(prodDb, colName));

        const ops: BatchWriteOp[] = [];
        const prodIds = new Set<string>();
        let skipped = 0;

        for (const docSnap of prodSnap.docs) {
          prodIds.add(docSnap.id);
          if (colName === 'app_config' && docSnap.id === 'system') {
            skipped += 1;
            continue;
          }
          ops.push({ type: 'set', docId: docSnap.id, data: docSnap.data() });
        }

        const copiedCount = ops.length;
        let deletedCount = 0;

        if (options.mirrorDeleteExtraDevDocs) {
          this.currentStep.set(`Verifica mirror DEV: ${colName}...`);
          const devSnap = await getDocs(collection(devDb, colName));
          for (const devDoc of devSnap.docs) {
            if (colName === 'app_config' && devDoc.id === 'system') {
              continue;
            }
            if (!prodIds.has(devDoc.id)) {
              ops.push({ type: 'delete', docId: devDoc.id });
              deletedCount += 1;
            }
          }
        }

        if (ops.length > 0) {
          this.currentStep.set(`Scrittura DEV (${ops.length} op.): ${colName}...`);
          await this.commitInChunks(devDb, colName, ops);
        }

        totalCopied += copiedCount;
        totalDeleted += deletedCount;
        reports.push({
          collection: colName,
          copied: copiedCount,
          deleted: deletedCount,
          skipped,
        });
      }

      this.currentStep.set('Salvataggio audit clonazione su mea-astra-dev...');
      await setDoc(
        doc(devDb, 'app_config', 'system'),
        {
          lastClonedFromProdAt: serverTimestamp(),
          lastClonedBy: this.auth.user()?.email ?? 'unknown',
          lastCloneSummary: reports,
        },
        { merge: true },
      );

      const result: DevSyncResult = {
        startedAt,
        completedAt: new Date(),
        totalCopied,
        totalDeleted,
        reports,
      };
      this.lastResult.set(result);
      this.currentStep.set('Clonazione completata.');
      return result;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Errore imprevisto durante la clonazione.';
      this.lastError.set(message);
      const result: DevSyncResult = {
        startedAt,
        completedAt: new Date(),
        totalCopied,
        totalDeleted,
        reports,
        error: message,
      };
      this.lastResult.set(result);
      return result;
    } finally {
      this.syncing.set(false);
    }
  }

  private async commitInChunks(
    targetDb: Firestore,
    colName: SyncableCollection,
    ops: readonly BatchWriteOp[],
  ): Promise<void> {
    for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
      const slice = ops.slice(i, i + MAX_BATCH_OPS);
      const batch = writeBatch(targetDb);
      for (const op of slice) {
        const ref = doc(targetDb, colName, op.docId);
        if (op.type === 'set' && op.data) {
          batch.set(ref, op.data);
        } else if (op.type === 'delete') {
          batch.delete(ref);
        }
      }
      await batch.commit();
    }
  }
}

import { Injectable } from '@angular/core';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore, initializeFirestore } from 'firebase/firestore';
import { FirebaseStorage, getStorage } from 'firebase/storage';
import { environment } from '../../../environments/environment';

/**
 * Provides isolated Firebase SDK instances targeting either DEV (`mea-astra-dev`)
 * or PROD (`(default)`) within the single `mea-astra` Firebase project.
 */
@Injectable({ providedIn: 'root' })
export class FirebaseService {
  readonly app: FirebaseApp;
  readonly auth: Auth;
  readonly db: Firestore;
  readonly storage: FirebaseStorage;

  constructor() {
    this.app = getApps().length > 0 ? getApp() : initializeApp(environment.firebase);
    this.auth = getAuth(this.app);
    this.db = this.createFirestore(environment.firestoreDatabaseId);
    this.storage = getStorage(this.app);
  }

  private createFirestore(databaseId: string): Firestore {
    try {
      return databaseId === '(default)'
        ? initializeFirestore(this.app, { ignoreUndefinedProperties: true })
        : initializeFirestore(this.app, { ignoreUndefinedProperties: true }, databaseId);
    } catch {
      return databaseId === '(default)'
        ? getFirestore(this.app)
        : getFirestore(this.app, databaseId);
    }
  }

  /**
   * Prefixes any storage relative path with the active environment folder (`dev/` or `prod/`).
   */
  storagePath(relativePath: string): string {
    const clean = relativePath.replace(/^\/+/, '');
    return `${environment.storagePrefix}/${clean}`;
  }

  /**
   * Returns a handle to the `(default)` PROD Firestore database strictly for DEV-only
   * Super Admin `PROD -> DEV` cloning. Throws if invoked outside DEV.
   */
  getProdFirestoreForDevClone(): Firestore {
    if (environment.envName !== 'DEV' || environment.firestoreDatabaseId !== 'mea-astra-dev') {
      throw new Error('getProdFirestoreForDevClone is only permitted in the DEV environment.');
    }
    return this.createFirestore('(default)');
  }
}

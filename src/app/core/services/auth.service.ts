import { Injectable, computed, inject, signal } from '@angular/core';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { FirebaseService } from './firebase.service';

export type StaffRole = 'super_admin' | 'admin' | 'unauthorized' | 'guest';

export const ADMIN_EMAIL = 'mea.astra.ceramic@gmail.com';
export const SUPER_ADMIN_EMAIL = 'giradischi666@gmail.com';

/**
 * Manages Google Authentication and role-based access control for MEA ASTRA staff.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly firebase = inject(FirebaseService);

  readonly user = signal<User | null>(null);
  readonly authReady = signal<boolean>(false);
  readonly authError = signal<string | null>(null);
  readonly busy = signal<boolean>(false);

  private readonly readyPromise: Promise<void>;
  private resolveReady!: () => void;

  readonly role = computed<StaffRole>(() => {
    const current = this.user();
    if (!current) {
      return 'guest';
    }
    const email = (current.email ?? '').toLowerCase();
    if (!current.emailVerified) {
      return 'unauthorized';
    }
    if (email === SUPER_ADMIN_EMAIL) {
      return 'super_admin';
    }
    if (email === ADMIN_EMAIL) {
      return 'admin';
    }
    return 'unauthorized';
  });

  readonly isAdmin = computed<boolean>(() => {
    const r = this.role();
    return r === 'admin' || r === 'super_admin';
  });

  readonly isSuperAdmin = computed<boolean>(() => this.role() === 'super_admin');

  constructor() {
    this.readyPromise = new Promise<void>((resolve) => {
      this.resolveReady = resolve;
    });

    onAuthStateChanged(
      this.firebase.auth,
      (user) => {
        this.user.set(user);
        if (!this.authReady()) {
          this.authReady.set(true);
          this.resolveReady();
        }
      },
      () => {
        this.user.set(null);
        if (!this.authReady()) {
          this.authReady.set(true);
          this.resolveReady();
        }
      },
    );
  }

  waitForAuthReady(): Promise<void> {
    return this.readyPromise;
  }

  async loginWithGoogle(): Promise<boolean> {
    this.authError.set(null);
    this.busy.set(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(this.firebase.auth, provider);
      this.user.set(credential.user);
      if (!this.isAdmin()) {
        this.authError.set('unauthorized_email');
        await signOut(this.firebase.auth);
        this.user.set(null);
        return false;
      }
      return true;
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'auth/popup-closed-by-user') {
        this.authError.set('popup_closed');
      } else if (code === 'auth/operation-not-allowed') {
        this.authError.set('provider_disabled');
      } else {
        this.authError.set('login_failed');
      }
      return false;
    } finally {
      this.busy.set(false);
    }
  }

  async logout(): Promise<void> {
    this.authError.set(null);
    await signOut(this.firebase.auth);
    this.user.set(null);
  }
}

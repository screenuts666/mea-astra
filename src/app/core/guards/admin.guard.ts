import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Protects Backoffice routes so only verified Admin or Super Admin Google accounts enter.
 */
export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.waitForAuthReady();
  return auth.isAdmin() ? true : router.createUrlTree(['/admin/login']);
};

/**
 * Protects Super-Admin-only technical actions and routes.
 */
export const superAdminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.waitForAuthReady();
  return auth.isSuperAdmin() ? true : router.createUrlTree(['/admin']);
};

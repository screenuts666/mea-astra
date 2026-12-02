import type { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'archivio',
    loadComponent: () => import('./pages/archive/archive.page').then((m) => m.ArchivePage),
  },
  {
    path: 'corsi',
    loadComponent: () => import('./pages/courses/courses.page').then((m) => m.CoursesPage),
  },
  {
    path: 'buoni-regalo',
    loadComponent: () => import('./pages/gift-cards/gift-cards.page').then((m) => m.GiftCardsPage),
  },
  {
    path: 'chi-sono',
    loadComponent: () => import('./pages/about/about.page').then((m) => m.AboutPage),
  },
  {
    path: 'missione',
    loadComponent: () => import('./pages/mission/mission.page').then((m) => m.MissionPage),
  },
  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('./pages/privacy-policy/privacy-policy.page').then((m) => m.PrivacyPolicyPage),
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./pages/admin/admin-login/admin-login.page').then((m) => m.AdminLoginPage),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/admin/admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/admin/admin-dashboard/admin-dashboard.page').then(
            (m) => m.AdminDashboardPage,
          ),
      },
      {
        path: 'catalogo',
        loadComponent: () =>
          import('./pages/admin/admin-catalog/admin-catalog.page').then(
            (m) => m.AdminCatalogPage,
          ),
      },
      {
        path: 'ordini',
        loadComponent: () =>
          import('./pages/admin/admin-orders/admin-orders.page').then(
            (m) => m.AdminOrdersPage,
          ),
      },
      {
        path: 'corsi',
        loadComponent: () =>
          import('./pages/admin/admin-courses/admin-courses.page').then(
            (m) => m.AdminCoursesPage,
          ),
      },
      {
        path: 'promo-regali',
        loadComponent: () =>
          import('./pages/admin/admin-promos-gifts/admin-promos-gifts.page').then(
            (m) => m.AdminPromosGiftsPage,
          ),
      },
      {
        path: 'marketing-fiscale',
        loadComponent: () =>
          import('./pages/admin/admin-marketing-fiscal/admin-marketing-fiscal.page').then(
            (m) => m.AdminMarketingFiscalPage,
          ),
      },
      {
        path: 'sistema',
        loadComponent: () =>
          import('./pages/admin/admin-system/admin-system.page').then((m) => m.AdminSystemPage),
      },
    ],
  },
  {
    path: 'home',
    redirectTo: '',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '',
  },
];

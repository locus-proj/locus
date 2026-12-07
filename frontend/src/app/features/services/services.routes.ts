import { Routes } from '@angular/router';

export const SERVICES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/services-page/services-page.component').then(
        (m) => m.ServicesPageComponent
      ),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/clinic-detail-page/clinic-detail-page.component').then(
        (m) => m.ClinicDetailPageComponent
      ),
  },
];

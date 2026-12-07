import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'moderacao' },
      {
        path: 'moderacao',
        title: 'Moderação | Locus',
        loadComponent: () => import('./moderation.component').then((m) => m.ModerationComponent),
      },
      {
        path: 'catalogo',
        title: 'Catálogo | Locus',
        loadComponent: () => import('./catalog.component').then((m) => m.CatalogComponent),
      },
      {
        path: 'agenda',
        title: 'Agenda | Locus',
        loadComponent: () => import('./schedule.component').then((m) => m.ScheduleComponent),
      },
    ],
  },
];

import { Routes } from '@angular/router';
import { staffGuard } from '../../core/staff.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'painel' },
      {
        path: 'painel',
        title: 'Painel de agendamentos | Locus',
        canActivate: [staffGuard],
        loadComponent: () => import('./panel.component').then((m) => m.PanelComponent),
      },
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

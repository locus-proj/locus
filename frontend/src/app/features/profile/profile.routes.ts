import { Routes } from '@angular/router';

export const PROFILE_ROUTES: Routes = [
  {
    path: 'editar',
    title: 'Editar Perfil | Locus',
    loadComponent: () =>
      import('./pages/edit-profile-page/edit-profile-page.component').then(
        (m) => m.EditProfilePageComponent,
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('./pages/profile-page/profile-page.component').then(
        (m) => m.ProfilePageComponent
      ),
  },
];

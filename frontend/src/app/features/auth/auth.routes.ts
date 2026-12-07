import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./register/register-page.component').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'alterar-senha',
    loadComponent: () =>
      import('./password-recovery/forgot-password-page.component').then(
        (m) => m.ForgotPasswordPageComponent
      ),
  },
  {
    path: 'verificar-email',
    loadComponent: () =>
      import('./password-recovery/verify-email-page.component').then(
        (m) => m.VerifyEmailPageComponent
      ),
  },
  {
    path: 'nova-senha',
    loadComponent: () =>
      import('./password-recovery/new-password-page.component').then(
        (m) => m.NewPasswordPageComponent
      ),
  },
  {
    path: 'senha-alterada',
    loadComponent: () =>
      import('./password-recovery/password-changed-page.component').then(
        (m) => m.PasswordChangedPageComponent
      ),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];

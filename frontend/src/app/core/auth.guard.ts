import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Exige login; redireciona para /auth/login guardando a página de retorno. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toLogin = () => router.createUrlTree(['/auth/login'], { queryParams: { retorno: state.url } });
  if (!auth.isLoggedIn()) return toLogin();
  if (!auth.currentUser()) {
    try {
      await auth.refreshMe();
    } catch {
      return toLogin();
    }
  }
  return true;
};

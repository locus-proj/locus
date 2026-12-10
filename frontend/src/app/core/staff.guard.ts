import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Exige login com perfil de equipe (GESTOR, PROFISSIONAL ou ADMIN). */
export const staffGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toLogin = () => router.createUrlTree(['/auth/login'], { queryParams: { retorno: state.url } });
  if (!auth.isLoggedIn()) return toLogin();
  let user = auth.currentUser();
  if (!user) {
    try {
      user = await auth.refreshMe();
    } catch {
      return toLogin();
    }
  }
  return ['GESTOR', 'PROFISSIONAL', 'ADMIN'].includes(user.perfil) ? true : router.createUrlTree(['/perfil']);
};

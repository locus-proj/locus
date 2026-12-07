import { Service, computed, inject } from '@angular/core';
import { User } from '../shared/models/user.model';
import { Perfil } from './api.models';
import { AuthService } from './auth.service';

export type EditableProfile = Pick<User, 'name' | 'email' | 'phone' | 'avatarUrl'>;

const ROLE: Record<Perfil, User['role']> = {
  USUARIO: 'CLIENT',
  PROFISSIONAL: 'STUDENT',
  GESTOR: 'SUPERVISOR',
  ADMIN: 'ADMIN',
};

const AVATAR_KEY = 'locus.avatar';

/**
 * Perfil do usuário logado no formato usado pelas telas.
 * Mantém o nome histórico, mas os dados agora vêm da API via AuthService.
 */
@Service()
export class DemoProfileService {
  private readonly auth = inject(AuthService);

  readonly user = computed<User>(() => {
    const u = this.auth.currentUser();
    if (!u) return { id: '', name: '', email: '', role: 'CLIENT' };
    return {
      id: String(u.id),
      name: u.nome,
      email: u.email,
      role: ROLE[u.perfil],
      phone: u.telefone ?? undefined,
      avatarUrl: localStorage.getItem(`${AVATAR_KEY}.${u.id}`) ?? undefined,
    };
  });

  readonly previewSignedIn = computed(() => !!this.auth.currentUser());

  /** Salva nome e telefone na API; a foto fica só neste navegador (a API não armazena fotos). */
  async update(changes: EditableProfile): Promise<void> {
    const saved = await this.auth.updateProfile(changes.name, changes.phone ?? '');
    if (changes.avatarUrl) localStorage.setItem(`${AVATAR_KEY}.${saved.id}`, changes.avatarUrl);
  }
}

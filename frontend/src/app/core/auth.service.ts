import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { TipoUsuario, TokenResponse, UsuarioResponse } from './api.models';

const TOKEN_KEY = 'locus.token';
const EXP_KEY = 'locus.tokenExp';

/** Sessão do usuário: login, cadastro, token JWT e dados do usuário logado. */
@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly api = `${environment.apiUrl}/auth`;

  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  readonly currentUser = signal<UsuarioResponse | null>(null);
  readonly isLoggedIn = computed(() => !!this.tokenSignal());

  constructor() {
    if (this.tokenSignal()) {
      // Adiado: chamar a API dentro do construtor faz o interceptor injetar este serviço
      // enquanto ele ainda está sendo criado (dependência circular), e a sessão era apagada.
      // Token inválido (401) já encerra a sessão pelo interceptor.
      queueMicrotask(() => void this.refreshMe().catch(() => undefined));
    }
  }

  token(): string | null {
    return this.tokenSignal();
  }

  async login(email: string, senha: string): Promise<UsuarioResponse> {
    const res = await firstValueFrom(
      this.http.post<TokenResponse>(`${this.api}/login`, { email, senha }),
    );
    return this.startSession(res);
  }

  async register(data: {
    nome: string;
    email: string;
    senha: string;
    telefone?: string;
    tipoUsuario?: TipoUsuario;
  }): Promise<UsuarioResponse> {
    const res = await firstValueFrom(
      this.http.post<TokenResponse>(`${this.api}/cadastro`, {
        ...data,
        tipoUsuario: data.tipoUsuario ?? 'COMUNIDADE',
        aceiteTermos: true,
      }),
    );
    return this.startSession(res);
  }

  forgotPassword(email: string): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${this.api}/esqueci-senha`, { email }));
  }

  resetPassword(token: string, novaSenha: string): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${this.api}/redefinir-senha`, { token, novaSenha }),
    );
  }

  async refreshMe(): Promise<UsuarioResponse> {
    const user = await firstValueFrom(this.http.get<UsuarioResponse>(`${this.api}/me`));
    this.currentUser.set(user);
    return user;
  }

  async updateProfile(nome: string, telefone: string): Promise<UsuarioResponse> {
    const tipoUsuario = this.currentUser()?.tipoUsuario ?? 'COMUNIDADE';
    const user = await firstValueFrom(
      this.http.put<UsuarioResponse>(`${environment.apiUrl}/usuarios/me`, {
        nome,
        telefone,
        tipoUsuario,
      }),
    );
    this.currentUser.set(user);
    return user;
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXP_KEY);
    this.tokenSignal.set(null);
    this.currentUser.set(null);
    if (redirect) void this.router.navigate(['/']);
  }

  private startSession(res: TokenResponse): UsuarioResponse {
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(EXP_KEY, String(Date.now() + res.expiraEmSegundos * 1000));
    this.tokenSignal.set(res.accessToken);
    this.currentUser.set(res.usuario);
    return res.usuario;
  }

  private readStoredToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    const token = localStorage.getItem(TOKEN_KEY);
    const exp = Number(localStorage.getItem(EXP_KEY) ?? 0);
    if (!token || (exp && Date.now() > exp)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(EXP_KEY);
      return null;
    }
    return token;
  }
}

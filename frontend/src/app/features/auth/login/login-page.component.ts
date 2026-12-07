import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../core/api.models';
import { AuthService } from '../../../core/auth.service';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-login-page',
  imports: [FormsModule, RouterLink, LogoComponent, ButtonComponent],
  template: `
    <div class="auth-card" role="region" aria-labelledby="login-title">
      <!-- Logo Locus -->
      <div class="auth-card__logo">
        <a routerLink="/" aria-label="Locus, página inicial">
          <app-logo size="md" />
        </a>
      </div>

      <h1 id="login-title" class="auth-card__title">Bem-vindo de volta</h1>

      <!-- Formulário de Login -->
      <form class="auth-form" (ngSubmit)="handleLogin()" novalidate>
        <!-- Campo E-mail -->
        <div class="form-group" [class.form-group--error]="emailError()">
          <label for="login-email" class="form-label">E-mail</label>
          <div class="input-wrapper">
            <svg class="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect width="20" height="16" x="2" y="4" rx="2"></rect>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
            </svg>
            <input
              #emailField
              id="login-email"
              [attr.aria-invalid]="emailError() ? 'true' : null"
              [attr.aria-describedby]="emailError() ? 'login-email-error' : null"
              type="email"
              name="email"
              [(ngModel)]="email"
              (input)="clearErrors()"
              placeholder="Digite seu e-mail"
              autocomplete="email"
              required
            />
          </div>
          @if (emailError()) {
            <span id="login-email-error" class="field-error" role="alert">{{ emailError() }}</span>
          }
        </div>

        <!-- Campo Senha -->
        <div class="form-group" [class.form-group--error]="passwordError()">
          <label for="login-password" class="form-label">Senha</label>
          <div class="input-wrapper">
            <svg class="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <input
              #passwordField
              id="login-password"
              [attr.aria-invalid]="passwordError() ? 'true' : null"
              [attr.aria-describedby]="passwordError() ? 'login-password-error' : null"
              type="password"
              name="password"
              [(ngModel)]="password"
              (input)="clearErrors()"
              placeholder="Digite sua senha"
              autocomplete="current-password"
              required
            />
          </div>
          @if (passwordError()) {
            <span id="login-password-error" class="field-error" role="alert">{{ passwordError() }}</span>
          }
        </div>

        <!-- Linha: Lembrar dados e Esqueci minha senha -->
        <div class="form-options">
          <label class="remember-checkbox">
            <input type="checkbox" disabled />
             <span>Salvar meus dados (indisponível)</span>
          </label>
          <a routerLink="/auth/alterar-senha" class="forgot-link">Esqueci minha senha</a>
        </div>

        <!-- Feedback de demonstração -->
        @if (feedbackMessage()) {
          <div class="feedback-banner" role="status">
            {{ feedbackMessage() }}
          </div>
        }

        <!-- Botão Entrar -->
        <div class="form-action">
          <app-button
            type="submit"
            variant="primary"
            size="lg"
            [fullWidth]="true"
          >
            Entrar
          </app-button>
        </div>

        <!-- Divisor OU -->
        <div class="form-divider" aria-hidden="true">
          <span>ou</span>
        </div>

        <!-- Botão Google (Demonstrativo) -->
        <div class="google-action">
          <app-button
            type="button"
            variant="neutral"
            size="lg"
            [fullWidth]="true"
            (clicked)="handleGoogleLogin()"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17Z"></path>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24Z"></path>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.97 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"></path>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"></path>
            </svg>
            Entrar com Google
          </app-button>
        </div>

        <!-- Rodapé do Card: Link para Cadastro -->
        <div class="auth-card__footer">
          <span>Não tem uma conta?</span>
          <a routerLink="/auth/cadastro" class="signup-link">Cadastre-se</a>
        </div>
      </form>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      justify-content: center;
      align-items: center;
      flex: 1;
      width: 100%;
      min-height: 100vh;
      padding: 40px 16px;
      background: radial-gradient(
        circle at 20% 20%,
        rgba(26, 36, 24, 0.6) 0%,
        rgba(18, 20, 20, 0.95) 50%,
        rgba(13, 16, 15, 1) 100%
      );
    }

    .auth-card {
      width: 100%;
      max-width: 440px;
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252525);
      border-radius: 20px;
      padding: 40px 36px;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);

      &__logo {
        display: flex;
        justify-content: center;
        margin-bottom: 24px;

        a {
          text-decoration: none;
        }
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        text-align: center;
        margin: 0 0 32px;
      }

      &__footer {
        display: flex;
        justify-content: center;
        gap: 6px;
        margin-top: 28px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-subtitle-grey, #b5b5b5);

        .signup-link {
          color: var(--color-main-green, #94fb6c);
          font-weight: 600;
          text-decoration: none;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-action,
    .google-action {
      width: 100%;
      display: block;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .form-label {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--color-subtitle-grey, #b5b5b5);
      }

      .input-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;
        background-color: transparent;
        border-bottom: 1px solid var(--color-border-subtle, #252525);
        padding: 8px 0;
        transition: border-color 0.2s;

        &:focus-within {
          border-bottom-color: var(--color-main-green, #94fb6c);
        }
      }

      .input-icon {
        color: var(--color-subtitle-grey, #b5b5b5);
        flex-shrink: 0;
      }

      input {
        width: 100%;
        background: transparent;
        border: none;
        outline: none;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.9375rem;
        color: var(--color-main-white, #f1f1f1);

        &::placeholder {
          color: rgba(181, 181, 181, 0.45);
        }
      }

      &--error {
        .form-label {
          color: var(--color-status-error, #ff6b6b);
        }

        .input-wrapper {
          border-bottom-color: var(--color-status-error, #ff6b6b);
        }

        .input-icon {
          color: var(--color-status-error, #ff6b6b);
        }
      }

      .field-error {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        color: var(--color-status-error-text, #ff8a80);
        margin-top: 2px;
      }
    }

    .form-options {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.8125rem;

      .remember-checkbox {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--color-subtitle-grey, #b5b5b5);
        cursor: pointer;

        input[type='checkbox'] {
          accent-color: var(--color-main-green, #94fb6c);
        }
      }

      .forgot-link {
        color: var(--color-subtitle-grey, #b5b5b5);
        text-decoration: none;

        &:hover {
          color: var(--color-main-white, #f1f1f1);
          text-decoration: underline;
        }
      }
    }

    .form-action {
      margin-top: 8px;
    }

    .form-divider {
      display: flex;
      align-items: center;
      text-align: center;
      margin: 8px 0;

      &::before,
      &::after {
        content: '';
        flex: 1;
        border-bottom: 1px solid var(--color-border-subtle, #252525);
      }

      span {
        padding: 0 12px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        text-transform: uppercase;
        color: var(--color-subtitle-grey, #b5b5b5);
        opacity: 0.7;
      }
    }

    .feedback-banner {
      padding: 10px 14px;
      border-radius: 8px;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.8125rem;
      background-color: rgba(148, 251, 108, 0.1);
      border: 1px solid var(--color-main-green, #94fb6c);
      color: var(--color-main-green, #94fb6c);
      text-align: center;
    }

    @media (max-width: 480px) {
      .auth-card {
        padding: 32px 20px;
        border-radius: 16px;
      }
    }
  `,
})
export class LoginPageComponent {
  private readonly emailField = viewChild.required<ElementRef<HTMLInputElement>>('emailField');
  private readonly passwordField = viewChild.required<ElementRef<HTMLInputElement>>('passwordField');
  email = signal('');
  password = signal('');

  emailError = signal<string | null>(null);
  passwordError = signal<string | null>(null);
  feedbackMessage = signal<string | null>(null);

  clearErrors(): void {
    this.emailError.set(null);
    this.passwordError.set(null);
  }

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly submitting = signal(false);

  async handleLogin(): Promise<void> {
    if (this.submitting()) return;
    this.feedbackMessage.set(null);
    this.clearErrors();
    let hasError = false;

    const emailVal = this.email().trim();
    if (!emailVal) {
      this.emailError.set('Informe seu e-mail cadastrado');
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      this.emailError.set('Formato de e-mail inválido');
      hasError = true;
    }

    if (!this.password()) {
      this.passwordError.set('Digite sua senha');
      hasError = true;
    } else if (this.password().length < 6) {
      this.passwordError.set('A senha deve ter pelo menos 6 caracteres');
      hasError = true;
    }

    if (hasError) {
      const field = this.emailError() ? this.emailField() : this.passwordField();
      field.nativeElement.focus();
      return;
    }

    this.submitting.set(true);
    try {
      await this.auth.login(emailVal, this.password());
      const back = this.route.snapshot.queryParamMap.get('retorno');
      void this.router.navigateByUrl(back?.startsWith('/') ? back : '/perfil');
    } catch (error) {
      this.feedbackMessage.set(apiErrorMessage(error, 'E-mail ou senha inválidos.'));
    } finally {
      this.submitting.set(false);
    }
  }

  handleGoogleLogin(): void {
    this.feedbackMessage.set('Login com Google ainda não está disponível. Use e-mail e senha.');
  }
}

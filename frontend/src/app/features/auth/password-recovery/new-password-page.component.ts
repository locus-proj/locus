import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../core/api.models';
import { AuthService } from '../../../core/auth.service';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-new-password-page',
  imports: [FormsModule, RouterLink, LogoComponent, ButtonComponent],
  template: `
    <div class="split-auth">
      <!-- Coluna Esquerda: Painel Institucional (Figma #496:199) -->
      <div class="split-auth__hero">
        <div class="split-auth__brand">
          <a class="mobile-back" routerLink="/auth/verificar-email" aria-label="Voltar à etapa anterior">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </a>
          <a routerLink="/" aria-label="Locus, página inicial">
            <app-logo size="md" />
          </a>
        </div>

        <div class="split-auth__hero-content">
          <p class="split-auth__hero-title">
            Seu acesso ao cuidado continua aqui.
          </p>
          <p class="split-auth__hero-desc">
            Esta etapa demonstra a escolha de uma nova senha.
          </p>
        </div>
      </div>

      <!-- Coluna Direita: Formulário de Nova Senha -->
      <div class="split-auth__form-panel">
        <div class="form-container">
          <h1 class="form-title">Crie uma nova senha</h1>
          <p class="form-subtitle">
            Teste os requisitos da senha. Nenhuma credencial será alterada.
          </p>

          <form (ngSubmit)="handleSubmit()" class="auth-form" novalidate>
            <!-- Campo: Nova Senha -->
            <div class="form-group" [class.form-group--error]="passwordError()">
              <label for="new-password" class="form-label">Nova senha</label>
              <div class="input-box">
                <input
                  #passwordField
                  id="new-password"
                  [attr.aria-invalid]="passwordError() ? 'true' : null"
                  [attr.aria-describedby]="passwordError() ? 'password-requirements new-password-error' : 'password-requirements'"
                  [type]="showPassword() ? 'text' : 'password'"
                  [(ngModel)]="newPassword"
                  name="newPassword"
                  (input)="clearErrors()"
                  placeholder="Digite sua nova senha"
                  autocomplete="new-password"
                  required
                />
                <button
                  type="button"
                  class="visibility-toggle"
                  (click)="togglePasswordVisibility()"
                  [attr.aria-label]="showPassword() ? 'Ocultar senha' : 'Exibir senha'"
                >
                  @if (showPassword()) {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  } @else {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  }
                </button>
              </div>

              <!-- Indicador Visual de Segurança (3 segmentos) -->
              <div class="strength-meter" aria-hidden="true">
                <span class="meter-bar" [class.meter-bar--active]="strengthScore() >= 1" [class.meter-bar--weak]="strengthScore() === 1" [class.meter-bar--medium]="strengthScore() === 2" [class.meter-bar--strong]="strengthScore() >= 3"></span>
                <span class="meter-bar" [class.meter-bar--active]="strengthScore() >= 2" [class.meter-bar--medium]="strengthScore() === 2" [class.meter-bar--strong]="strengthScore() >= 3"></span>
                <span class="meter-bar" [class.meter-bar--active]="strengthScore() >= 3" [class.meter-bar--strong]="strengthScore() >= 3"></span>
              </div>

              <!-- Requisitos de Senha (Figma) -->
              <ul id="password-requirements" class="requirements-list" role="list">
                <li [class.requirement--met]="hasMinLength()">
                  <span class="bullet" aria-hidden="true"></span>
                  <span>Mínimo de 8 caracteres</span>
                </li>
                <li [class.requirement--met]="hasLettersAndNumbers()">
                  <span class="bullet" aria-hidden="true"></span>
                  <span>Letras e números</span>
                </li>
                <li [class.requirement--met]="hasSymbol()">
                  <span class="bullet" aria-hidden="true"></span>
                  <span>Um símbolo (recomendado)</span>
                </li>
              </ul>

              @if (passwordError()) {
                <span id="new-password-error" class="field-error" role="alert">{{ passwordError() }}</span>
              }
            </div>

            <!-- Campo: Confirmar Nova Senha -->
            <div class="form-group" [class.form-group--error]="confirmError()">
              <label for="confirm-password" class="form-label">Confirmar nova senha</label>
              <div class="input-box">
                <input
                  #confirmField
                  id="confirm-password"
                  [attr.aria-invalid]="confirmError() ? 'true' : null"
                  [attr.aria-describedby]="confirmError() ? 'confirm-password-error' : null"
                  type="password"
                  [(ngModel)]="confirmPassword"
                  name="confirmPassword"
                  (input)="clearErrors()"
                  placeholder="Repita a senha"
                  autocomplete="new-password"
                  required
                />
              </div>
              @if (confirmError()) {
                <span id="confirm-password-error" class="field-error" role="alert">{{ confirmError() }}</span>
              }
            </div>

            <!-- Botão Salvar Nova Senha (Full Width) -->
            <div class="form-action">
              <app-button
                type="submit"
                variant="primary"
                size="lg"
                [fullWidth]="true"
              >
                Salvar nova senha
              </app-button>
            </div>
          </form>
        </div>
      </div>
      <div class="split-auth__support">
        <span>Precisa de ajuda?</span>
        <a routerLink="/suporte" class="support-link">Falar com o suporte</a>
      </div>
    </div>
  `,
  styleUrl: './recovery-responsive.scss',
  styles: `
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
    }

    .split-auth {
      display: grid;
      grid-template-columns: 42% 58%;
      width: 100%;
      min-height: 100vh;
      background-color: var(--color-bg-primary, #121414);

      &__hero {
        padding: 64px 56px;
        background: radial-gradient(
          circle at 15% 20%,
          rgba(29, 43, 26, 0.95) 0%,
          rgba(18, 20, 20, 0.98) 65%,
          rgba(13, 16, 15, 1) 100%
        );
        border-right: 1px solid rgba(255, 255, 255, 0.05);
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        &-title {
          font-family: var(--font-primary, 'Sora', sans-serif);
          font-size: 2.25rem;
          font-weight: 600;
          line-height: 1.25;
          color: var(--color-main-white, #f1f1f1);
          margin: 0 0 16px;
        }

        &-desc {
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 1rem;
          line-height: 1.6;
          color: var(--color-subtitle-grey, #b5b5b5);
          margin: 0;
        }
      }

      &__support {
        display: flex;
        gap: 8px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-subtitle-grey, #b5b5b5);

        .support-link {
          color: var(--color-main-green, #94fb6c);
          font-weight: 600;
          text-decoration: none;

          &:hover {
            text-decoration: underline;
          }
        }
      }

      &__form-panel {
        padding: 64px 56px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--color-bg-primary, #121414);
      }
    }

    .form-container {
      width: 100%;
      max-width: 480px;
    }

    .form-title {
      font-family: var(--font-primary, 'Sora', sans-serif);
      font-size: 2.25rem;
      font-weight: 600;
      color: var(--color-main-white, #f1f1f1);
      margin: 0 0 16px;
    }

    .form-subtitle {
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 1rem;
      line-height: 1.6;
      color: var(--color-subtitle-grey, #b5b5b5);
      margin: 0 0 32px;

      strong {
        color: var(--color-main-white, #f1f1f1);
      }
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .form-label {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--color-main-white, #f1f1f1);
      }

      .input-box {
        display: flex;
        align-items: center;
        background-color: var(--color-bg-input, #0d0f0f);
        border: 1px solid var(--color-border-subtle, #252525);
        border-radius: 12px;
        padding: 0 16px;
        height: 52px;
        transition: border-color 0.2s;

        &:focus-within {
          border-color: var(--color-main-green, #94fb6c);
        }

        input {
          flex: 1;
          height: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: var(--color-main-white, #f1f1f1);
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.9375rem;

          &::placeholder {
            color: rgba(181, 181, 181, 0.45);
          }
        }

        .visibility-toggle {
          background: transparent;
          border: none;
          color: var(--color-subtitle-grey, #b5b5b5);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;

          &:hover {
            color: var(--color-main-white, #f1f1f1);
          }
        }
      }

      &--error {
        .form-label {
          color: var(--color-status-error, #ff6b6b);
        }

        .input-box {
          border-color: var(--color-status-error, #ff6b6b);
        }
      }

      .field-error {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        color: var(--color-status-error-text, #ff8a80);
      }
    }

    .strength-meter {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 4px;

      .meter-bar {
        height: 4px;
        border-radius: 2px;
        background-color: #252828;
        transition: background-color 0.25s ease;

        &--weak {
          background-color: var(--color-status-error, #ff6b6b);
        }

        &--medium {
          background-color: #f59e0b;
        }

        &--strong {
          background-color: var(--color-main-green, #94fb6c);
        }
      }
    }

    .requirements-list {
      list-style: none;
      padding: 0;
      margin: 8px 0 0;
      display: flex;
      flex-direction: column;
      gap: 6px;

      li {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        color: var(--color-subtitle-grey, #b5b5b5);
        transition: color 0.2s;

        .bullet {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          border: 1.5px solid var(--color-subtitle-grey, #b5b5b5);
          display: inline-block;
          transition: all 0.2s;
        }

        &.requirement--met {
          color: var(--color-main-white, #f1f1f1);

          .bullet {
            border-color: var(--color-main-green, #94fb6c);
            background-color: var(--color-main-green, #94fb6c);
          }
        }
      }
    }

    .form-action {
      width: 100%;
      margin-top: 8px;
    }

    @media (max-width: 900px) {
      .split-auth {
        grid-template-columns: 1fr;

        &__hero {
          padding: 36px 24px;
        }

        &__form-panel {
          padding: 36px 24px;
        }
      }
    }
  `,
})
export class NewPasswordPageComponent {
  private readonly passwordField = viewChild.required<ElementRef<HTMLInputElement>>('passwordField');
  private readonly confirmField = viewChild.required<ElementRef<HTMLInputElement>>('confirmField');
  private readonly router = inject(Router);


  newPassword = signal('');
  confirmPassword = signal('');
  showPassword = signal(false);

  passwordError = signal<string | null>(null);
  confirmError = signal<string | null>(null);

  hasMinLength = computed(() => this.newPassword().length >= 8);
  hasLettersAndNumbers = computed(() => {
    const pwd = this.newPassword();
    return /[a-zA-Z]/.test(pwd) && /[0-9]/.test(pwd);
  });
  hasSymbol = computed(() => {
    const pwd = this.newPassword();
    return /[^a-zA-Z0-9]/.test(pwd);
  });

  strengthScore = computed(() => {
    let score = 0;
    if (this.hasMinLength()) score++;
    if (this.hasLettersAndNumbers()) score++;
    if (this.hasSymbol()) score++;
    return score;
  });

  isFormValid = computed(() => {
    return (
      this.hasMinLength() &&
      this.hasLettersAndNumbers() &&
      this.confirmPassword().length > 0 &&
      this.newPassword() === this.confirmPassword()
    );
  });

  togglePasswordVisibility(): void {
    this.showPassword.update((val) => !val);
  }

  clearErrors(): void {
    this.passwordError.set(null);
    this.confirmError.set(null);
  }

  private readonly auth = inject(AuthService);
  private readonly resetToken = inject(ActivatedRoute).snapshot.queryParamMap.get('token');
  readonly submitting = signal(false);

  async handleSubmit(): Promise<void> {
    if (this.submitting()) return;
    if (!this.isFormValid()) {
      if (!this.hasMinLength() || !this.hasLettersAndNumbers()) {
        this.passwordError.set('A senha deve atender aos requisitos mínimos');
        this.passwordField().nativeElement.focus();
      } else {
        this.confirmError.set('As senhas não coincidem');
        this.confirmField().nativeElement.focus();
      }
      return;
    }

    if (!this.resetToken) {
      this.passwordError.set('Link inválido. Abra o link enviado para o seu e-mail.');
      return;
    }

    this.submitting.set(true);
    try {
      await this.auth.resetPassword(this.resetToken, this.newPassword());
      this.newPassword.set('');
      this.confirmPassword.set('');
      void this.router.navigate(['/auth/senha-alterada']);
    } catch (error) {
      this.passwordError.set(apiErrorMessage(error, 'Link expirado ou inválido. Solicite um novo.'));
      this.passwordField().nativeElement.focus();
    } finally {
      this.submitting.set(false);
    }
  }
}

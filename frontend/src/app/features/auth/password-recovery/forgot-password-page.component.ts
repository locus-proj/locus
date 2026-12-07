import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth.service';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-forgot-password-page',
  imports: [FormsModule, RouterLink, LogoComponent, ButtonComponent],
  template: `
    <div class="split-auth">
      <!-- Coluna Esquerda: Hero Informativo (Figma #472:689) -->
      <div class="split-auth__hero">
        <div class="split-auth__brand">
          <a class="mobile-back" routerLink="/auth/login" aria-label="Voltar à etapa anterior">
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
            Recupere o acesso à sua conta e continue acompanhando seus agendamentos.
          </p>
        </div>
      </div>

      <!-- Coluna Direita: Formulário -->
      <div class="split-auth__form-panel">
        <div class="form-container">
          <h1 class="form-title">Alterar senha</h1>
          <p class="form-subtitle">
            Informe um e-mail para visualizar o fluxo de recuperação por link. Nenhuma mensagem será enviada nesta demonstração.
          </p>

          <form (ngSubmit)="handleSubmit()" class="auth-form" novalidate>
            <div class="form-group" [class.form-group--error]="emailError()">
              <label for="recovery-email" class="form-label">E-mail cadastrado</label>
              <div class="input-box">
                <input
                  #emailField
                  id="recovery-email"
                  [attr.aria-invalid]="emailError() ? 'true' : null"
                  [attr.aria-describedby]="emailError() ? 'recovery-email-error' : null"
                  type="email"
                  [(ngModel)]="email"
                  name="email"
                  (input)="emailError.set(null)"
                  placeholder="Digite seu e-mail"
                  autocomplete="email"
                  required
                />
              </div>
              @if (emailError()) {
                <span id="recovery-email-error" class="field-error" role="alert">{{ emailError() }}</span>
              }
            </div>

            <div class="actions-group">
              <app-button
                type="submit"
                variant="primary"
                size="lg"
              >
                Visualizar próxima etapa
              </app-button>

              <app-button
                type="button"
                variant="neutral"
                size="lg"
                (clicked)="handleCancel()"
              >
                Cancelar
              </app-button>
            </div>

            <!-- Caixa Informativa de Ajuda -->
            <div class="info-callout" role="note">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              <p>
                O envio e a validade do link dependem da integração com o servidor.
              </p>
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
      max-width: 460px;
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
        background-color: var(--color-bg-input, #0d0f0f);
        border: 1px solid var(--color-border-subtle, #252525);
        border-radius: 12px;
        padding: 14px 16px;
        transition: border-color 0.2s;

        &:focus-within {
          border-color: var(--color-main-green, #94fb6c);
        }

        input {
          width: 100%;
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

    .actions-group {
      display: flex;
      gap: 12px;
      align-items: center;
      margin-top: 8px;
    }

    .info-callout {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252525);
      border-radius: 12px;
      padding: 16px;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.875rem;
      color: var(--color-subtitle-grey, #b5b5b5);
      line-height: 1.5;
      margin-top: 8px;

      svg {
        flex-shrink: 0;
        margin-top: 2px;
        color: var(--color-subtitle-grey, #b5b5b5);
      }

      p {
        margin: 0;
      }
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

      .actions-group {
        flex-direction: column;
        width: 100%;

        app-button {
          width: 100%;
        }
      }
    }
  `,
})
export class ForgotPasswordPageComponent {
  private readonly emailField = viewChild.required<ElementRef<HTMLInputElement>>('emailField');
  private readonly router = inject(Router);

  email = signal('');
  emailError = signal<string | null>(null);

  private readonly auth = inject(AuthService);

  async handleSubmit(): Promise<void> {
    const val = this.email().trim();
    if (!val) {
      this.emailError.set('Informe o e-mail cadastrado');
      this.emailField().nativeElement.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      this.emailError.set('Formato de e-mail inválido');
      this.emailField().nativeElement.focus();
      return;
    }

    // A API responde sempre 204 (não revela se o e-mail existe).
    try {
      await this.auth.forgotPassword(val);
    } catch {
      /* segue para a tela de verificação mesmo assim */
    }
    void this.router.navigate(['/auth/verificar-email']);
  }

  handleCancel(): void {
    this.router.navigate(['/auth/login']);
  }
}

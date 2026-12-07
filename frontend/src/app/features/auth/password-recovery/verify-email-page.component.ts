import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-verify-email-page',
  imports: [RouterLink, LogoComponent, ButtonComponent],
  template: `
    <div class="split-auth">
      <!-- Coluna Esquerda: Painel Institucional (Figma #494:166) -->
      <div class="split-auth__hero">
        <div class="split-auth__brand">
          <a class="mobile-back" routerLink="/auth/alterar-senha" aria-label="Voltar à etapa anterior">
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

      <!-- Coluna Direita: Conteúdo de Verificação -->
      <div class="split-auth__content-panel">
        <div class="content-container">
          <h1 class="content-title">Verifique seu e-mail</h1>
          <p class="content-subtitle">
            Em um fluxo integrado, você receberia um link de redefinição. Nesta demonstração, nenhum e-mail foi enviado.
          </p>

          <!-- Ações Principais -->
          <div class="actions-group">
            <app-button
              type="button"
              variant="primary"
              size="lg"
              (clicked)="handleOpenEmail()"
            >
              Abrir meu e-mail
            </app-button>

            <app-button
              type="button"
              variant="neutral"
              size="lg"
              (clicked)="handleResend()"
            >
              Reenviar
            </app-button>
          </div>

          <!-- Mensagem de Demonstração / Feedback -->
          @if (feedback()) {
            <div class="feedback-banner" role="status">
              {{ feedback() }}
            </div>
          }

          <!-- Acesso demonstrativo para preview da tela seguinte -->
          <div class="demo-access">
            <a
              [routerLink]="['/auth/nova-senha']"
              class="demo-link"
            >
              Visualizar a tela de nova senha &rarr;
            </a>
          </div>

          <!-- Caixa Informativa de Ajuda (Figma) -->
          <div class="info-callout" role="note">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            <p>
              Errou o endereço?
              <a routerLink="/auth/alterar-senha" class="callout-link">Usar outro e-mail</a>
              para reiniciar a demonstração.
            </p>
          </div>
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

      &__content-panel {
        padding: 64px 56px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--color-bg-primary, #121414);
      }
    }

    .content-container {
      width: 100%;
      max-width: 480px;
    }

    .content-title {
      font-family: var(--font-primary, 'Sora', sans-serif);
      font-size: 2.25rem;
      font-weight: 600;
      color: var(--color-main-white, #f1f1f1);
      margin: 0 0 16px;
    }

    .content-subtitle {
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 1rem;
      line-height: 1.6;
      color: var(--color-subtitle-grey, #b5b5b5);
      margin: 0 0 32px;

      strong {
        color: var(--color-main-white, #f1f1f1);
      }
    }

    .actions-group {
      display: flex;
      gap: 12px;
      align-items: center;
      margin-bottom: 24px;
    }

    .feedback-banner {
      padding: 12px 16px;
      background-color: rgba(148, 251, 108, 0.1);
      border: 1px solid rgba(148, 251, 108, 0.3);
      border-radius: 8px;
      color: var(--color-main-green, #94fb6c);
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.875rem;
      margin-bottom: 20px;
    }

    .demo-access {
      margin-bottom: 28px;

      .demo-link {
        color: var(--color-main-green, #94fb6c);
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 500;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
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

      svg {
        flex-shrink: 0;
        margin-top: 2px;
        color: var(--color-subtitle-grey, #b5b5b5);
      }

      p {
        margin: 0;
      }

      .callout-link {
        color: var(--color-main-green, #94fb6c);
        font-weight: 600;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }

    @media (max-width: 900px) {
      .split-auth {
        grid-template-columns: 1fr;

        &__hero {
          padding: 36px 24px;
        }

        &__content-panel {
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
export class VerifyEmailPageComponent {
  feedback = signal<string | null>(null);

  handleOpenEmail(): void {
    this.feedback.set(
      'Demonstração: Em ambiente de produção, este botão abre o provedor do e-mail. Utilize a opção abaixo para visualizar a tela de nova senha.'
    );
  }

  handleResend(): void {
    this.feedback.set('O reenvio depende da integração com o servidor. Nenhum e-mail foi enviado.');
  }
}

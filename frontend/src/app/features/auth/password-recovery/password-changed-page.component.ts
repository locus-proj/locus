import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-password-changed-page',
  imports: [RouterLink, LogoComponent, ButtonComponent],
  template: `
    <div class="split-auth">
      <!-- Coluna Esquerda: Painel Institucional (Figma #496:277) -->
      <div class="split-auth__hero">
        <div class="split-auth__brand">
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

      <!-- Coluna Direita: Confirmação de Senha Alterada -->
      <div class="split-auth__content-panel">
        <div class="content-container">
          <h1 class="content-title">Demonstração concluída</h1>
          <p class="content-subtitle">
            Nenhuma senha foi alterada. A redefinição e o encerramento de sessões dependem da integração com o servidor.
          </p>

          <div class="actions-group">
            <app-button
              type="button"
              variant="primary"
              size="lg"
              (clicked)="handleLoginRedirect()"
            >
              Entrar na conta
            </app-button>

            <app-button
              type="button"
              variant="neutral"
              size="lg"
              (clicked)="handleSecondaryAction()"
            >
              Reiniciar demonstração
            </app-button>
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
    }

    .actions-group {
      display: flex;
      gap: 12px;
      align-items: center;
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
export class PasswordChangedPageComponent {
  private readonly router = inject(Router);

  handleLoginRedirect(): void {
    this.router.navigate(['/auth/login']);
  }

  handleSecondaryAction(): void {
    this.router.navigate(['/auth/alterar-senha']);
  }
}

import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../logo/logo.component';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, LogoComponent],
  template: `
    <footer class="footer">
      <div class="footer__inner">
        <!-- Logo e Copyright -->
        <div class="footer__brand">
          <app-logo size="sm" />
          <p class="footer__copyright">
            © 2026 Locus. Todos os direitos reservados.
          </p>
        </div>

        <!-- Links Institucionais (Figma #302:133) -->
        <nav class="footer__nav" aria-label="Links de rodapé">
          <a routerLink="/suporte" fragment="acessibilidade" class="footer__link">Acessibilidade</a>
          <a routerLink="/suporte" fragment="contato" class="footer__link">Contato Institucional</a>
          <button type="button" class="footer__link" aria-controls="footer-terms-status" [attr.aria-expanded]="termsOpen()" (click)="toggleTerms()">Termos de Uso</button>
          <a routerLink="/suporte" fragment="privacidade" class="footer__link">Privacidade</a>
        </nav>
        <p id="footer-terms-status" role="status" [hidden]="!termsOpen()">Os termos de uso ainda aguardam publicação institucional.</p>
      </div>
    </footer>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .footer {
      width: 100%;
      min-height: 153px;
      background-color: var(--color-bg-primary, #121414);
      border-top: 1px solid var(--color-border-subtle, #252525);
      padding: 48px 0;

      &__inner {
        max-width: 1216px;
        margin: 0 auto;
        padding: 0 32px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 24px;
      }

      &__brand {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      &__copyright {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }

      &__nav {
        display: flex;
        align-items: center;
        gap: 32px;
        flex-wrap: wrap;
      }

      button.footer__link { border: 0; background: none; padding: 0; cursor: pointer; }
      #footer-terms-status { margin: 0; color: var(--color-subtitle-grey); }

      &__link {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        text-decoration: none;
        transition: color 0.2s;

        &:hover {
          color: var(--color-main-green, #94fb6c);
        }
      }
    }

    @media (max-width: 768px) {
      .footer {
        &__inner {
          flex-direction: column;
          align-items: flex-start;
          padding: 0 20px;
        }

        &__nav {
          display: grid;
          width: 100%;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px 12px;
          align-items: start;
        }
        &__link {
          text-align: start;
        }
      }
    }
  `,
})
export class FooterComponent {
  protected readonly termsOpen = signal(false);

  protected toggleTerms(): void {
    this.termsOpen.update((open) => !open);
  }
}

import { Component, input, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-error-state',
  imports: [ButtonComponent],
  template: `
    <div class="error-state" role="alert">
      <div class="error-state__icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      </div>

      <h3 class="error-state__title">{{ title() }}</h3>
      <p class="error-state__message">{{ message() }}</p>

      @if (retryable()) {
        <app-button
          variant="ghost"
          size="md"
          (clicked)="retryClick.emit()"
        >
          Tentar novamente
        </app-button>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 48px 24px;
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid rgba(255, 107, 107, 0.3);
      border-radius: 16px;
      gap: 16px;

      &__icon {
        color: var(--color-status-error, #ff6b6b);
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__message {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-status-error-text, #ff8a80);
        max-width: 420px;
        line-height: 1.5;
        margin: 0;
      }
    }
  `,
})
export class ErrorStateComponent {
  readonly title = input<string>('Ocorreu um erro');
  readonly message = input<string>('Não foi possível carregar os dados. Verifique sua conexão e tente novamente.');
  readonly retryable = input(true);

  readonly retryClick = output<void>();
}

import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-indicator',
  template: `
    <div class="loading" [class]="'loading--' + size()" role="status" aria-live="polite">
      <div class="loading__spinner"></div>
      @if (label()) {
        <span class="loading__label">{{ label() }}</span>
      }
      <span class="sr-only">Carregando...</span>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 32px;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;

      &__spinner {
        border-radius: 50%;
        border: 3px solid rgba(148, 251, 108, 0.2);
        border-top-color: var(--color-main-green, #94fb6c);
        animation: spin 0.8s linear infinite;
      }

      &--sm .loading__spinner {
        width: 20px;
        height: 20px;
        border-width: 2px;
      }

      &--md .loading__spinner {
        width: 36px;
        height: 36px;
      }

      &--lg .loading__spinner {
        width: 52px;
        height: 52px;
        border-width: 4px;
      }

      &__label {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-subtitle-grey, #b5b5b5);
      }
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      border: 0;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class LoadingIndicatorComponent {
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly label = input<string>();
}

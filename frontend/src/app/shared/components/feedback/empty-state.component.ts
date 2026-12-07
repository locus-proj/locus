import { Component, input, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-empty-state',
  imports: [ButtonComponent],
  template: `
    <div class="empty-state">
      <div class="empty-state__icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
      </div>

      <h3 class="empty-state__title">{{ title() }}</h3>

      @if (description()) {
        <p class="empty-state__desc">{{ description() }}</p>
      }

      @if (actionLabel()) {
        <app-button
          variant="primary"
          size="md"
          (clicked)="actionClick.emit()"
        >
          {{ actionLabel() }}
        </app-button>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 48px 24px;
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px dashed var(--color-border-subtle, #252525);
      border-radius: 16px;
      gap: 16px;

      &__icon {
        color: var(--color-subtitle-grey, #b5b5b5);
        opacity: 0.6;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__desc {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-subtitle-grey, #b5b5b5);
        max-width: 420px;
        line-height: 1.5;
        margin: 0;
      }
    }
  `,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly actionLabel = input<string>();

  readonly actionClick = output<void>();
}

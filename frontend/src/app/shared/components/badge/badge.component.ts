import { Component, input } from '@angular/core';

@Component({
  selector: 'app-badge',
  template: `
    <span class="badge" [class]="badgeClasses()">
      <ng-content />
    </span>
  `,
  styles: `
    :host {
      display: inline-block;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-weight: 600;
      border-radius: var(--badge-radius, 9999px);
      white-space: nowrap;
      text-transform: uppercase;
      letter-spacing: 0.04em;

      &--sm {
        font-size: 0.6875rem;
        padding: 3px 8px;
      }

      &--md {
        font-size: 0.75rem;
        padding: 4px 12px;
      }

      // Variantes de status
      &--success {
        background-color: rgba(148, 251, 108, 0.15);
        color: var(--color-main-green, #94fb6c);
        border: 1px solid rgba(148, 251, 108, 0.3);
      }

      &--pending {
        background-color: var(--badge-pending-background, rgba(245, 158, 11, 0.15));
        color: var(--color-status-pending, #f59e0b);
        border: 1px solid var(--badge-pending-border, rgba(245, 158, 11, 0.3));
      }

      &--neutral {
        background-color: var(--badge-neutral-background, var(--color-bg-secondary, #1a1c1c));
        color: var(--color-subtitle-grey, #b5b5b5);
        border: 1px solid var(--color-border-subtle, #252525);
      }

      &--error {
        background-color: rgba(255, 107, 107, 0.15);
        color: var(--color-status-error, #ff6b6b);
        border: 1px solid rgba(255, 107, 107, 0.3);
      }

      &--tag {
        background-color: var(--color-bg-input, #0d0f0f);
        color: var(--color-subtitle-grey, #b5b5b5);
        border: 1px solid var(--color-border-subtle, #252525);
        text-transform: none;
        letter-spacing: normal;
        font-weight: 500;
      }
    }
  `,
})
export class BadgeComponent {
  readonly variant = input<'success' | 'pending' | 'neutral' | 'error' | 'tag'>('success');
  readonly size = input<'sm' | 'md'>('md');

  protected badgeClasses(): string {
    return `badge--${this.variant()} badge--${this.size()}`;
  }
}

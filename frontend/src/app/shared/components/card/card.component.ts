import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  template: `
    <div
      class="card"
      [class]="cardClasses()"
    >
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .card {
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252525);
      border-radius: 16px;
      color: var(--color-main-white, #f1f1f1);
      transition: all 0.2s ease;

      &--clickable {
        cursor: pointer;

        &:hover {
          border-color: rgba(148, 251, 108, 0.4);
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }
      }

      &--elevated {
        background-color: var(--color-bg-tertiary, #1e1f1f);
        box-shadow: var(--shadow-widget);
      }

      // Padding
      &--padding-none {
        padding: 0;
      }

      &--padding-sm {
        padding: 16px;
      }

      &--padding-md {
        padding: 24px;
      }

      &--padding-lg {
        padding: 32px;
      }
    }
  `,
})
export class CardComponent {
  readonly clickable = input(false);
  readonly elevated = input(false);
  readonly padding = input<'none' | 'sm' | 'md' | 'lg'>('md');

  protected cardClasses(): string {
    const classes = [`card--padding-${this.padding()}`];
    if (this.clickable()) classes.push('card--clickable');
    if (this.elevated()) classes.push('card--elevated');
    return classes.join(' ');
  }
}

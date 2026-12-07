import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  host: {
    '[class.button-host--full-width]': 'fullWidth()',
  },
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || loading()"
      [class]="buttonClasses()"
      (click)="handleClick($event)"
      [attr.aria-busy]="loading()"
    >
      @if (loading()) {
        <span class="button__spinner" aria-hidden="true"></span>
      }
      <span class="button__content" [class.button__content--hidden]="loading()">
        <ng-content />
      </span>
    </button>
  `,
  styles: `
    :host {
      display: inline-block;

      &.button-host--full-width {
        display: block;
        width: 100%;
      }
    }

    button {
      inline-size: var(--button-inline-size, auto);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      position: relative;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-weight: 600;
      transition: box-shadow 0.2s ease, transform 0.2s ease;
      text-decoration: none;
      white-space: nowrap;

      &:focus-visible {
        outline: 2px solid var(--color-main-green, #94fb6c);
        outline-offset: 2px;
      }

      &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      &.btn--full-width {
        width: 100%;
        display: flex;
        justify-content: center;
      }

      // Variantes
      &.btn--primary {
        background-color: var(--color-main-green, #94fb6c);
        color: var(--color-dark-grey, #121414);
        border: 1px solid var(--color-main-green, #94fb6c);
        box-shadow: var(--shadow-button);

        &:hover:not(:disabled) {
          filter: brightness(1.08);
          box-shadow: 0 4px 12px rgba(148, 251, 108, 0.3);
        }

        &:active:not(:disabled) {
          transform: translateY(1px);
        }
      }

      &.btn--ghost {
        background-color: transparent;
        color: var(--color-main-green, #94fb6c);
        border: 1px solid var(--color-main-green, #94fb6c);

        &:hover:not(:disabled) {
          background-color: rgba(148, 251, 108, 0.1);
        }
      }

      &.btn--neutral {
        background-color: var(--button-neutral-background, #1a1c1c);
        color: var(--button-neutral-color, var(--color-main-white, #f1f1f1));
        border: 1px solid var(--button-neutral-border, #2a2d2d);

        &:hover:not(:disabled) {
          background-color: #242626;
          border-color: #383c3c;
        }
      }

      &.btn--danger {
        background-color: transparent;
        color: var(--color-status-error, #ff6b6b);
        border: 1px solid var(--color-status-error, #ff6b6b);

        &:hover:not(:disabled) {
          background-color: rgba(255, 107, 107, 0.1);
        }
      }

      // Tamanhos
      &.btn--sm {
        height: 32px;
        padding: 0 14px;
        font-size: 0.75rem;
        border-radius: 8px;
      }

      &.btn--md {
        height: 42px;
        padding: 0 20px;
        font-size: 0.875rem;
        border-radius: 10px;
      }

      &.btn--lg {
        height: 48px;
        padding: 0 var(--button-large-inline-padding, 28px);
        font-size: 0.9375rem;
        border-radius: 10px;
      }

      &.btn--pill {
        border-radius: 9999px;
      }
    }

    .button__content--hidden {
      visibility: hidden;
    }

    .button__spinner {
      position: absolute;
      width: 18px;
      height: 18px;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class ButtonComponent {
  readonly variant = input<'primary' | 'ghost' | 'neutral' | 'danger'>('primary');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly pill = input(false);
  readonly fullWidth = input(false);

  readonly clicked = output<MouseEvent>();

  protected buttonClasses(): string {
    const classes = [
      'btn',
      `btn--${this.variant()}`,
      `btn--${this.size()}`,
    ];

    if (this.pill()) classes.push('btn--pill');
    if (this.fullWidth()) classes.push('btn--full-width');

    return classes.join(' ');
  }

  protected handleClick(event: MouseEvent): void {
    if (!this.disabled() && !this.loading()) {
      this.clicked.emit(event);
    }
  }
}

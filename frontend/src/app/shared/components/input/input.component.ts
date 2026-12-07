import { Component, ElementRef, input, model, output, viewChild } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';

@Component({
  selector: 'app-input',
  host: { '[attr.id]': 'null' },
  template: `
    <div class="input-container" [class]="containerClasses()">
      @if (label()) {
        <label [for]="id()" class="input-label">{{ label() }}</label>
      }

      <div class="input-wrapper">
        <input
          #control
          [id]="id()"
          [type]="type()"
          [placeholder]="placeholder()"
          [disabled]="disabled()"
          [readOnly]="readOnly()"
          [required]="required()"
          [attr.autocomplete]="autocomplete()"
          [attr.aria-invalid]="errorMessage() ? 'true' : null"
          [attr.aria-describedby]="errorMessage() || helperText() ? id() + '-message' : null"
          [value]="value()"
          (input)="handleInput($event)"
          (blur)="touch.emit()"
          (keydown.enter)="enterPressed.emit(value())"
          class="input-field"
        />
      </div>

      @if (errorMessage()) {
        <span [id]="id() + '-message'" class="input-message input-message--error" role="alert">{{ errorMessage() }}</span>
      } @else if (helperText()) {
        <span [id]="id() + '-message'" class="input-message input-message--helper">{{ helperText() }}</span>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .input-container {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }

    .input-label {
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--color-subtitle-grey, #b5b5b5);
      transition: color 0.2s ease;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }

    .input-field {
      width: 100%;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.9375rem;
      color: var(--color-main-white, #f1f1f1);
      background-color: transparent;
      outline: none;
      transition: all 0.2s ease;

      &::placeholder {
        color: rgba(181, 181, 181, 0.6);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      &:focus-visible {
        outline: 2px solid var(--color-main-green);
        outline-offset: 2px;
      }
    }

    // Variante Underline (padrão dos formulários do Figma)
    .input--underline {
      .input-field {
        border: none;
        border-bottom: 1px solid var(--input-underline-border, var(--color-border-subtle));
        background: var(--input-underline-background, transparent);
        padding: var(--input-underline-padding, 10px 0);
        border-radius: var(--input-underline-radius, 0);

        &[readonly] { color: var(--color-subtitle-grey); }

        &:focus {
          border-bottom-color: var(--color-main-green, #94fb6c);
        }
      }

      &:focus-within .input-label {
        color: var(--color-main-green, #94fb6c);
      }

      &.input--error {
        .input-field {
          border-bottom-color: var(--color-status-error, #ff6b6b);
        }

        .input-label {
          color: var(--color-status-error, #ff6b6b);
        }
      }
    }

    // Variante Box / Bordered
    .input--box {
      .input-field {
        background-color: var(--color-bg-input, #0d0f0f);
        border: 1px solid var(--color-border-subtle, #252525);
        border-radius: 12px;
        padding: 12px 16px;

        &:focus {
          border-color: var(--color-main-green, #94fb6c);
          box-shadow: 0 0 0 1px var(--color-main-green, #94fb6c);
        }
      }

      &.input--error .input-field {
        border-color: var(--color-status-error, #ff6b6b);
        box-shadow: 0 0 0 1px var(--color-status-error, #ff6b6b);
      }
    }

    .input-message {
      font-size: 0.75rem;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      margin-top: 2px;

      &--error {
        color: var(--color-status-error-text, #ff8a80);
      }

      &--helper {
        color: var(--color-subtitle-grey, #b5b5b5);
      }
    }
  `,
})
export class InputComponent implements FormValueControl<string> {
  readonly id = input<string>(`input-${Math.random().toString(36).slice(2, 9)}`);
  readonly label = input<string>();
  readonly placeholder = input<string>('');
  readonly type = input<string>('text');
  readonly variant = input<'underline' | 'box'>('underline');
  readonly errorMessage = input<string>();
  readonly helperText = input<string>();
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly required = input(false);
  readonly autocomplete = input<string>();

  readonly value = model<string>('');
  readonly enterPressed = output<string>();
  readonly touch = output<void>();
  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');

  focus(options?: FocusOptions): void {
    this.control().nativeElement.focus(options);
  }

  protected containerClasses(): string {
    const classes = [`input--${this.variant()}`];
    if (this.errorMessage()) classes.push('input--error');
    if (this.disabled()) classes.push('input--disabled');
    return classes.join(' ');
  }

  protected handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value.set(target.value);
  }
}

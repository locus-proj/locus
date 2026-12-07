import { Component, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-logo',
  imports: [NgOptimizedImage],
  template: `
    <div class="logo" [class]="'logo--' + size()">
      <img
        ngSrc="logo-icon.png"
        alt="Locus pin logo"
        [width]="iconDimension()"
        [height]="iconDimension()"
        class="logo__icon"
      />
      <span class="logo__text">Locus</span>
    </div>
  `,
  styles: `
    :host {
      display: inline-block;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 6px;
      user-select: none;

      &__text {
        font-family: var(--font-logo, 'Poppins', sans-serif);
        font-weight: 500;
        letter-spacing: 0.0417em;
        color: var(--color-main-white, #f1f1f1);
      }

      &--sm {
        .logo__text {
          font-size: 1.125rem;
          line-height: 1.25rem;
        }
      }

      &--md {
        .logo__text {
          font-size: 1.5rem;
          line-height: 2rem;
        }
      }

      &--lg {
        .logo__text {
          font-size: 2rem;
          line-height: 2.5rem;
        }
      }
    }
  `,
})
export class LogoComponent {
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  protected iconDimension(): number {
    switch (this.size()) {
      case 'sm':
        return 20;
      case 'lg':
        return 36;
      case 'md':
      default:
        return 28;
    }
  }
}

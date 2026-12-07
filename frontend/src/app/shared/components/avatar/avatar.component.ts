import { Component, computed, input, linkedSignal } from '@angular/core';

@Component({
  selector: 'app-avatar',
  template: `
    @if (image(); as url) {
      <img [src]="url" alt="" (error)="image.set(undefined)" />
    } @else {
      <span aria-hidden="true">{{ initials() }}</span>
    }
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      inline-size: var(--avatar-size, 40px);
      block-size: var(--avatar-size, 40px);
      flex: none;
      overflow: hidden;
      border-radius: 50%;
      border: var(--avatar-border, 1px) solid var(--color-main-white);
      background: var(--color-bg-tertiary);
      color: var(--color-main-green);
      font-weight: 700;
      font-size: var(--avatar-font-size, 0.875rem);
    }

    img {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
      filter: var(--avatar-filter, none);
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class AvatarComponent {
  readonly src = input<string>();
  readonly name = input.required<string>();
  protected readonly image = linkedSignal(this.src);
  protected readonly initials = computed(() =>
    this.name()
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase(),
  );
}

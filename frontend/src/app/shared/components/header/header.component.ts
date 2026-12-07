import { Component, Injector, afterNextRender, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoProfileService } from '../../../core/demo-profile.service';
import { AvatarComponent } from '../avatar/avatar.component';
import { LogoComponent } from '../logo/logo.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, LogoComponent, AvatarComponent],
  template: `
    <header class="header">
      <div class="header__inner">
        <!-- Logo -->
        <a routerLink="/" class="header__logo" aria-label="Locus, página inicial">
          <app-logo size="md" />
        </a>

        <!-- Barra de Busca Rápida -->
        <div class="header__search">
          <svg class="header__search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="search"
            placeholder="Buscar clínicas, serviços..."
            (keydown.enter)="handleSearch($event)"
            aria-label="Buscar clínicas e serviços"
          />
        </div>

        <button #menuButton type="button" class="header__menu" aria-controls="header-navigation"
          [attr.aria-expanded]="menuOpen()" [attr.aria-label]="menuOpen() ? 'Fechar menu' : 'Abrir menu'"
          (click)="toggleMenu(menuButton, navigation)" (keydown.escape)="closeMobileMenu(menuButton)">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <!-- Links de Navegação -->
        <nav #navigation id="header-navigation" class="header__nav" [class.header__nav--open]="menuOpen()" aria-label="Navegação principal"
          tabindex="-1" (keydown.escape)="closeMobileMenu(menuButton)">
          <a routerLink="/servicos" class="header__link" (click)="closeMobileMenu(menuButton)">Serviços</a>
          <a routerLink="/sobre" class="header__link" (click)="closeMobileMenu(menuButton)">Sobre</a>
          <a routerLink="/suporte" class="header__link" (click)="closeMobileMenu(menuButton)">Suporte</a>
        </nav>

        <!-- Ação de Autenticação / Perfil -->
        <div class="header__auth">
          @if (identity(); as user) {
            <a [routerLink]="user.link" class="header__user-profile" [attr.aria-description]="user.linkLabel">
              <app-avatar [src]="user.avatarUrl" [name]="user.name" />
              <span class="header__user-name">Olá, <strong>{{ firstName() }}</strong></span>
            </a>
          } @else {
            <a routerLink="/auth/login" class="header__login-link" (click)="loginClick.emit()">Entrar</a>
          }
        </div>
      </div>
    </header>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header {
      width: 100%;
      height: 81px;
      background-color: rgba(18, 20, 20, 0.9);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--color-border-subtle, #252525);

      &__inner {
        max-width: 1280px;
        height: 100%;
        margin: 0 auto;
        padding: 0 clamp(20px, 4.5vw, 58px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
      }

      &__logo {
        text-decoration: none;
      }

      &__search {
        position: relative;
        display: flex;
        align-items: center;
        max-width: 328px;
        width: 100%;

        &-icon {
          position: absolute;
          left: 14px;
          color: var(--color-subtitle-grey, #b5b5b5);
          pointer-events: none;
        }

        input {
          width: 100%;
          height: 42px;
          background-color: var(--color-bg-secondary, #1a1c1c);
          border: 1px solid var(--color-border-subtle, #252525);
          border-radius: 9999px;
          padding: 0 16px 0 38px;
          color: var(--color-main-white, #f1f1f1);
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.2s;

          &::placeholder {
            color: var(--color-subtitle-grey, #b5b5b5);
          }

          &:focus {
            border-color: var(--color-main-green, #94fb6c);
          }
        }
      }

      &__nav {
        display: flex;
        align-items: center;
        gap: 40px;
      }
      @media (min-width: 961px) {
        &__inner { justify-content: flex-start; gap: 48px; }
        &__nav { margin-inline-start: auto; }
      }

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

      &__auth {
        display: flex;
        align-items: center;
      }

      &__login-link {
        display: inline-grid;
        place-items: center;
        min-height: 36px;
        padding: 0 25px;
        border-radius: 9999px;
        background: var(--color-main-green);
        color: var(--color-dark-grey);
        font-size: 0.875rem;
        font-weight: 600;
        text-decoration: none;
      }

      &__user-profile {
        display: flex;
        align-items: center;
        gap: 16px;
        text-decoration: none;
        color: var(--color-main-white, #f1f1f1);

        &:hover .header__user-name {
          color: var(--color-main-green, #94fb6c);
        }
      }

      &__user-name {
        font-size: 0.875rem;
        white-space: nowrap;
        max-width: 22ch;
        text-overflow: ellipsis;
        overflow: hidden;
      }

      a:focus-visible {
        outline: 2px solid var(--color-main-green);
        outline-offset: 4px;
      }
    }

    @media (max-width: 768px) {
      .header {
        &__inner {
          padding: 0 16px;
          gap: 12px;
        }

        &__user-name { max-width: 13ch; }

        &__search,
        &__nav {
          display: none;
        }
        &__menu { display: grid; }
        &__nav--open {
          display: grid;
          position: absolute;
          inset: 100% 0 auto;
          padding: 12px 16px;
          gap: 4px;
          background: var(--color-bg-secondary);
          border-bottom: 1px solid var(--color-border-subtle);
        }
        &__nav--open a { padding: 12px 8px; }
      }
    }
    .header__menu {
      order: 1;
      place-items: center;
      min-height: 44px;
      min-width: 44px;
      background: transparent;
      border: 0;
      color: var(--color-main-white);
      cursor: pointer;
    }
    .header__menu:focus-visible { outline: 2px solid var(--color-main-green); }
    @media (min-width: 769px) { .header__menu { display: none; } }
    @media (max-width: 360px) {
      .header__inner { padding-inline: 12px; gap: 4px; }
      .header__user-profile { gap: 8px; }
      .header__user-profile app-avatar { --avatar-size: 32px; }
    }
  `,
})
export class HeaderComponent {
  protected readonly menuOpen = signal(false);
  private readonly injector = inject(Injector);

  protected toggleMenu(button: HTMLButtonElement, navigation: HTMLElement): void {
    if (this.menuOpen()) {
      this.closeMobileMenu(button);
      return;
    }
    this.menuOpen.set(true);
    afterNextRender(() => {
      if (this.menuOpen()) navigation.querySelector<HTMLAnchorElement>('a')?.focus();
    }, { injector: this.injector });
  }

  protected closeMobileMenu(button: HTMLButtonElement): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    button.focus();
  }
  private readonly demo = inject(DemoProfileService);
  readonly previewIdentity = input<{ name: string; avatarUrl?: string; link: string; linkLabel: string }>();
  protected readonly identity = computed(() => this.previewIdentity() ?? (
    this.demo.previewSignedIn() ? { ...this.demo.user(), link: '/perfil', linkLabel: 'Abrir perfil' } : undefined
  ));
  protected readonly firstName = computed(() => this.identity()?.name.trim().split(/\s+/)[0]);
  readonly searchSubmitted = output<string>();
  readonly loginClick = output<void>();

  protected handleSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value.trim()) {
      this.searchSubmitted.emit(input.value.trim());
    }
  }
}

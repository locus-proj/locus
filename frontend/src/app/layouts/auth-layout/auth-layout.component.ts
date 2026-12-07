import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet],
  template: `
    <div class="auth-layout">
      <main id="main-content" class="auth-layout__main" tabindex="-1">
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
    }

    .auth-layout {
      position: relative;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      width: 100%;
      background-color: var(--color-bg-primary, #121414);
      overflow-x: hidden;

      &__main {
        position: relative;
        z-index: 1;
        width: 100%;
        flex: 1;
        display: flex;
        flex-direction: column;
      }
    }
  `,
})
export class AuthLayoutComponent {}

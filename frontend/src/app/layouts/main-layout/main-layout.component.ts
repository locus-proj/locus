import { Component, inject } from '@angular/core';
import { Router, RouterOutlet, isActive } from '@angular/router';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  template: `
    <div class="main-layout" [class.main-layout--profile-editor]="profileEditor()">
      <app-header (searchSubmitted)="searchServices($event)" />
      <main id="main-content" class="main-layout__content" tabindex="-1">
        <router-outlet />
      </main>
      <app-footer />
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    @media (max-width: 600px) {
      .main-layout--profile-editor :is(app-header, app-footer) { display: none; }
    }

    .main-layout {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: var(--color-bg-primary, #121414);

      &__content {
        flex: 1 0 auto;
        display: flex;
        flex-direction: column;
      }
    }
  `,
})
export class MainLayoutComponent {
  private readonly router = inject(Router);
  protected readonly profileEditor = isActive('/perfil/editar', this.router, {
    paths: 'exact',
    queryParams: 'ignored',
  });

  protected searchServices(service: string): void {
    void this.router.navigate(['/servicos'], { queryParams: { service } });
  }
}

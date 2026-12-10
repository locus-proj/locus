import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-admin-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    AvatarComponent,
    BadgeComponent,
    FooterComponent,
    HeaderComponent,
  ],
  template: `
    <app-header [previewIdentity]="identity" (searchSubmitted)="searchServices($event)" />
    <div class="layout">
      <aside aria-label="Área administrativa">
        <div class="identity">
          <app-avatar [name]="identity.name" />
          <p class="name">{{ identity.name }}</p>
          <p>Coordenação de Clínicas</p>
          <app-badge variant="success" size="sm">{{ roleLabel }}</app-badge>
        </div>
        <nav aria-labelledby="admin-nav-title">
          <h2 id="admin-nav-title">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            Administração
          </h2>
          @for (link of links; track link.path) {
            <a [routerLink]="link.path" routerLinkActive="active" ariaCurrentWhenActive="page">
              {{ link.label }} <span aria-hidden="true">›</span>
            </a>
          }
        </nav>
      </aside>
      <main id="main-content" aria-describedby="admin-demo" tabindex="-1">
        <p id="admin-demo">Modo demonstração · Alterações locais, sem acesso restrito.</p>
        <router-outlet />
      </main>
    </div>
    <app-footer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .layout {
      width: min(1152px, calc(100% - 48px));
      margin: 48px auto;
      flex: 1;
      display: grid;
      grid-template-columns: minmax(225px, 1fr) minmax(0, 2.06fr);
      gap: 28px;
    }
    aside {
      display: grid;
      gap: 24px;
      align-content: start;
    }
    .identity,
    nav {
      background: var(--color-bg-tertiary);
      border: 1px solid var(--color-border-subtle);
      border-radius: 12px;
    }
    .identity {
      display: grid;
      justify-items: center;
      text-align: center;
      gap: 8px;
      padding: 32px 16px 28px;
      background: linear-gradient(#202920, var(--color-bg-tertiary));
    }
    .identity p {
      margin: 0;
      color: var(--color-subtitle-grey);
      font-size: 0.875rem;
    }
    .identity .name {
      color: var(--color-main-white);
      font-size: 1.375rem;
      font-weight: 700;
      margin-top: 14px;
    }
    .identity app-badge {
      margin-top: 12px;
    }
    app-avatar {
      --avatar-size: 112px;
      --avatar-font-size: 2rem;
    }
    nav {
      padding: 24px;
    }
    nav h2 {
      margin: 0 0 18px;
      font-size: 1.25rem;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    nav h2 svg {
      color: var(--color-main-green);
    }
    nav a {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      align-items: center;
      padding: 14px 12px;
      color: var(--color-main-white);
      text-decoration: none;
      border-radius: 8px;
      margin-top: 5px;
    }
    nav a:is(.active, :hover) {
      background: #262925;
      color: var(--color-main-green);
    }
    nav a:focus-visible {
      outline: 2px solid var(--color-main-green);
      outline-offset: 2px;
    }
    main {
      min-width: 0;
    }
    #admin-demo {
      margin: 0 0 12px;
      color: var(--color-subtitle-grey);
      font-size: 0.8125rem;
    }
    @media (max-width: 850px) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
        width: calc(100% - 32px);
        margin-block: 24px;
      }
    }
    @media (max-width: 500px) {
      .identity {
        grid-template-columns: auto 1fr;
        justify-items: start;
        padding: 16px;
        text-align: left;
      }
      app-avatar {
        --avatar-size: 52px;
        --avatar-font-size: 1rem;
        grid-row: span 3;
      }
      .identity .name,
      .identity app-badge {
        margin: 0;
      }
      nav {
        padding: 16px;
      }
    }
  `,
})
export class AdminLayoutComponent {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  protected get roleLabel(): string {
    const p = this.auth.currentUser()?.perfil;
    return p === "GESTOR" ? "Gestor" : p === "PROFISSIONAL" ? "Profissional" : "Administrador";
  }
  protected get identity() {
    return { ...this.baseIdentity, name: this.auth.currentUser()?.nome ?? "Marina Costa" };
  }
  private readonly baseIdentity = {
    name: "Marina Costa",
    link: '/admin',
    linkLabel: 'Abrir administração demonstrativa',
  };
  protected readonly links = [
    { path: 'painel', label: 'Painel de agendamentos' },
    { path: 'moderacao', label: 'Moderação de cadastros' },
    { path: 'catalogo', label: 'Catálogo de serviços' },
    { path: 'agenda', label: 'Agenda de profissionais' },
  ];

  protected searchServices(service: string): void {
    void this.router.navigate(['/servicos'], { queryParams: { service } });
  }
}

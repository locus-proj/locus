import { Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ServicesService } from '../../services.service';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../../shared/components/feedback/empty-state.component';
import { SchedulingWidgetComponent } from '../../../appointments/components/scheduling-widget/scheduling-widget.component';

@Component({
  selector: 'app-clinic-detail-page',
  imports: [
    RouterLink,
    BadgeComponent,
    EmptyStateComponent,
    SchedulingWidgetComponent,
  ],
  template: `
    <div class="clinic-detail-page">
      <div class="clinic-detail-page__container">
        <!-- Link de Retorno -->
        <nav class="back-nav" aria-label="Navegação secundária">
          <a routerLink="/servicos" queryParamsHandling="preserve" class="back-link">
            &larr; Voltar para serviços
          </a>
        </nav>

        @if (!clinic()) {
          <div class="not-found-wrapper">
            <app-empty-state
              title="Clínica não encontrada"
              description="A instituição selecionada não existe ou foi desativada temporariamente."
              actionLabel="Ver todas as clínicas"
              (actionClick)="handleBackToServices()"
            />
          </div>
        } @else {
          <!-- Cabeçalho da Clínica (Figma #254:3) -->
          <header class="clinic-header">
            <div class="clinic-header__badge">
              <app-badge variant="success" size="md">
                {{ clinic()?.category }}
              </app-badge>
            </div>

            <h1 class="clinic-header__title">{{ clinic()?.name }}</h1>

            <div class="clinic-header__location">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>{{ clinic()?.campus || clinic()?.address }}</span>
            </div>
          </header>

          <!-- Layout Dividido: Informações Institucionais & Painel de Agendamento -->
          <div class="clinic-layout">
            <!-- Coluna Esquerda: Informações da Instituição -->
            <div class="clinic-layout__info">
              <!-- Seção: Sobre a Clínica -->
              <section class="info-card" aria-labelledby="about-title">
                <h2 id="about-title" class="info-card__title">Sobre a Clínica</h2>
                <p class="info-card__text">{{ clinic()?.about }}</p>
              </section>

              <!-- Seção: Serviços Oferecidos -->
              <section class="info-card" aria-labelledby="services-title">
                <h2 id="services-title" class="info-card__title">Serviços Oferecidos</h2>
                
                <div class="services-offered-grid">
                  @for (serv of clinic()?.servicesOffered; track serv.id) {
                    <div class="service-offering-item">
                      <div class="service-offering-item__icon" aria-hidden="true">
                        @if (serv.icon === 'chat') {
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                          </svg>
                        } @else if (serv.icon === 'users') {
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                          </svg>
                        } @else if (serv.icon === 'activity') {
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                          </svg>
                        } @else {
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                            <line x1="9" y1="9" x2="9.01" y2="9"></line>
                            <line x1="15" y1="9" x2="15.01" y2="9"></line>
                          </svg>
                        }
                      </div>

                      <div class="service-offering-item__content">
                        <h3 class="service-offering-item__title">{{ serv.name }}</h3>
                        <p class="service-offering-item__desc">{{ serv.description }}</p>
                      </div>
                    </div>
                  }
                </div>
              </section>

              <!-- Seção: Requisitos de Acesso -->
              <section class="info-card" aria-labelledby="requirements-title">
                <h2 id="requirements-title" class="info-card__title">Requisitos de Acesso</h2>
                
                <ul class="requirements-list" role="list">
                  @for (req of clinic()?.accessRequirements; track req) {
                    <li class="requirement-item" role="listitem">
                      <div class="check-icon" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </div>
                      <span>{{ req }}</span>
                    </li>
                  }
                </ul>
              </section>
            </div>

            <!-- Coluna Direita: Widget de Triagem / Agendamento (Figma #254:3) -->
            <div class="clinic-layout__action">
              <app-scheduling-widget [clinic]="clinic()!" [rescheduleId]="reagendar()" />
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
      background-color: var(--color-bg-primary, #121414);
    }

    .clinic-detail-page {
      padding: 32px 24px 80px;

      &__container {
        max-width: 1240px;
        margin: 0 auto;
      }
    }

    .back-nav {
      margin-bottom: 24px;

      .back-link {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--color-subtitle-grey, #b5b5b5);
        text-decoration: none;
        transition: color 0.2s;

        &:hover {
          color: var(--color-main-green, #94fb6c);
        }
      }
    }

    .clinic-header {
      margin-bottom: 36px;

      &__badge {
        margin-bottom: 12px;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0 0 12px;
      }

      &__location {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.9375rem;
        color: var(--color-subtitle-grey, #b5b5b5);

        svg {
          color: var(--color-main-green, #94fb6c);
        }
      }
    }

    .clinic-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 360px);
      gap: 36px;
      align-items: start;

      &__info {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      &__action {
        position: sticky;
        top: 24px;
      }
    }

    .info-card {
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      padding: 32px;

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        margin: 0 0 16px;
      }

      &__text {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.9375rem;
        line-height: 1.65;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }
    }

    .services-offered-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }

    .service-offering-item {
      background-color: #121414;
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 12px;
      padding: 18px;
      display: flex;
      gap: 14px;
      align-items: flex-start;

      &__icon {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        background-color: rgba(148, 251, 108, 0.1);
        color: var(--color-main-green, #94fb6c);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 0.9375rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        margin: 0 0 6px;
      }

      &__desc {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
        line-height: 1.45;
      }
    }

    .requirements-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 14px;

      .requirement-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.9375rem;
        color: var(--color-main-white, #f1f1f1);

        .check-icon {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background-color: rgba(148, 251, 108, 0.15);
          color: var(--color-main-green, #94fb6c);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }
      }
    }

    .scheduling-card {
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__desc {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        line-height: 1.5;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }

      &__action {
        width: 100%;
      }

      &__disclaimer {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        color: var(--color-subtitle-grey, #b5b5b5);
        line-height: 1.45;
        margin: 0;
        text-align: center;
      }
    }

    .feedback-box {
      padding: 12px 14px;
      background-color: rgba(148, 251, 108, 0.1);
      border: 1px solid var(--color-main-green, #94fb6c);
      border-radius: 8px;
      color: var(--color-main-green, #94fb6c);
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.8125rem;
      line-height: 1.4;
    }

    @media (max-width: 480px) {
      .clinic-detail-page { padding-inline: 16px; }
      .info-card { padding: 20px; }
    }

    @media (max-width: 960px) {
      .clinic-layout {
        grid-template-columns: minmax(0, 1fr);

        &__action {
          position: static;
        }
      }

      .services-offered-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class ClinicDetailPageComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly servicesService = inject(ServicesService);

  clinicId = signal<string>('');
  readonly reagendar = input<string>();

  clinic = computed(() => {
    const id = this.clinicId();
    if (!id) return undefined;
    return this.servicesService.getClinicById(id);
  });

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.clinicId.set(id);
        void this.servicesService.loadClinic(id);
      }
    });
  }

  handleBackToServices(): void {
    this.router.navigate(['/servicos']);
  }

}

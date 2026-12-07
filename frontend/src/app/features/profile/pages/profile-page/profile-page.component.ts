import { Component, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppointmentsService } from '../../../appointments/appointments.service';
import { apiErrorMessage } from '../../../../core/api.models';
import { AuthService } from '../../../../core/auth.service';
import { AppointmentCardComponent } from '../../components/appointment-card/appointment-card.component';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { EmptyStateComponent } from '../../../../shared/components/feedback/empty-state.component';

@Component({
  selector: 'app-profile-page',
  imports: [
    RouterLink,
    AppointmentCardComponent,
    AvatarComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="profile-page">
      <div class="profile-page__container">
        <!-- Layout em 2 Colunas (Figma #102:894) -->
        <div class="profile-layout">
          <section class="user-card" aria-labelledby="user-name">
              <app-avatar [src]="user().avatarUrl" [name]="user().name" />
              <h2 id="user-name" class="user-card__name">{{ user().name }}</h2>
              <p class="user-card__email">{{ user().email }}</p>

              <a routerLink="/perfil/editar" class="edit-link">Editar Perfil</a>
              @if (profileSaved) {
                <p class="action-feedback-toast" role="status">Alterações salvas nesta demonstração.</p>
              }
          </section>
          <!-- Coluna Direita: Meus Agendamentos -->
          <section class="profile-layout__main" aria-labelledby="appointments-title">
            <header class="appointments-header">
              <h1 #heading id="appointments-title" class="appointments-header__title" tabindex="-1">Meus Agendamentos</h1>
              
              <button
                type="button"
                class="history-toggle"
                (click)="toggleViewMode()"
                aria-controls="appointments-list"
              >
                {{ viewHistory() ? 'Ver Agendamentos Ativos' : 'Ver Histórico' }}
              </button>
            </header>

            <!-- Feedback de Ação -->
            @if (actionFeedback()) {
              <div class="action-feedback-toast" role="status">
                {{ actionFeedback() }}
              </div>
            }

            <!-- Lista de Agendamentos -->
            <div class="appointments-list" id="appointments-list">
              @if (displayedAppointments().length === 0) {
                <div class="empty-appointments">
                  <app-empty-state
                    title="Nenhum agendamento encontrado"
                    description="Você não possui atendimentos {{ viewHistory() ? 'no histórico' : 'ativos agendados' }} no momento."
                    actionLabel="Buscar Clínicas e Serviços"
                    (actionClick)="handleExploreServices()"
                  />
                </div>
              } @else {
                @for (apt of displayedAppointments(); track apt.id) {
                  <app-appointment-card
                    [appointment]="apt"
                    (cancelClicked)="onCancelAppointment($event)"
                    (rescheduleClicked)="onRescheduleAppointment($event)"
                    (detailsClicked)="onViewDetails($event)"
                  />
                }
              }
            </div>
          </section>
          <nav class="settings-card" aria-labelledby="settings-title">
            <div class="settings-card__header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="gear-icon" aria-hidden="true">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              <h2 id="settings-title" class="settings-card__title">Configurações</h2>
            </div>

            <ul class="settings-list" role="list">
              <li class="settings-item">
                <a routerLink="/auth/alterar-senha" class="settings-link">
                  <div class="settings-link__left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <span>Alterar Senha</span>
                  </div>
                  <span class="chevron" aria-hidden="true">&rsaquo;</span>
                </a>
              </li>

              <li class="settings-item">
                <button type="button" class="settings-link-btn" (click)="toggleNotificationsNotice()">
                  <div class="settings-link__left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
                      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
                    </svg>
                    <span>Notificações</span>
                  </div>
                  <span class="chevron" aria-hidden="true">&rsaquo;</span>
                </button>
              </li>

              <li class="settings-item">
                <button type="button" class="settings-link-btn" (click)="togglePrivacyNotice()">
                  <div class="settings-link__left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                    <span>Privacidade</span>
                  </div>
                  <span class="chevron" aria-hidden="true">&rsaquo;</span>
                </button>
              </li>

              <li class="settings-item">
                <button type="button" class="settings-link-btn" (click)="logout()">
                  <div class="settings-link__left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                      <polyline points="16 17 21 12 16 7"></polyline>
                      <line x1="21" x2="9" y1="12" y2="12"></line>
                    </svg>
                    <span>Sair da conta</span>
                  </div>
                  <span class="chevron" aria-hidden="true">&rsaquo;</span>
                </button>
              </li>
            </ul>
            @if (settingsFeedback(); as message) {
              <p class="action-feedback-toast" role="status">{{ message }}</p>
            }
          </nav>
        </div>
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

    .profile-page {
      padding: 48px 24px 80px;

      &__container {
        max-width: 1152px;
        margin: 0 auto;
      }
    }

    .profile-layout {
      display: grid;
      grid-template-columns: minmax(260px, 1fr) minmax(0, 2.07fr);
      grid-template-rows: auto 1fr;
      grid-template-areas: 'user appointments' 'settings appointments';
      gap: 24px;
      align-items: start;

      &__main {
        grid-area: appointments;
        min-width: 0;
      }
    }

    .user-card {
      grid-area: user;
      background: linear-gradient(150deg, #21291f, var(--color-bg-secondary) 80%);
      border: 1px solid var(--color-border-subtle);
      border-radius: 12px;
      padding: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      overflow-wrap: anywhere;

      app-avatar {
        --avatar-size: 128px;
        --avatar-border: 2px;
        --avatar-font-size: 1.75rem;
        --avatar-filter: grayscale(1);
        margin-bottom: 24px;
      }

      &__name {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.375rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0 0 6px;
      }

      &__email {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0 0 24px;
      }

      .edit-link {
        width: 100%;
        padding: 12px;
        text-align: center;
        color: var(--color-dark-grey);
        background: var(--color-main-green);
        border-radius: 8px;
        text-decoration: none;
        font-weight: 700;
      }
    }

    .settings-card {
      grid-area: settings;
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;

      &__header {
        display: flex;
        align-items: center;
        gap: 10px;

        .gear-icon {
          color: var(--color-main-green, #94fb6c);
        }
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.125rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      .settings-list {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .settings-link,
      .settings-link-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        border-radius: 10px;
        background: transparent;
        border: none;
        color: var(--color-main-white, #f1f1f1);
        text-decoration: none;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        cursor: pointer;
        transition: background-color 0.2s;

        &:hover {
          background-color: #222424;
          color: var(--color-main-green, #94fb6c);
        }

        &__left {
          display: flex;
          align-items: center;
          gap: 12px;

          svg {
            color: var(--color-subtitle-grey, #b5b5b5);
          }
        }

        .chevron {
          font-size: 1.25rem;
          color: var(--color-subtitle-grey, #b5b5b5);
        }
      }
    }

    .appointments-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 2rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      .history-toggle {
        background: transparent;
        border: none;
        color: var(--color-main-green, #94fb6c);
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        padding: 6px 12px;
        border-radius: 8px;
        transition: background-color 0.2s;

        &:hover {
          background-color: rgba(148, 251, 108, 0.1);
          text-decoration: underline;
        }
      }
    }

    .appointments-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .action-feedback-toast {
      padding: 12px 16px;
      background-color: rgba(148, 251, 108, 0.1);
      border: 1px solid var(--color-main-green, #94fb6c);
      border-radius: 10px;
      color: var(--color-main-green, #94fb6c);
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.875rem;
      margin-bottom: 16px;
    }

    :is(a,button):focus-visible {
      outline: 2px solid var(--color-main-green);
      outline-offset: 3px;
    }

    h1[tabindex="-1"]:focus { outline: none; }

    @media (max-width: 760px) {
      .profile-page { padding: 20px 16px 64px; }

      .profile-layout {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto;
        grid-template-areas: 'user' 'appointments' 'settings';
        gap: 32px;
      }

      .user-card {
        padding: 24px 20px 20px;
        border-radius: 16px;

        app-avatar { --avatar-size: 88px; margin-bottom: 16px; }
      }

      .appointments-header {
        flex-wrap: wrap;
        gap: 6px;

        &__title { font-size: 1.25rem; }
        .history-toggle { padding-inline: 0; }
      }
    }
  `,
})
export class ProfilePageComponent {
  private readonly appointmentsService = inject(AppointmentsService);
  protected readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly user = this.appointmentsService.currentUser;
  viewHistory = signal(false);
  actionFeedback = signal<string | null>(null);
  settingsFeedback = signal<string | null>(null);
  protected readonly profileSaved = this.router.currentNavigation()?.extras.info === 'profile-saved';
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');

  constructor() {
    afterNextRender(() => this.heading().nativeElement.focus());
  }

  displayedAppointments = computed(() => {
    if (this.viewHistory()) {
      return this.appointmentsService.historyAppointments();
    }
    return this.appointmentsService.activeAppointments();
  });

  toggleViewMode(): void {
    this.viewHistory.update((val) => !val);
  }

  toggleNotificationsNotice(): void {
    this.settingsFeedback.set('Envio de notificações por e-mail indisponível no modo demonstração.');
  }

  togglePrivacyNotice(): void {
    this.settingsFeedback.set('As preferências de privacidade estarão disponíveis após a integração da conta.');
  }

  async onCancelAppointment(id: string): Promise<void> {
    this.heading().nativeElement.focus();
    try {
      await this.appointmentsService.cancelAppointment(id);
      this.actionFeedback.set('Agendamento cancelado com sucesso. Ele foi movido para o histórico.');
    } catch (error) {
      this.actionFeedback.set(apiErrorMessage(error, 'Não foi possível cancelar o agendamento.'));
    }
  }

  logout(): void {
    this.auth.logout();
  }

  onRescheduleAppointment(id: string): void {
    const apt = this.appointmentsService.appointments().find((a) => a.id === id);
    if (apt) {
      this.router.navigate(['/servicos', apt.clinicId], { queryParams: { reagendar: apt.id } });
    }
  }

  onViewDetails(id: string): void {
    const apt = this.appointmentsService.appointments().find((a) => a.id === id);
    if (apt) {
      this.actionFeedback.set(apt.status === 'CONCLUIDO'
        ? 'O resultado do atendimento estará disponível após a integração com a clínica.'
        : `Detalhes do atendimento: ${apt.serviceName} com ${apt.professionalName} em ${apt.location}.`);
    }
  }

  handleExploreServices(): void {
    this.router.navigate(['/servicos']);
  }
}

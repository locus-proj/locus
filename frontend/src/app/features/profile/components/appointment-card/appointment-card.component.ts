import { Component, input, output } from '@angular/core';
import { Appointment } from '../../../../shared/models/appointment.model';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

@Component({
  selector: 'app-appointment-card',
  imports: [BadgeComponent, ButtonComponent],
  template: `
    <article class="appointment-card" [class.appointment-card--cancelled]="appointment().status === 'CANCELADO'">
      <div class="appointment-card__body">
        <div class="appointment-card__meta">
          <!-- Badge de Status -->
          @if (appointment().status === 'CONFIRMADO') {
            <app-badge variant="success" size="sm">Confirmado</app-badge>
          } @else if (appointment().status === 'PENDENTE') {
            <app-badge variant="pending" size="sm">Pendente</app-badge>
          } @else if (appointment().status === 'CONCLUIDO') {
            <app-badge variant="neutral" size="sm">Concluído</app-badge>
          } @else {
            <app-badge variant="error" size="sm">Cancelado</app-badge>
          }

          <!-- Data e Horário -->
          <span class="appointment-card__datetime">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>{{ appointment().dateTime }}</span>
          </span>
        </div>

        <h2 class="appointment-card__title">{{ appointment().serviceName }}</h2>
        <p class="appointment-card__subtitle">{{ appointment().professionalName }}</p>
      </div>

      @if (appointment().status !== 'CANCELADO') {
        <div class="appointment-card__actions">
          @if (appointment().status === 'CONFIRMADO') {
            <app-button
              type="button"
              variant="neutral"
              size="sm"
              [fullWidth]="true"
              (clicked)="rescheduleClicked.emit(appointment().id)"
            >
              Reagendar
            </app-button>

            <app-button
              class="cancel-appointment"
              type="button"
              variant="neutral"
              size="sm"
              [fullWidth]="true"
              (clicked)="cancelClicked.emit(appointment().id)"
            >
              Cancelar
            </app-button>
          } @else if (appointment().status === 'PENDENTE') {
            <app-button
              type="button"
              variant="neutral"
              size="sm"
              [fullWidth]="true"
              (clicked)="detailsClicked.emit(appointment().id)"
            >
              Detalhes
            </app-button>
          } @else if (appointment().status === 'CONCLUIDO') {
            <app-button
              type="button"
              variant="ghost"
              size="sm"
              [fullWidth]="true"
              (clicked)="detailsClicked.emit(appointment().id)"
            >
              Ver Resultado
            </app-button>
          }
        </div>
      }

      @if (appointment().location) {
        <div class="appointment-card__location">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>{{ appointment().location }} ({{ appointment().clinicName }})</span>
        </div>
      }
    </article>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .appointment-card {
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      padding: 24px;
      border-inline-start: 4px solid var(--color-subtitle-grey);
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 8px 16px;

      &--cancelled {
        border-inline-start-color: var(--color-status-error);
      }

      &__body {
        display: grid;
        gap: 8px;
      }

      &__meta {
        --badge-radius: 4px;
        --badge-pending-background: #183237;
        --badge-pending-border: #183237;
        --badge-neutral-background: #323534;
        --color-status-pending: #82ecf6;
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }

      &__datetime {
        display: flex;
        align-items: center;
        gap: 6px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        color: var(--color-subtitle-grey, #b5b5b5);

        svg {
          color: var(--color-subtitle-grey, #b5b5b5);
        }
      }

      &__actions {
        display: flex;
        align-items: stretch;
        gap: 8px;
        --button-neutral-background: transparent;
        --button-neutral-border: #929692;

        .cancel-appointment {
          --button-neutral-background: #323534;
          --button-neutral-border: #323534;
        }
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__subtitle {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }

      &__location {
        grid-column: 1 / -1;
        display: flex;
        align-items: center;
        gap: 6px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        color: var(--color-subtitle-grey);

        svg {
          color: var(--color-main-green, #94fb6c);
        }
      }
    }

    @media (max-width: 1000px) {
      .appointment-card {
        grid-template-columns: minmax(0, 1fr);

        &__actions {
          margin-top: 8px;
          display: grid;
          grid-auto-columns: minmax(0, 1fr);
          grid-auto-flow: column;
        }
      }
    }
  `,
})
export class AppointmentCardComponent {
  readonly appointment = input.required<Appointment>();

  readonly cancelClicked = output<string>();
  readonly rescheduleClicked = output<string>();
  readonly detailsClicked = output<string>();
}

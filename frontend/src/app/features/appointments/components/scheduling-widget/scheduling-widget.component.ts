import { Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../../core/api.models';
import { AuthService } from '../../../../core/auth.service';
import { ClinicDetail } from '../../../services/services.model';
import { AppointmentsService, calendarDate } from '../../appointments.service';
import { Appointment } from '../../../../shared/models/appointment.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

export interface CalendarDay {
  dayNumber: number;
  isCurrentMonth: boolean;
  hasVacancy: boolean;
}

@Component({
  selector: 'app-scheduling-widget',
  imports: [FormsModule, RouterLink, ButtonComponent],
  template: `
    <div class="scheduling-widget" role="region" aria-label="Agendamento de Triagem">
      <h2 class="scheduling-widget__title">{{ rescheduleId() ? 'Reagendamento de Triagem' : 'Agendamento de Triagem' }}</h2>

      @if (completedBooking(); as booking) {
        <!-- Estado de Sucesso / Confirmação -->
        <div class="success-card" role="status">
          <div class="success-card__icon" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="9 12 11 14 15 10"></polyline>
            </svg>
          </div>

          <h3 class="success-card__title">{{ rescheduleId() ? 'Reagendamento Simulado' : 'Agendamento Simulado' }}</h3>
          <p class="success-card__desc">
            Data e horário registrados nesta demonstração: <strong>{{ booking.dateTime }}</strong>.
          </p>

          <div class="success-card__actions">
            <a routerLink="/perfil" class="profile-link">
              Ver Meus Agendamentos
            </a>

            @if (!rescheduleId()) {
            <button
              type="button"
              class="reset-btn"
              (click)="resetForm()"
            >
              Agendar outro atendimento
            </button>
            }
          </div>
        </div>
      } @else if (rescheduleId() && !originalAppointment()) {
        <p role="status">Agendamento indisponível para reagendamento.</p>
        <a routerLink="/perfil">Voltar para Meus Agendamentos</a>
      } @else {
        <!-- Formulário de Agendamento -->
        <form (ngSubmit)="handleConfirmBooking()" class="scheduling-form">
          <!-- Campo 1: Especialidade / Serviço -->
          <div class="form-field">
            <label for="service-select" class="field-label">Especialidade / Serviço</label>
            <div class="select-wrapper">
              <select
                id="service-select"
                [ngModel]="selectedServiceId()"
                (ngModelChange)="selectedServiceId.set($event)"
                name="service"
                class="field-select"
                [disabled]="!!originalAppointment()"
                required
              >
                @for (serv of clinic().servicesOffered; track serv.id) {
                  <option [value]="serv.id">{{ serv.name }}</option>
                }
              </select>
              <span class="select-arrow" aria-hidden="true">▾</span>
            </div>
          </div>

          <!-- Campo 2: Calendário Interativo -->
          <div class="calendar-section">
            <div class="calendar-header">
              <span class="calendar-label">Data Preferencial</span>
              <div class="month-navigator">
                <button
                  type="button"
                  class="month-btn"
                  (click)="prevMonth()"
                  [disabled]="!canGoToPreviousMonth()"
                  aria-label="Mês anterior"
                >
                  &lsaquo;
                </button>
                <span class="current-month">{{ currentMonthName() }} {{ currentYear() }}</span>
                <button
                  type="button"
                  class="month-btn"
                  (click)="nextMonth()"
                  aria-label="Próximo mês"
                >
                  &rsaquo;
                </button>
              </div>
            </div>

            <div class="calendar-grid">
              <!-- Dias da Semana -->
              <div class="weekdays-row" aria-hidden="true">
                <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
              </div>

              <!-- Células dos Dias -->
              <div class="days-matrix" role="group" aria-label="Dias do mês">
                @for (cell of calendarDays(); track $index) {
                  @if (!cell.isCurrentMonth) {
                    <div class="day-cell day-cell--empty" aria-hidden="true"></div>
                  } @else {
                    <button
                      type="button"
                      class="day-cell"
                      [class.day-cell--has-vacancy]="cell.hasVacancy"
                      [class.day-cell--selected]="selectedDay() === cell.dayNumber"
                      [disabled]="!cell.hasVacancy"
                      (click)="selectDay(cell.dayNumber)"
                      [attr.aria-pressed]="selectedDay() === cell.dayNumber"
                      [attr.aria-label]="cell.dayNumber + ' de ' + currentMonthName()"
                    >
                      <span class="day-number">{{ cell.dayNumber }}</span>
                    </button>
                  }
                }
              </div>
            </div>

            <!-- Legenda do Calendário (Figma) -->
            <div class="calendar-legend">
              <span class="legend-item">
                <span class="dot dot--green"></span>
                <span>Com vaga</span>
              </span>
              <span class="legend-item">
                <span class="dot dot--grey"></span>
                <span>Sem vaga</span>
              </span>
            </div>
          </div>

          <!-- Campo 3: Horários Disponíveis -->
          <div class="time-slots-section">
            <h3 class="slots-title">
              Horários disponíveis{{ selectedDay() ? ' · dia ' + selectedDay() : '' }}
            </h3>

            <div class="slots-list" role="group" aria-label="Selecione um horário">
              @if (!selectedDay()) {
                <p class="scheduling-disclaimer">Selecione um dia com vaga.</p>
              }
              @for (slot of timeSlots(); track slot.id) {
                <button
                  type="button"
                  class="slot-card"
                  [class.slot-card--selected]="selectedSlot()?.id === slot.id"
                  [class.slot-card--disabled]="!slot.isAvailable"
                  [disabled]="!slot.isAvailable"
                  (click)="selectedSlotId.set(slot.id)"
                  [attr.aria-pressed]="selectedSlot()?.id === slot.id"
                >
                  <div class="slot-card__info">
                    <span class="slot-card__time">{{ slot.time }}</span>
                    <span class="slot-card__attendant">{{ slot.professional }}</span>
                  </div>

                  @if (selectedSlot()?.id === slot.id) {
                    <div class="slot-card__check" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </div>
                  }
                </button>
              }
            </div>
          </div>

          <!-- Campo 4: Observações Opcionais -->
          <div class="form-field">
            <label for="booking-notes" class="field-label">Observações (opcional)</label>
            <textarea
              id="booking-notes"
              [(ngModel)]="notes"
              name="notes"
              rows="2"
              class="field-textarea"
              placeholder="Ex: primeira vez em atendimento psicológico, etc."
            ></textarea>
          </div>

          <!-- Botão de Ação -->
          <div class="form-submit">
            <app-button
              type="submit"
              variant="primary"
              size="lg"
              [fullWidth]="true"
              [disabled]="!selectedSlot()"
            >
              {{ rescheduleId() ? 'Confirmar Reagendamento' : 'Confirmar Agendamento' }}
            </app-button>
          </div>

          <!-- Disclaimer Informativo -->
          @if (bookingError()) {
            <p class="scheduling-disclaimer" role="alert">{{ bookingError() }}</p>
          }
          <p class="scheduling-disclaimer">
            Agendamento demonstrativo. Nenhum e-mail será enviado. A triagem não garante continuidade automática do tratamento.
          </p>
        </form>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .scheduling-widget {
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      padding: 28px 24px;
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
    }

    .scheduling-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .field-label {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--color-subtitle-grey, #b5b5b5);
      }

      .select-wrapper {
        position: relative;
        display: flex;
        align-items: center;

        .field-select {
          appearance: none;
          width: 100%;
          background-color: #121414;
          border: 1px solid var(--color-border-subtle, #252828);
          border-radius: 10px;
          padding: 12px 36px 12px 14px;
          color: var(--color-main-white, #f1f1f1);
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.875rem;
          outline: none;
          cursor: pointer;

          &:focus {
            border-color: var(--color-main-green, #94fb6c);
          }
        }

        .select-arrow {
          position: absolute;
          right: 14px;
          color: var(--color-subtitle-grey, #b5b5b5);
          pointer-events: none;
        }
      }

      .field-textarea {
        background-color: #121414;
        border: 1px solid var(--color-border-subtle, #252828);
        border-radius: 10px;
        padding: 12px 14px;
        color: var(--color-main-white, #f1f1f1);
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        outline: none;
        resize: vertical;

        &:focus {
          border-color: var(--color-main-green, #94fb6c);
        }

        &::placeholder {
          color: rgba(181, 181, 181, 0.4);
        }
      }
    }

    .calendar-section {
      background-color: #121414;
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .calendar-header {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .calendar-label {
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--color-main-white, #f1f1f1);
        }

        .month-navigator {
          display: flex;
          align-items: center;
          gap: 8px;

          .current-month {
            font-family: var(--font-secondary, 'Inter', sans-serif);
            font-size: 0.8125rem;
            font-weight: 600;
            color: var(--color-main-white, #f1f1f1);
          }

          .month-btn {
            background: transparent;
            border: none;
            color: var(--color-subtitle-grey, #b5b5b5);
            font-size: 1.125rem;
            cursor: pointer;
            padding: 2px 6px;
            border-radius: 4px;

            &:hover {
              color: var(--color-main-green, #94fb6c);
            }
          }
        }
      }

      .weekdays-row {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        text-align: center;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.6875rem;
        font-weight: 600;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin-bottom: 6px;
      }

      .days-matrix {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 4px;

        .day-cell {
          padding: 0;
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: 1px solid transparent;
          border-radius: 8px;
          color: var(--color-subtitle-grey, #b5b5b5);
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.8125rem;
          cursor: pointer;
          transition: border-color 0.2s;

          &:disabled {
            opacity: 0.3;
            cursor: not-allowed;
          }

          &--has-vacancy {
            border-color: rgba(148, 251, 108, .36);
            background-color: rgba(148, 251, 108, .12);
            color: var(--color-main-white, #f1f1f1);
            font-weight: 600;

            &:hover:not(:disabled) {
              border-color: var(--color-main-green, #94fb6c);
              color: var(--color-main-green, #94fb6c);
            }
          }

          &--selected {
            background-color: var(--color-main-green, #94fb6c) !important;
            color: var(--color-dark-grey, #121414) !important;
            font-weight: 700 !important;
          }

          &--empty {
            pointer-events: none;
          }
        }
      }

      .calendar-legend {
        display: flex;
        gap: 16px;
        padding-top: 8px;
        border-top: 1px solid #1a1c1c;

        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.75rem;
          color: var(--color-subtitle-grey, #b5b5b5);

          .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;

            &--green {
              background-color: var(--color-main-green, #94fb6c);
            }

            &--grey {
              background-color: #383c3c;
            }
          }
        }
      }
    }

    .time-slots-section {
      display: flex;
      flex-direction: column;
      gap: 12px;

      .slots-title {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      .slots-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .slot-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background-color: #121414;
        border: 1px solid var(--color-border-subtle, #252828);
        border-radius: 10px;
        padding: 12px 16px;
        cursor: pointer;
        text-align: left;
        transition: border-color 0.2s;

        &__info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        &__time {
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.9375rem;
          font-weight: 700;
          color: var(--color-main-white, #f1f1f1);
        }

        &__attendant {
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.75rem;
          color: var(--color-subtitle-grey, #b5b5b5);
        }

        &:hover:not(:disabled):not(.slot-card--selected) {
          border-color: rgba(148, 251, 108, 0.4);
        }

        &--disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        &--selected {
          background-color: var(--color-main-green, #94fb6c);
          border-color: var(--color-main-green, #94fb6c);

          .slot-card__time {
            color: var(--color-dark-grey, #121414);
          }

          .slot-card__attendant {
            color: #243520;
          }

          .slot-card__check {
            color: var(--color-dark-grey, #121414);
          }
        }
      }
    }

    .form-submit {
      width: 100%;
    }

    .scheduling-disclaimer {
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.75rem;
      color: var(--color-subtitle-grey, #b5b5b5);
      line-height: 1.45;
      text-align: center;
      margin: 0;
    }

    .success-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 24px 16px;
      gap: 16px;

      &__icon {
        color: var(--color-main-green, #94fb6c);
      }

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

        strong {
          color: var(--color-main-white, #f1f1f1);
        }
      }

      &__actions {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 12px;

        .profile-link {
          background: var(--color-main-green);
          border-radius: 8px;
          color: var(--color-bg-primary);
          font-weight: 700;
          padding: 14px;
          text-align: center;
          text-decoration: none;
          display: block;
          width: 100%;
        }

        .reset-btn {
          background: transparent;
          border: none;
          color: var(--color-main-green, #94fb6c);
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.8125rem;
          font-weight: 600;
          cursor: pointer;
          padding: 8px;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
    @media (max-width: 480px) {
      .scheduling-widget { padding: 20px 14px; }
      .calendar-section {
        padding: 10px;
        .calendar-header { flex-wrap: wrap; gap: 8px; }
      }
      app-button { --button-large-inline-padding: 12px; }
    }
  `,
})
export class SchedulingWidgetComponent {
  private readonly appointmentsService = inject(AppointmentsService);
  private readonly today = signal(new Date());
  private readonly visibleMonth = signal(new Date(this.today().getFullYear(), this.today().getMonth(), 1));

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly submitting = signal(false);

  readonly clinic = input.required<ClinicDetail>();
  readonly rescheduleId = input<string>();

  constructor() {
    effect(() => void this.appointmentsService.loadVagas(this.clinic().id));
  }

  readonly originalAppointment = computed(() => {
    const id = this.rescheduleId();
    return id ? this.appointmentsService.findReschedulable(id, this.clinic().id) : undefined;
  });

  private readonly context = computed(() => ({ clinic: this.clinic(), id: this.rescheduleId() }));
  readonly completedBooking = linkedSignal<unknown, Appointment | null>({
    source: this.context,
    computation: () => null,
  });
  readonly notes = linkedSignal({
    source: this.context,
    computation: () => this.originalAppointment()?.notes ?? '',
  });
  readonly selectedServiceId = linkedSignal({
    source: this.context,
    computation: ({ clinic }) => this.originalAppointment()?.serviceId ?? clinic.servicesOffered[0]?.id ?? '',
  });

  readonly currentYear = computed(() => this.visibleMonth().getFullYear());
  readonly currentMonthName = computed(() => {
    const month = this.visibleMonth().toLocaleDateString('pt-BR', { month: 'long' });
    return month.charAt(0).toUpperCase() + month.slice(1);
  });
  readonly canGoToPreviousMonth = computed(() =>
    this.visibleMonth().getTime() > new Date(this.today().getFullYear(), this.today().getMonth(), 1).getTime(),
  );

  private readonly selectionContext = computed(() => ({
    month: this.visibleMonth(),
    service: this.selectedServiceId(),
    context: this.context(),
  }));
  readonly selectedDay = linkedSignal<unknown, number | null>({
    source: this.selectionContext,
    computation: () => null,
  });
  private readonly selectedDate = computed(() => {
    const day = this.selectedDay();
    return day === null ? null : this.dateForDay(day);
  });
  readonly selectedSlotId = linkedSignal<string | null, string | null>({
    source: this.selectedDate,
    computation: () => null,
  });
  readonly bookingError = linkedSignal<unknown, string | null>({
    source: this.selectionContext,
    computation: () => null,
  });

  readonly calendarDays = computed(() => {
    const month = this.visibleMonth();
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const days: CalendarDay[] = Array.from({ length: month.getDay() }, () => ({
      dayNumber: 0,
      isCurrentMonth: false,
      hasVacancy: false,
    }));
    for (let day = 1; day <= lastDay; day++) {
      days.push({
        dayNumber: day,
        isCurrentMonth: true,
        hasVacancy: this.slotsForDate(this.dateForDay(day)).some((slot) => slot.isAvailable),
      });
    }
    return days;
  });

  readonly timeSlots = computed(() => {
    const date = this.selectedDate();
    return date ? this.slotsForDate(date) : [];
  });

  readonly selectedSlot = computed(() =>
    this.timeSlots().find((slot) => slot.id === this.selectedSlotId() && slot.isAvailable),
  );

  selectDay(day: number): void {
    this.today.set(new Date());
    const available = this.calendarDays().some((cell) => cell.dayNumber === day && cell.hasVacancy);
    if (!available) return;

    if (day !== this.selectedDay()) this.selectedSlotId.set(null);
    this.selectedDay.set(day);
    this.bookingError.set(null);
  }

  prevMonth(): void {
    this.today.set(new Date());
    if (this.canGoToPreviousMonth()) this.moveMonth(-1);
  }

  nextMonth(): void {
    this.today.set(new Date());
    this.moveMonth(1);
  }

  async handleConfirmBooking(): Promise<void> {
    if (this.completedBooking() || this.submitting()) return;
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/auth/login'], { queryParams: { retorno: this.router.url } });
      return;
    }

    const clinic = this.clinic();
    const service = clinic.servicesOffered.find((item) => item.id === this.selectedServiceId());
    const date = this.selectedDate();
    const slotId = this.selectedSlotId();
    if (!service || !date || !slotId) return;

    const payload = {
      clinicId: clinic.id,
      clinicName: clinic.name,
      serviceId: service.id,
      serviceName: service.name,
      date,
      slotId,
      notes: this.notes(),
      location: clinic.location,
    };
    const id = this.rescheduleId();
    this.submitting.set(true);
    try {
      const booking = id
        ? await this.appointmentsService.rescheduleAppointment(id, payload)
        : await this.appointmentsService.bookAppointment(payload);
      this.completedBooking.set(booking);
    } catch (error) {
      this.selectedSlotId.set(null);
      this.bookingError.set(
        apiErrorMessage(error, 'Horário indisponível. Selecione outra data ou horário.'),
      );
    } finally {
      this.submitting.set(false);
      this.today.set(new Date());
    }
  }

  resetForm(): void {
    this.completedBooking.set(null);
    this.selectedDay.set(null);
    this.selectedSlotId.set(null);
    this.notes.set('');
  }

  private slotsForDate(date: string) {
    const today = this.today();
    if (date < calendarDate(today.getFullYear(), today.getMonth(), today.getDate())) return [];
    return this.appointmentsService.getTimeSlots(this.clinic().id, date);
  }

  private dateForDay(day: number): string {
    const month = this.visibleMonth();
    return calendarDate(month.getFullYear(), month.getMonth(), day);
  }

  private moveMonth(delta: number): void {
    const month = this.visibleMonth();
    this.visibleMonth.set(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  }
}

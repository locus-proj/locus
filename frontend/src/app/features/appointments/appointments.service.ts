import { HttpClient } from '@angular/common/http';
import { Service, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AgendamentoResponse,
  PaginaResponse,
  StatusAgendamento,
  VagaResponse,
} from '../../core/api.models';
import { AuthService } from '../../core/auth.service';
import { DemoProfileService } from '../../core/demo-profile.service';
import { Appointment } from '../../shared/models/appointment.model';

export interface TimeSlot {
  id: string;
  time: string;
  startTime: string;
  endTime: string;
  professional: string;
  isAvailable: boolean;
}

export interface BookingPayload {
  clinicId: string;
  clinicName: string;
  serviceId: string;
  serviceName: string;
  date: string;
  slotId: string;
  notes?: string;
  location?: string;
}

export function calendarDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' });
const hhmm = (time: string) => time.slice(0, 5);

const STATUS: Record<StatusAgendamento, Appointment['status']> = {
  PENDENTE: 'PENDENTE',
  CONFIRMADO: 'CONFIRMADO',
  COMPARECEU: 'CONCLUIDO',
  RECUSADO: 'CANCELADO',
  CANCELADO: 'CANCELADO',
  NAO_COMPARECEU: 'CANCELADO',
};

function toAppointment(a: AgendamentoResponse, userId: string): Appointment {
  const label = dateFormatter
    .format(new Date(`${a.data}T00:00:00`))
    .replace(' de ', ' ')
    .replace('.', '');
  return {
    id: String(a.id),
    userId,
    clinicId: String(a.idOferta),
    clinicName: a.servico,
    serviceId: String(a.idOferta),
    serviceName: a.servico,
    dateTime: `${label}, ${hhmm(a.horaInicio)}`,
    date: a.data,
    startTime: hhmm(a.horaInicio),
    endTime: hhmm(a.horaFim),
    professionalName: a.profissional ?? 'A definir',
    status: STATUS[a.status],
    notes: a.observacoes ?? undefined,
    location: a.instituicao,
  };
}

/** Agendamentos do usuário e vagas livres, via Locus API. */
@Service()
export class AppointmentsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly api = environment.apiUrl;
  private readonly records = signal<Appointment[]>([]);
  private readonly vagas = signal<Record<string, VagaResponse[]>>({});

  readonly currentUser = inject(DemoProfileService).user;
  readonly appointments = this.records.asReadonly();
  readonly loading = signal(false);

  readonly activeAppointments = computed(() =>
    this.appointments().filter((a) => a.status === 'CONFIRMADO' || a.status === 'PENDENTE'),
  );

  readonly historyAppointments = computed(() =>
    this.appointments().filter((a) => a.status === 'CONCLUIDO' || a.status === 'CANCELADO'),
  );

  constructor() {
    // Recarrega "Meus agendamentos" sempre que o usuário logado muda.
    effect(() => {
      const user = this.auth.currentUser();
      if (user) void this.loadMine();
      else this.records.set([]);
    });
  }

  async loadMine(): Promise<void> {
    this.loading.set(true);
    try {
      const page = await firstValueFrom(
        this.http.get<PaginaResponse<AgendamentoResponse>>(`${this.api}/agendamentos/meus`, {
          params: { size: 100 },
        }),
      );
      const userId = this.currentUser().id;
      this.records.set(page.conteudo.map((a) => toAppointment(a, userId)));
    } finally {
      this.loading.set(false);
    }
  }

  /** Busca as vagas livres do serviço nos próximos 90 dias (GET /servicos/{id}/vagas). */
  async loadVagas(clinicId: string, force = false): Promise<void> {
    if (!clinicId || (!force && this.vagas()[clinicId])) return;
    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 90);
    const de = calendarDate(today.getFullYear(), today.getMonth(), today.getDate());
    const ate = calendarDate(end.getFullYear(), end.getMonth(), end.getDate());
    try {
      const list = await firstValueFrom(
        this.http.get<VagaResponse[]>(`${this.api}/servicos/${clinicId}/vagas`, {
          params: { de, ate },
        }),
      );
      this.vagas.update((v) => ({ ...v, [clinicId]: list }));
    } catch {
      this.vagas.update((v) => ({ ...v, [clinicId]: [] }));
    }
  }

  getTimeSlots(clinicId: string, date: string): TimeSlot[] {
    const now = new Date();
    return (this.vagas()[clinicId] ?? [])
      .filter((v) => v.data === date)
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
      .map((v) => ({
        id: String(v.id),
        time: `${hhmm(v.horaInicio)} — ${hhmm(v.horaFim)}`,
        startTime: hhmm(v.horaInicio),
        endTime: hhmm(v.horaFim),
        professional: v.profissional ?? 'Equipe de triagem',
        isAvailable: v.status === 'LIBERADO' && new Date(`${v.data}T${hhmm(v.horaInicio)}:00`) > now,
      }));
  }

  /** POST /agendamentos — solicita a vaga escolhida. Lança erro HTTP em caso de falha. */
  async bookAppointment(payload: BookingPayload): Promise<Appointment> {
    const res = await firstValueFrom(
      this.http.post<AgendamentoResponse>(`${this.api}/agendamentos`, {
        idVaga: Number(payload.slotId),
        observacoes: payload.notes || null,
      }),
    );
    const apt = toAppointment(res, this.currentUser().id);
    this.records.update((list) => [apt, ...list]);
    void this.loadVagas(payload.clinicId, true);
    return apt;
  }

  async cancelAppointment(appointmentId: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.patch<AgendamentoResponse>(`${this.api}/agendamentos/${appointmentId}/cancelar`, {}),
    );
    const updated = toAppointment(res, this.currentUser().id);
    this.records.update((list) => list.map((a) => (a.id === appointmentId ? updated : a)));
  }

  findReschedulable(appointmentId: string, clinicId: string): Appointment | undefined {
    return this.activeAppointments().find(
      (item) => item.id === appointmentId && item.clinicId === clinicId,
    );
  }

  /** PATCH /agendamentos/{id}/reagendar — troca a vaga do agendamento. */
  async rescheduleAppointment(appointmentId: string, payload: BookingPayload): Promise<Appointment> {
    const res = await firstValueFrom(
      this.http.patch<AgendamentoResponse>(`${this.api}/agendamentos/${appointmentId}/reagendar`, {
        idNovaVaga: Number(payload.slotId),
      }),
    );
    const updated = toAppointment(res, this.currentUser().id);
    this.records.update((list) => [updated, ...list.filter((a) => a.id !== appointmentId)]);
    void this.loadVagas(payload.clinicId, true);
    return updated;
  }
}

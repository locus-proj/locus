import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AgendamentoResponse, VagaResponse } from '../../core/api.models';
import { AppointmentsService } from './appointments.service';

const vaga = (id: number, status: VagaResponse['status']): VagaResponse => ({
  id,
  data: '2099-03-10',
  horaInicio: '09:00:00',
  horaFim: '10:00:00',
  status,
  profissional: 'Ana Souza',
});

const agendamento: AgendamentoResponse = {
  id: 7,
  status: 'PENDENTE',
  dataSolicitacao: '2099-03-01T10:00:00',
  idVaga: 1,
  data: '2099-03-10',
  horaInicio: '09:00:00',
  horaFim: '10:00:00',
  idOferta: 3,
  servico: 'Psicoterapia Individual',
  categoria: 'PSICOLOGIA',
  instituicao: 'UNIT-PE',
  profissional: 'Ana Souza',
};

const payload = {
  clinicId: '3',
  clinicName: 'Psicoterapia',
  serviceId: '3',
  serviceName: 'Psicoterapia',
  date: '2099-03-10',
  slotId: '1',
  notes: 'Primeira consulta',
};

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AppointmentsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function book(): Promise<void> {
    const booking = service.bookAppointment(payload);
    const req = http.expectOne('/api/v1/agendamentos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ idVaga: 1, observacoes: 'Primeira consulta' });
    req.flush(agendamento);
    await booking;
    http.expectOne((r) => r.url === '/api/v1/servicos/3/vagas').flush([]);
  }

  it('converte as vagas da API em horários, marcando só as liberadas como disponíveis', async () => {
    const load = service.loadVagas('3');
    http
      .expectOne((r) => r.url === '/api/v1/servicos/3/vagas')
      .flush([vaga(1, 'LIBERADO'), vaga(2, 'RESERVADO')]);
    await load;

    const slots = service.getTimeSlots('3', '2099-03-10');
    expect(slots.map((s) => [s.id, s.time, s.isAvailable])).toEqual([
      ['1', '09:00 — 10:00', true],
      ['2', '09:00 — 10:00', false],
    ]);
    expect(service.getTimeSlots('3', '2099-03-11')).toEqual([]);
  });

  it('solicita o agendamento com a vaga escolhida e o adiciona à lista', async () => {
    await book();
    const [apt] = service.activeAppointments();
    expect(apt.id).toBe('7');
    expect(apt.status).toBe('PENDENTE');
    expect(apt.startTime).toBe('09:00');
  });

  it('move o agendamento cancelado para o histórico', async () => {
    await book();
    const cancel = service.cancelAppointment('7');
    const req = http.expectOne('/api/v1/agendamentos/7/cancelar');
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...agendamento, status: 'CANCELADO' });
    await cancel;

    expect(service.activeAppointments()).toEqual([]);
    expect(service.historyAppointments().map((a) => a.status)).toEqual(['CANCELADO']);
  });
});

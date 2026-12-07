import { Appointment } from '../../shared/models/appointment.model';
import { MOCK_CLINICS } from '../services/services.mock';

export interface TimeSlot {
  id: string;
  time: string;
  startTime: string;
  endTime: string;
  professional: string;
  isAvailable: boolean;
}

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    userId: 'user-barbara',
    clinicId: 'nucleo-psicologia',
    clinicName: 'Núcleo de Psicologia Aplicada',
    serviceId: 'psicoterapia-ind',
    serviceName: 'Psicoterapia Individual',
    dateTime: '15 Out, 14:30',
    date: '2026-10-15',
    startTime: '14:30',
    endTime: '15:30',
    professionalName: 'Ana Souza · Estudante, supervisão Dra. Clara',
    status: 'CONFIRMADO',
    location: 'Sala 8, Bloco 1',
  },
  {
    id: 'apt-2',
    userId: 'user-barbara',
    clinicId: 'laboratorio-fisioterapia',
    clinicName: 'Laboratório de Fisioterapia',
    serviceId: 'fisio-ortopedica',
    serviceName: 'Reabilitação Ortopédica',
    dateTime: '22 Out, 09:00',
    date: '2026-10-22',
    startTime: '09:00',
    endTime: '10:00',
    professionalName: 'Rafael Lima · Estudante, supervisão Dr. Marcos Vieira',
    status: 'PENDENTE',
    location: 'Sala 35, Bloco 3',
  },
  {
    id: 'apt-3',
    userId: 'user-barbara',
    clinicId: 'ambulatorio-medico',
    clinicName: 'Ambulatório de Dermatologia',
    serviceId: 'avaliacao-dermato',
    serviceName: 'Avaliação Dermatológica',
    dateTime: '02 Set, 10:15',
    date: '2026-09-02',
    startTime: '10:15',
    endTime: '11:15',
    professionalName: 'Dra. Patrícia Rocha',
    status: 'CONCLUIDO',
    location: 'Bloco de Saúde, Sala 12',
  },
];

const MOCK_TIME_SLOTS: TimeSlot[] = [
  {
    id: 'slot-1',
    time: '09:00 — 10:00',
    startTime: '09:00',
    endTime: '10:00',
    professional: 'Ana Souza — Estudante, superv. Dra. Clara Ferreira',
    isAvailable: true,
  },
  {
    id: 'slot-2',
    time: '10:30 — 11:30',
    startTime: '10:30',
    endTime: '11:30',
    professional: 'Rafael Lima — Estudante, superv. Dra. Clara Ferreira',
    isAvailable: true,
  },
  {
    id: 'slot-3',
    time: '14:00 — 15:00',
    startTime: '14:00',
    endTime: '15:00',
    professional: 'Beatriz Nunes — Estudante, superv. Dr. Marcos Vieira',
    isAvailable: true,
  },
  {
    id: 'slot-4',
    time: '15:30 — 16:30',
    startTime: '15:30',
    endTime: '16:30',
    professional: 'A confirmar',
    isAvailable: false,
  },
];

export function mockTimeSlots(clinicId: string, serviceId: string, weekday: number): TimeSlot[] {
  const clinicIndex = MOCK_CLINICS.findIndex((clinic) => clinic.id === clinicId);
  const serviceIndex = MOCK_CLINICS[clinicIndex]?.servicesOffered.findIndex(
    (service) => service.id === serviceId,
  ) ?? -1;
  if (serviceIndex < 0) return [];

  // The first service follows the Tuesday/Thursday pattern in the prototype.
  const firstDay = 1 + ((clinicIndex + serviceIndex + 1) % 3);
  if (weekday !== firstDay && weekday !== firstDay + 2) return [];
  return MOCK_TIME_SLOTS.map((slot) => ({
    ...slot,
    professional: clinicIndex === 0 ? slot.professional : 'Equipe de triagem',
  }));
}

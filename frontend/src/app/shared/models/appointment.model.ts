/**
 * @provisional Modelo provisório de Agendamento aguardando confirmação de DTOs pelo backend Spring Boot.
 */
export interface Appointment {
  id: string;
  userId: string;
  clinicId: string;
  clinicName: string;
  serviceId: string;
  serviceName: string;
  dateTime: string;
  date: string;
  startTime: string;
  endTime: string;
  professionalName: string;
  supervisorName?: string;
  status: 'CONFIRMADO' | 'PENDENTE' | 'CONCLUIDO' | 'CANCELADO';
  notes?: string;
  location?: string;
}

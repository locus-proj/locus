/**
 * @provisional Modelo provisório de Serviço de Saúde aguardando confirmação de DTOs pelo backend Spring Boot.
 */
export interface HealthService {
  id: string;
  clinicId: string;
  name: string;
  category: string;
  targetAudience?: string;
  cost: 'GRATUITO' | 'TARIFA_SOCIAL' | 'PAGO';
  price?: number;
  durationMinutes?: number;
  isActive: boolean;
}

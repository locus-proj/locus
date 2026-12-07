/**
 * @provisional Modelo provisório de Clínica-Escola aguardando confirmação de DTOs pelo backend Spring Boot.
 */
export interface Clinic {
  id: string;
  name: string;
  category: 'PSICOLOGIA' | 'FISIOTERAPIA' | 'ODONTOLOGIA' | 'ESTETICA' | 'MEDICINA';
  rating: number;
  reviewCount: number;
  location: string;
  address?: string;
  description?: string;
  tags: string[];
  costType: 'GRATUITO' | 'TARIFA_SOCIAL' | 'PARTICULAR';
  priceEstimate?: string;
  imageUrl?: string;
  requirements?: string[];
}

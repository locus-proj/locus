export type ReviewStatus = 'PENDENTE' | 'AJUSTES' | 'APROVADO' | 'REJEITADO';
export interface Review {
  id: number;
  title: string;
  clinic: string;
  kind: string;
  date: string;
  owner: string;
  status: ReviewStatus;
  changes: { field: string; published: string; proposed: string }[];
  message?: string;
}

export type Category = 'Psicologia' | 'Fisioterapia' | 'Odontologia' | 'Estética/Cosmética';
export type Cost = 'Gratuito' | 'Preço social' | 'Pago';

export interface CatalogItem {
  id: number;
  name: string;
  description: string;
  category: Category;
  campus: string;
  cost: Cost;
  price: number | null;
  audience: string;
  clinic: string;
  visible: boolean;
}

export interface Slot {
  id: number;
  professionalId: number;
  date: string;
  start: string;
  end: string;
  specialty: string;
}

export interface Professional {
  id: number;
  name: string;
  title: string;
  clinic: string;
  specialties: string[];
}

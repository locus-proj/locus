import { Clinic } from '../../shared/models/clinic.model';

export interface ClinicServiceOffering {
  id: string;
  name: string;
  description: string;
  icon: 'chat' | 'users' | 'smile' | 'activity' | 'heart';
}

export interface ClinicDetail extends Clinic {
  about: string;
  campus: string;
  distanceKm: number;
  servicesOffered: ClinicServiceOffering[];
  accessRequirements: string[];
}

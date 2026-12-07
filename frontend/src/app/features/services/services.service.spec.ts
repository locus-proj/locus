import { TestBed } from '@angular/core/testing';
import { ServicesService } from './services.service';

describe('ServicesService', () => {
  let service: ServicesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ServicesService],
    });
    service = TestBed.inject(ServicesService);
    service.resetFilters();
  });

  it('should be created and return initial clinics list', () => {
    expect(service).toBeTruthy();
    expect(service.filteredClinics().length).toBeGreaterThan(0);
  });

  it('should filter by search term', () => {
    service.setSearchTerm('Psicologia');
    const results = service.filteredClinics();
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((c) => c.name.toLowerCase().includes('psicologia') || c.category.toLowerCase().includes('psicologia'))).toBe(true);
  });

  it('should filter by cost type', () => {
    service.setCostTypes(['GRATUITO']);
    const results = service.filteredClinics();
    expect(results.every((c) => c.costType === 'GRATUITO')).toBe(true);
  });

  it('combina categoria correta, endereço e busca sem acentos', () => {
    service.setSearchQuery('Clinica odontologica integrada', 'Recife');
    service.setServiceTypes(['ODONTOLOGIA']);
    expect(service.filteredClinics().map((clinic) => clinic.id)).toEqual(['clinica-odontologia']);
    service.setSearchQuery('psicologia', 'Recife');
    expect(service.filteredClinics()).toEqual([]);
  });

  it('should filter by max distance', () => {
    service.setMaxDistance(2);
    const results = service.filteredClinics();
    expect(results.every((c) => c.distanceKm <= 2)).toBe(true);
  });

  it('should sort by rating', () => {
    service.setSortBy('rating');
    const results = service.filteredClinics();
    for (let i = 0; i < results.length - 1; i++) {
      expect(results[i].rating).toBeGreaterThanOrEqual(results[i + 1].rating);
    }
  });

  it('should get clinic by id', () => {
    const clinic = service.getClinicById('nucleo-psicologia');
    expect(clinic).toBeTruthy();
    expect(clinic?.name).toBe('Núcleo de Psicologia Aplicada');
  });

  it('should reset all filters', () => {
    service.setSearchTerm('Fisioterapia');
    service.setCostTypes(['TARIFA_SOCIAL']);
    service.resetFilters();

    expect(service.filters().searchTerm).toBe('');
    expect(service.filters().costTypes.length).toBe(0);
  });
});

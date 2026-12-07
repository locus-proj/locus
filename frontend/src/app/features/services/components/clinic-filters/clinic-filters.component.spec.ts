import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClinicFiltersComponent } from './clinic-filters.component';
import { ServicesService } from '../../services.service';

describe('ClinicFiltersComponent', () => {
  let component: ClinicFiltersComponent;
  let fixture: ComponentFixture<ClinicFiltersComponent>;
  let service: ServicesService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClinicFiltersComponent],
      providers: [ServicesService],
    }).compileComponents();

    fixture = TestBed.createComponent(ClinicFiltersComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(ServicesService);
    service.resetFilters();
    fixture.detectChanges();
  });

  it('should create clinic filters component', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle cost filter selection', () => {
    component.toggleCost('GRATUITO');
    expect(service.filters().costTypes).toContain('GRATUITO');

    component.toggleCost('GRATUITO');
    expect(service.filters().costTypes).not.toContain('GRATUITO');
  });

  it('should toggle service filter selection', () => {
    component.toggleService('FISIOTERAPIA');
    expect(service.filters().serviceTypes).toContain('FISIOTERAPIA');
  });

  it('should reset filters when clear button is clicked', () => {
    service.setCostTypes(['PARTICULAR']);
    component.handleClearAll();
    expect(service.filters().costTypes.length).toBe(0);
  });
});

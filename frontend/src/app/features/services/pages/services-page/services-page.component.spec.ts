import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { ServicesPageComponent } from './services-page.component';
import { ServicesService } from '../../services.service';

describe('ServicesPageComponent', () => {
  let component: ServicesPageComponent;
  let fixture: ComponentFixture<ServicesPageComponent>;
  let service: ServicesService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServicesPageComponent],
      providers: [
        provideRouter([]),
        ServicesService,
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: of(convertToParamMap({ service: '' })),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ServicesPageComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(ServicesService);
    service.resetFilters();
    fixture.detectChanges();
  });

  it('should create services page component', () => {
    expect(component).toBeTruthy();
  });

  it('should display clinic cards when clinics are available', () => {
    const el = fixture.nativeElement as HTMLElement;
    const cards = el.querySelectorAll('app-clinic-card');
    expect(cards.length).toBeGreaterThan(0);
  });

  it('should update sort criteria', () => {
    component.onSortChange('rating');
    expect(service.filters().sortBy).toBe('rating');
  });

  it('should display empty state when no clinics match filters', () => {
    service.setSearchTerm('termo_inexistente_xyz_123');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const emptyState = el.querySelector('app-empty-state');
    expect(emptyState).toBeTruthy();
  });
});

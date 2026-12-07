import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { ClinicDetailPageComponent } from './clinic-detail-page.component';
import { ServicesService } from '../../services.service';

describe('ClinicDetailPageComponent', () => {
  let component: ClinicDetailPageComponent;
  let fixture: ComponentFixture<ClinicDetailPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClinicDetailPageComponent],
      providers: [
        provideRouter([]),
        ServicesService,
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: 'nucleo-psicologia' })),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ClinicDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create clinic detail page component', () => {
    expect(component).toBeTruthy();
  });

  it('should render clinic header and info sections', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.clinic-header__title')?.textContent).toContain('Núcleo de Psicologia');
    expect(el.querySelector('.info-card__text')?.textContent).toContain('atendimento psicológico');
  });

  it('should embed scheduling widget in action layout', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-scheduling-widget')).toBeTruthy();
  });
});

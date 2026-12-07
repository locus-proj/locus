import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClinicCardComponent } from './clinic-card.component';
import { MOCK_CLINICS } from '../../services.mock';

describe('ClinicCardComponent', () => {
  let component: ClinicCardComponent;
  let fixture: ComponentFixture<ClinicCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClinicCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ClinicCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('clinic', MOCK_CLINICS[0]);
    fixture.detectChanges();
  });

  it('should create clinic card component', () => {
    expect(component).toBeTruthy();
  });

  it('should render clinic title, category, and rating', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.clinic-card__title')?.textContent).toContain('Núcleo de Psicologia');
    expect(el.querySelector('.clinic-card__category')?.textContent).toContain('PSICOLOGIA');
    expect(el.querySelector('.clinic-card__rating')?.textContent).toContain('4.7');
  });

  it('should have a details link pointing to /servicos/:id', () => {
    const el = fixture.nativeElement as HTMLElement;
    const link = el.querySelector('a.action-link') as HTMLAnchorElement;
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('/servicos/nucleo-psicologia');
    expect(link.querySelector('button')).toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppointmentCardComponent } from './appointment-card.component';
import { MOCK_APPOINTMENTS } from '../../../appointments/appointments.mock';

describe('AppointmentCardComponent', () => {
  let component: AppointmentCardComponent;
  let fixture: ComponentFixture<AppointmentCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppointmentCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AppointmentCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('appointment', MOCK_APPOINTMENTS[0]);
    fixture.detectChanges();
  });

  it('should create appointment card component', () => {
    expect(component).toBeTruthy();
  });

  it('should render appointment service name, datetime and professional', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.appointment-card__title')?.textContent).toContain('Psicoterapia Individual');
    expect(el.querySelector('.appointment-card__datetime')?.textContent).toContain('15 Out, 14:30');
    expect(el.querySelector('.appointment-card__subtitle')?.textContent).toContain('Ana Souza');
  });

  it('should emit cancel event when cancel button is clicked', () => {
    let cancelledId = '';
    component.cancelClicked.subscribe((id) => (cancelledId = id));

    const buttons = fixture.nativeElement.querySelectorAll('app-button');
    // Button 0: Reagendar, Button 1: Cancelar
    const cancelBtn = buttons[1].querySelector('button') as HTMLButtonElement;
    cancelBtn.click();

    expect(cancelledId).toBe(MOCK_APPOINTMENTS[0].id);
  });
});

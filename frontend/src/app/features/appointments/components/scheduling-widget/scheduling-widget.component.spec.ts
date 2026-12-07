import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { SchedulingWidgetComponent } from './scheduling-widget.component';
import { MOCK_CLINICS } from '../../../services/services.mock';
import { AppointmentsService } from '../../appointments.service';

describe('SchedulingWidgetComponent', () => {
  let component: SchedulingWidgetComponent;
  let fixture: ComponentFixture<SchedulingWidgetComponent>;

  beforeEach(() => {
    vi.setSystemTime(new Date(2027, 11, 15, 12));
    TestBed.configureTestingModule({
      imports: [SchedulingWidgetComponent],
      providers: [provideRouter([])],
    });

    fixture = TestBed.createComponent(SchedulingWidgetComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('clinic', MOCK_CLINICS[0]);
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  it('generates each month dynamically, including year rollover and leap day', () => {
    expect(component.currentMonthName()).toBe('Dezembro');
    expect(component.calendarDays().filter((cell) => !cell.isCurrentMonth)).toHaveLength(3);
    expect(component.canGoToPreviousMonth()).toBe(false);
    component.prevMonth();
    expect(component.currentMonthName()).toBe('Dezembro');

    component.nextMonth();
    expect(component.currentYear()).toBe(2028);
    expect(component.currentMonthName()).toBe('Janeiro');
    component.nextMonth();
    expect(component.currentMonthName()).toBe('Fevereiro');
    expect(component.calendarDays().filter((cell) => !cell.isCurrentMonth)).toHaveLength(2);
    expect(component.calendarDays().filter((cell) => cell.isCurrentMonth)).toHaveLength(29);
    component.prevMonth();
    component.prevMonth();
    expect(component.currentYear()).toBe(2027);
    expect(component.currentMonthName()).toBe('Dezembro');
  });

  it('disables past days and resets the slot when the day or service changes', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector<HTMLButtonElement>('button[aria-label="14 de Dezembro"]')?.disabled).toBe(true);
    component.selectDay(14);
    expect(component.selectedDay()).toBeNull();

    component.selectDay(16);
    component.selectedSlotId.set('slot-2');
    expect(component.selectedSlot()?.id).toBe('slot-2');
    component.selectDay(21);
    expect(component.selectedSlot()).toBeUndefined();

    component.selectedSlotId.set('slot-1');
    component.selectedServiceId.set('terapia-grupo');
    expect(component.selectedDay()).toBeNull();
    expect(component.selectedSlot()).toBeUndefined();
  });

  it('shows a simulated confirmation and saves only once', () => {
    const service = TestBed.inject(AppointmentsService);
    const count = service.appointments().length;
    component.selectDay(16);
    component.selectedSlotId.set('slot-1');
    component.handleConfirmBooking();
    component.handleConfirmBooking();
    fixture.detectChanges();

    expect(service.appointments()).toHaveLength(count + 1);
    expect(service.appointments()[0]).toMatchObject({ date: '2027-12-16', startTime: '09:00' });
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.success-card')?.textContent).toContain('Agendamento Simulado');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../../../app.routes';
import { ProfilePageComponent } from './profile-page.component';
import { AppointmentsService } from '../../../appointments/appointments.service';

describe('ProfilePageComponent', () => {
  let component: ProfilePageComponent;
  let fixture: ComponentFixture<ProfilePageComponent>;
  let appointmentsService: AppointmentsService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilePageComponent],
      providers: [provideRouter([]), AppointmentsService],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePageComponent);
    component = fixture.componentInstance;
    appointmentsService = TestBed.inject(AppointmentsService);
    fixture.detectChanges();
  });

  it('should create profile page component', () => {
    expect(component).toBeTruthy();
  });

  it('should display user name and email', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.user-card__name')?.textContent).toContain('Barbara Silva');
    expect(el.querySelector('.user-card__email')?.textContent).toContain('barbara.silva@gmail.com');
  });

  it('should toggle between active appointments and history', () => {
    expect(component.viewHistory()).toBe(false);
    expect(component.displayedAppointments().length).toBe(appointmentsService.activeAppointments().length);

    component.toggleViewMode();
    expect(component.viewHistory()).toBe(true);
    expect(component.displayedAppointments().length).toBe(appointmentsService.historyAppointments().length);
  });

  it('should cancel appointment and update action feedback', () => {
    const apt = appointmentsService.activeAppointments()[0];
    component.onCancelAppointment(apt.id);

    expect(component.actionFeedback()).toContain('cancelado com sucesso');
  });

  it('mantém concluídos e cancelados no histórico, com resultado informativo apenas para concluídos', () => {
    component.onCancelAppointment(appointmentsService.activeAppointments()[0].id);
    component.toggleViewMode();
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    const cards = [...page.querySelectorAll('article.appointment-card')];
    const cancelled = cards.find((card) => card.textContent?.includes('Cancelado'));
    expect(cancelled?.querySelector('button')).toBeNull();
    const completed = cards.find((card) => card.textContent?.includes('Concluído'));
    completed?.querySelector('button')?.click();
    fixture.detectChanges();
    expect(page.querySelector('.profile-layout__main [role="status"]')?.textContent)
      .toContain('integração com a clínica');
  });
});

describe('Reagendamento pelo perfil', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 9, 1, 12));
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('leva o ID ao widget e altera o agendamento original pela interface', async () => {
    const harness = await RouterTestingHarness.create('/perfil');
    const router = TestBed.inject(Router);
    const service = TestBed.inject(AppointmentsService);
    const original = service.activeAppointments()[0];
    const count = service.appointments().length;
    const buttons = harness.routeNativeElement?.querySelectorAll('button') ?? [];
    const reschedule = Array.from(buttons).find((button) => button.textContent?.trim() === 'Reagendar');
    expect(reschedule).toBeDefined();

    const navigation = router.events;
    const navigated = new Promise<void>((resolve) => {
      const subscription = navigation.subscribe((event) => {
        if (event instanceof NavigationEnd) {
          subscription.unsubscribe();
          resolve();
        }
      });
    });
    reschedule!.click();
    await navigated;
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.url).toBe(`/servicos/${original.clinicId}?reagendar=${original.id}`);
    const page = harness.routeNativeElement!;
    expect(page.querySelector<HTMLSelectElement>('#service-select')?.value).toBe(original.serviceId);
    page.querySelector<HTMLButtonElement>('button[aria-label="13 de Outubro"]')!.click();
    harness.detectChanges();
    page.querySelector<HTMLButtonElement>('.slot-card')!.click();
    harness.detectChanges();
    page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    harness.detectChanges();

    expect(page.querySelector('.success-card')?.textContent).toContain('Reagendamento Simulado');
    expect(service.appointments()).toHaveLength(count);
    expect(service.appointments().find((item) => item.id === original.id))
      .toMatchObject({ id: original.id, serviceId: original.serviceId, date: '2026-10-13', startTime: '09:00' });
  });
});

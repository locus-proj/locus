import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { routes } from '../../../../app.routes';
import { DemoProfileService } from '../../../../core/demo-profile.service';
import { AppointmentsService } from '../../../appointments/appointments.service';

describe('Edição de perfil', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  async function navigateByClick(element: HTMLElement): Promise<void> {
    const router = TestBed.inject(Router);
    const complete = firstValueFrom(
      router.events.pipe(filter((event) => event instanceof NavigationEnd)),
    );
    element.click();
    await complete;
  }

  function change(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  it('abre pelo perfil com um único main, foco no título e campos associados aos rótulos', async () => {
    const harness = await RouterTestingHarness.create('/perfil');
    const profile = harness.routeNativeElement!;
    expect(profile.querySelectorAll('main')).toHaveLength(1);
    const edit = profile.querySelector<HTMLAnchorElement>('.edit-link')!;
    expect(edit.querySelector('button')).toBeNull();
    await navigateByClick(edit);
    await harness.fixture.whenStable();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toBe('Editar Perfil');
    expect(document.activeElement).toBe(page.querySelector('h1'));
    expect(page.querySelector<HTMLLabelElement>('label[for="profile-email"]')?.control?.id).toBe(
      'profile-email',
    );
    expect(page.querySelector<HTMLInputElement>('#profile-cpf')?.readOnly).toBe(true);
    expect(page.querySelector<HTMLInputElement>('#profile-university')?.readOnly).toBe(true);
    expect(page.querySelector<HTMLAnchorElement>('.security a')?.getAttribute('href')).toBe(
      '/auth/alterar-senha',
    );
  });

  it('identifica erros de validação e move o foco para o primeiro campo inválido', async () => {
    const harness = await RouterTestingHarness.create('/perfil/editar');
    const page = harness.routeNativeElement!;
    const name = page.querySelector<HTMLInputElement>('#profile-name')!;
    const email = page.querySelector<HTMLInputElement>('#profile-email')!;
    const phone = page.querySelector<HTMLInputElement>('#profile-phone')!;
    change(name, '   ');
    change(email, 'inválido');
    change(phone, '123');
    page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    harness.detectChanges();

    expect(document.activeElement).toBe(name);
    for (const field of [name, email, phone]) {
      expect(field.getAttribute('aria-invalid')).toBe('true');
      const message = page.querySelector(`#${field.getAttribute('aria-describedby')}`);
      expect(message?.getAttribute('role')).toBe('alert');
    }
    expect(TestBed.inject(DemoProfileService).user().name).toBe('Barbara Silva');
  });

  it('cancela o rascunho e volta ao perfil', async () => {
    const harness = await RouterTestingHarness.create('/perfil/editar');
    const page = harness.routeNativeElement!;
    change(page.querySelector<HTMLInputElement>('#profile-name')!, 'Nome descartado');
    await navigateByClick(page.querySelector<HTMLAnchorElement>('.cancel-link')!);
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('#user-name')?.textContent).toBe(
      'Barbara Silva',
    );
    expect(TestBed.inject(DemoProfileService).user().name).toBe('Barbara Silva');
  });

  it('valida o arquivo de foto e atualiza somente a prévia antes de salvar', async () => {
    const harness = await RouterTestingHarness.create('/perfil/editar');
    const page = harness.routeNativeElement!;
    const input = page.querySelector<HTMLInputElement>('input[type="file"]')!;
    const demo = TestBed.inject(DemoProfileService);
    const initialPhoto = demo.user().avatarUrl;
    const selectFile = (file: File) => {
      Object.defineProperty(input, 'files', { configurable: true, value: [file] });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };

    selectFile(new File(['texto'], 'perfil.txt', { type: 'text/plain' }));
    harness.detectChanges();
    expect(page.querySelector('.photo [role="alert"]')?.textContent).toContain('até 5 MB');

    selectFile(
      new File(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/>'], 'perfil.svg', {
        type: 'image/svg+xml',
      }),
    );
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(page.querySelector('.photo img')?.getAttribute('src')).toMatch(
        /^data:image\/svg\+xml/,
      );
    });
    expect(demo.user().avatarUrl).toBe(initialPhoto);
  });

  it('salva os dados locais, atualiza o header e preserva os agendamentos', async () => {
    const appointments = TestBed.inject(AppointmentsService);
    const existing = appointments.appointments();
    const harness = await RouterTestingHarness.create('/perfil/editar?demoPerfil=1');
    const page = harness.routeNativeElement!;
    change(page.querySelector<HTMLInputElement>('#profile-name')!, 'Beatriz Silva');
    change(page.querySelector<HTMLInputElement>('#profile-email')!, 'bia@example.com');
    change(page.querySelector<HTMLInputElement>('#profile-phone')!, '(81) 98765-4321');
    await navigateByClick(page.querySelector<HTMLButtonElement>('button[type="submit"]')!);
    harness.detectChanges();

    const profile = harness.routeNativeElement!;
    expect(profile.querySelector('#user-name')?.textContent).toBe('Beatriz Silva');
    expect(profile.querySelector('.header__user-name')?.textContent).toContain('Olá, Beatriz');
    expect(profile.querySelector('.user-card [role="status"]')?.textContent).toContain(
      'Alterações salvas',
    );
    expect(appointments.appointments()).toBe(existing);
    expect(appointments.currentUser().id).toBe(existing[0].userId);
  });
});

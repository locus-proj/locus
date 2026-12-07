import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { routes } from '../../app.routes';
import { AdminService } from './admin.service';

describe('Área administrativa demonstrativa', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  function update(
    control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
    value: string,
  ): void {
    control.value = value;
    control.dispatchEvent(new Event('input', { bubbles: true }));
  }

  it('abre a moderação em /admin e navega pelo menu', async () => {
    const harness = await RouterTestingHarness.create('/admin');
    const router = TestBed.inject(Router);
    const page = harness.routeNativeElement!;
    expect(router.url).toBe('/admin/moderacao');
    expect(page.querySelectorAll('main')).toHaveLength(1);
    expect(page.querySelector('#admin-demo')?.textContent).toContain('Modo demonstração');
    expect(page.querySelector('.header__user-name')?.textContent).toContain('Marina');

    const navigation = firstValueFrom(
      router.events.pipe(filter((event) => event instanceof NavigationEnd)),
    );
    page.querySelector<HTMLAnchorElement>('nav a[href="/admin/catalogo"]')!.click();
    await navigation;
    harness.detectChanges();
    expect(page.querySelector('h1')?.textContent).toBe('Catálogo de serviços');
    expect(page.querySelector('nav a[aria-current="page"]')?.getAttribute('href')).toBe(
      '/admin/catalogo',
    );
    await harness.navigateByUrl('/admin/agenda');
    expect(page.querySelector('h1')?.textContent).toBe('Agenda de profissionais');
  });

  it('exige mensagem para solicitar ajustes e permite desfazer a decisão', async () => {
    const harness = await RouterTestingHarness.create('/admin/moderacao');
    const page = harness.routeNativeElement!;
    const action = page.querySelector<HTMLButtonElement>('.review-footer app-button button')!;
    action.click();
    harness.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Informe uma mensagem');
    const textarea = page.querySelector<HTMLTextAreaElement>('#review-note')!;
    expect(document.activeElement).toBe(textarea);
    update(textarea, 'Revisar o público atendido.');
    action.click();
    harness.detectChanges();
    const admin = TestBed.inject(AdminService);
    expect(admin.reviews()[0]).toMatchObject({
      status: 'AJUSTES',
      message: 'Revisar o público atendido.',
    });
    const adjustments = [...page.querySelectorAll<HTMLButtonElement>('.tabs button')].find(
      (button) => button.textContent?.trim() === 'Ajustes',
    )!;
    adjustments.click();
    harness.detectChanges();
    expect(page.querySelectorAll('article')).toHaveLength(2);
    page.querySelector<HTMLButtonElement>('.decision button')!.click();
    harness.detectChanges();
    expect(admin.reviews()[0].status).toBe('PENDENTE');
    expect(page.querySelectorAll('article')).toHaveLength(1);
  });

  it('combina filtro de categoria e busca e alterna a visibilidade simulada', async () => {
    const harness = await RouterTestingHarness.create('/admin/catalogo');
    const page = harness.routeNativeElement!;
    const category = [...page.querySelectorAll<HTMLButtonElement>('.filters button')].find(
      (button) => button.textContent?.trim() === 'Psicologia',
    )!;
    category.click();
    update(
      page.querySelector<HTMLInputElement>('app-admin-catalog input[type="search"]')!,
      'triagem psicologica',
    );
    harness.detectChanges();
    expect(page.querySelectorAll('tbody tr')).toHaveLength(1);
    const toggle = page.querySelector<HTMLButtonElement>('[role="switch"]')!;
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    toggle.click();
    harness.detectChanges();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(page.querySelector('[role="status"]')?.textContent).toContain('demonstrativo');
  });

  it('valida, cria e edita um serviço e exige confirmação para removê-lo', async () => {
    const harness = await RouterTestingHarness.create('/admin/catalogo');
    const page = harness.routeNativeElement!;
    const admin = TestBed.inject(AdminService);
    const button = (selector: string) => page.querySelector<HTMLButtonElement>(selector)!;
    const dialog = page.querySelector('dialog')!;
    // jsdom exposes the dialog element but does not implement its modal methods.
    Object.defineProperties(dialog, {
      showModal: {
        value: () => {
          dialog.open = true;
        },
      },
      close: {
        value: () => {
          dialog.open = false;
        },
      },
    });
    button('.title-row > button').click();
    harness.detectChanges();
    expect(page.querySelector('dialog')?.open).toBe(true);
    button('dialog button[type="submit"]').click();
    harness.detectChanges();
    expect(page.querySelector('dialog [role="alert"]')?.textContent).toContain('nome do serviço');
    update(page.querySelector<HTMLInputElement>('#service-name')!, 'Serviço de teste');
    update(page.querySelector<HTMLInputElement>('#service-audience')!, 'Adultos');
    button('dialog button[type="submit"]').click();
    harness.detectChanges();
    expect(admin.catalog().at(-1)).toMatchObject({ name: 'Serviço de teste', visible: false });

    button('button[aria-label="Editar Serviço de teste"]').click();
    harness.detectChanges();
    update(page.querySelector<HTMLSelectElement>('#service-cost')!, 'Pago');
    harness.detectChanges();
    button('dialog button[type="submit"]').click();
    harness.detectChanges();
    expect(page.querySelector('dialog [role="alert"]')?.textContent).toContain('valor');
    update(page.querySelector<HTMLInputElement>('#service-price')!, '35.50');
    button('dialog button[type="submit"]').click();
    harness.detectChanges();
    expect(admin.catalog().at(-1)).toMatchObject({ cost: 'Pago', price: 35.5 });

    button('button[aria-label="Editar Serviço de teste"]').click();
    harness.detectChanges();
    button('dialog .danger').click();
    harness.detectChanges();
    expect(admin.catalog()).toHaveLength(8);
    button('dialog app-button button').click();
    harness.detectChanges();
    expect(admin.catalog()).toHaveLength(7);
    expect(page.querySelector('dialog')?.open).toBe(false);
  });

  it('seleciona profissional e valida sobreposição, inclusão e remoção de horários', async () => {
    const harness = await RouterTestingHarness.create('/admin/agenda');
    const page = harness.routeNativeElement!;
    const input = (selector: string) => page.querySelector<HTMLInputElement>(selector)!;
    const add = page.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    update(input('#slot-date'), '2026-10-05');
    add.click();
    harness.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('sobrepõe');
    const ricardo = [...page.querySelectorAll<HTMLButtonElement>('.filters button')].find(
      (button) => button.textContent?.includes('Ricardo Alves'),
    )!;
    ricardo.click();
    harness.detectChanges();
    expect(page.querySelector('.availability')?.textContent).toContain('Nenhum horário');
    update(input('#slot-date'), '2026-10-05');
    add.click();
    harness.detectChanges();
    expect(page.querySelector('.availability')?.textContent).toContain('08:00');
    page.querySelector<HTMLButtonElement>('.availability button')!.click();
    harness.detectChanges();
    expect(page.querySelector('.availability')?.textContent).toContain('Nenhum horário');
    expect(document.activeElement).toBe(input('#slot-date'));
  });
});

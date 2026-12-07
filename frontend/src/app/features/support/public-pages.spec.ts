import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { routes } from '../../app.routes';

describe('Páginas públicas', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  async function navigateByClick(
    link: HTMLAnchorElement,
    harness: RouterTestingHarness,
  ): Promise<void> {
    const router = TestBed.inject(Router);
    const navigation = firstValueFrom(
      router.events.pipe(filter((event) => event instanceof NavigationEnd)),
    );
    link.click();
    await navigation;
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  it('abre Sobre pelo header, renderiza suas seções e abre Serviços pelo CTA', async () => {
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;
    await navigateByClick(
      page.querySelector<HTMLAnchorElement>('app-header a[href="/sobre"]')!,
      harness,
    );
    expect(page.querySelector('h1')?.textContent).toContain('As clínicas-escola da Unit');
    expect(
      [...page.querySelectorAll('app-about h2')].map((heading) => heading.textContent?.trim()),
    ).toEqual(['Problema', 'Como funciona', 'Quem faz', 'Precisa de atendimento?']);
    expect(page.querySelectorAll('app-about ol li')).toHaveLength(3);
    expect(page.querySelectorAll('main')).toHaveLength(1);
    await navigateByClick(page.querySelector<HTMLAnchorElement>('app-about a')!, harness);
    expect(page.querySelector('h1')?.textContent).toBe('Serviços');
  });

  it('abre Suporte pelo header, filtra tópicos e perguntas e apresenta o estado do contato', async () => {
    const harness = await RouterTestingHarness.create('/sobre');
    const page = harness.routeNativeElement!;
    await navigateByClick(
      page.querySelector<HTMLAnchorElement>('app-header a[href="/suporte"]')!,
      harness,
    );
    expect(page.querySelector('h1')?.textContent).toBe('Como podemos ajudar?');
    expect(page.querySelectorAll('app-support details')).toHaveLength(10);
    expect(page.querySelector<HTMLDetailsElement>('.faq details')?.open).toBe(true);
    const input = page.querySelector<HTMLInputElement>('app-support input')!;
    input.value = 'exclusao';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
    expect(page.querySelectorAll('app-support details')).toHaveLength(2);
    expect(page.querySelector('app-support #privacidade')).toBeTruthy();
    input.value = 'assunto_inexistente';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
    expect(page.querySelector('.results')?.textContent).toContain('Nenhum assunto');
    page.querySelector<HTMLButtonElement>('app-support .cta button')!.click();
    harness.detectChanges();
    expect(page.querySelector<HTMLElement>('#contact-feedback')?.hidden).toBe(false);
    expect(page.querySelector('#contact-feedback')?.textContent).toContain('Spring Boot');
  });

  it('leva os links do rodapé ao tópico de suporte correspondente', async () => {
    const harness = await RouterTestingHarness.create('/sobre');
    const page = harness.routeNativeElement!;
    await navigateByClick(
      page.querySelector<HTMLAnchorElement>('app-footer a[href="/suporte#acessibilidade"]')!,
      harness,
    );
    expect(page.querySelector<HTMLDetailsElement>('#acessibilidade')?.open).toBe(true);
    expect(document.activeElement?.id).toBe('acessibilidade');
    expect(page.querySelector('app-footer a[href="/suporte#contato"]')).toBeTruthy();
    expect(page.querySelector('app-footer a[href="/suporte#privacidade"]')).toBeTruthy();
  });

});

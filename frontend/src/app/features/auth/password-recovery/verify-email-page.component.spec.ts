import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../../app.routes';
import { VerifyEmailPageComponent } from './verify-email-page.component';

describe('VerifyEmailPageComponent', () => {
  let component: VerifyEmailPageComponent;
  let fixture: ComponentFixture<VerifyEmailPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerifyEmailPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VerifyEmailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create verify email page component', () => {
    expect(component).toBeTruthy();
  });

  it('informa que o reenvio depende do servidor', () => {
    component.handleResend();
    expect(component.feedback()).toContain('Nenhum e-mail foi enviado');
  });

  it('should provide demonstrative feedback when opening email', () => {
    component.handleOpenEmail();
    expect(component.feedback()).toContain('Demonstração');
  });
});

describe('Fluxo demonstrativo de recuperação', () => {
  it('valida o formulário e avança sem expor e-mail ou afirmar uma troca real', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/auth/alterar-senha');
    const page = harness.routeNativeElement!;
    const input = (selector: string, value: string) => {
      const field = page.querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const submit = () => page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    input('#recovery-email', 'teste@example.com');
    submit();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/auth/verificar-email');
    expect(page.querySelector('.content-subtitle')?.textContent).toContain('nenhum e-mail foi enviado');

    page.querySelector<HTMLAnchorElement>('.demo-link')!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    input('#new-password', 'Teste1234');
    input('#confirm-password', 'Outra1234');
    submit();
    harness.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('não coincidem');
    input('#confirm-password', 'Teste1234');
    submit();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/auth/senha-alterada');
    expect(page.querySelector('.content-subtitle')?.textContent).toContain('Nenhuma senha foi alterada');
  });
});

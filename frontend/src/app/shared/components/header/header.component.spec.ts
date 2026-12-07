import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../core/auth.service';
import { DemoProfileService } from '../../../core/demo-profile.service';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create header component', () => {
    expect(component).toBeTruthy();
  });

  it('should render navigation links', () => {
    const el = fixture.nativeElement as HTMLElement;
    const links = el.querySelectorAll('.header__link');
    expect(links.length).toBe(3);
  });

  it('should have login link pointing to /auth/login', () => {
    const el = fixture.nativeElement as HTMLElement;
    const loginLink = el.querySelector('a.header__login-link');
    expect(loginLink).toBeTruthy();
    expect(loginLink?.getAttribute('href')).toBe('/auth/login');
    expect(loginLink?.querySelector('button')).toBeNull();
    expect(el.querySelector('.header__user-profile')).toBeNull();
  });

  it('exibe a saudação do usuário logado', () => {
    const demo = TestBed.inject(DemoProfileService);
    TestBed.inject(AuthService).currentUser.set({
      id: 1,
      nome: 'Barbara Silva',
      email: 'barbara@locus.dev',
      tipoUsuario: 'COMUNIDADE',
      perfil: 'USUARIO',
      provedorAuth: 'LOCAL',
      ativo: true,
      institucional: false,
      dataCadastro: '2026-01-01T00:00:00',
    });
    fixture.detectChanges();
    const header = fixture.nativeElement as HTMLElement;
    const profile = header.querySelector<HTMLAnchorElement>('.header__user-profile')!;
    expect(profile.textContent).toContain('Olá, Barbara');
    expect(demo.previewSignedIn()).toBe(true);
    expect(profile.getAttribute('href')).toBe('/perfil');
    expect(header.querySelector('.header__login-link')).toBeNull();
  });
});

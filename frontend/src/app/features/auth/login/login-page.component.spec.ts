import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoginPageComponent } from './login-page.component';

describe('LoginPageComponent', () => {
  let component: LoginPageComponent;
  let fixture: ComponentFixture<LoginPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create login page component', () => {
    expect(component).toBeTruthy();
  });

  it('should display error when submitting with empty email and password', () => {
    component.handleLogin();
    expect(component.emailError()).toBe('Informe seu e-mail cadastrado');
  });

  it('should validate email format', () => {
    component.email.set('invalid-email');
    component.password.set('123456');
    component.handleLogin();
    expect(component.emailError()).toBe('Formato de e-mail inválido');
  });

  it('should validate minimum password length', () => {
    component.email.set('user@locus.com');
    component.password.set('123');
    component.handleLogin();
    expect(component.passwordError()).toBe('A senha deve ter pelo menos 6 caracteres');
  });

  it('should render full width action buttons', () => {
    const buttons = fixture.nativeElement.querySelectorAll('app-button');
    expect(buttons.length).toBe(2);
    expect(buttons[0].classList.contains('button-host--full-width')).toBe(true);
    expect(buttons[1].classList.contains('button-host--full-width')).toBe(true);
  });
});

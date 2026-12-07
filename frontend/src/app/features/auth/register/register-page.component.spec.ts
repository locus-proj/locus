import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RegisterPageComponent } from './register-page.component';

describe('RegisterPageComponent', () => {
  let component: RegisterPageComponent;
  let fixture: ComponentFixture<RegisterPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create register page component', () => {
    expect(component).toBeTruthy();
  });

  it('should validate required fields on submit', () => {
    component.handleRegister();
    expect(component.emailError()).toBe('Informe seu e-mail');
  });

  it('should validate password length', () => {
    component.email.set('teste@locus.com');
    component.password.set('12');
    component.handleRegister();
    expect(component.passwordError()).toBe('A senha deve ter pelo menos 6 caracteres');
  });

  it('should render full width action buttons', () => {
    const buttons = fixture.nativeElement.querySelectorAll('app-button');
    expect(buttons.length).toBe(2);
    expect(buttons[0].classList.contains('button-host--full-width')).toBe(true);
    expect(buttons[1].classList.contains('button-host--full-width')).toBe(true);
  });
});

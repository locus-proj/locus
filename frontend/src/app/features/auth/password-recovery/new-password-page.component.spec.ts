import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NewPasswordPageComponent } from './new-password-page.component';

describe('NewPasswordPageComponent', () => {
  let component: NewPasswordPageComponent;
  let fixture: ComponentFixture<NewPasswordPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewPasswordPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NewPasswordPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create new password page component', () => {
    expect(component).toBeTruthy();
  });

  it('should compute password requirements correctly', () => {
    component.newPassword.set('abc');
    expect(component.hasMinLength()).toBe(false);
    expect(component.hasLettersAndNumbers()).toBe(false);

    component.newPassword.set('senha123');
    expect(component.hasMinLength()).toBe(true);
    expect(component.hasLettersAndNumbers()).toBe(true);
    expect(component.hasSymbol()).toBe(false);

    component.newPassword.set('senha123@');
    expect(component.hasSymbol()).toBe(true);
    expect(component.strengthScore()).toBe(3);
  });

  it('should validate matching passwords', () => {
    component.newPassword.set('senha123@');
    component.confirmPassword.set('outrasenha');
    expect(component.isFormValid()).toBe(false);

    component.confirmPassword.set('senha123@');
    expect(component.isFormValid()).toBe(true);
  });
});

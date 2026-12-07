import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PasswordChangedPageComponent } from './password-changed-page.component';

describe('PasswordChangedPageComponent', () => {
  let component: PasswordChangedPageComponent;
  let fixture: ComponentFixture<PasswordChangedPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PasswordChangedPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PasswordChangedPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create password changed page component', () => {
    expect(component).toBeTruthy();
  });

  it('should render confirmation title and action buttons', () => {
    const el = fixture.nativeElement as HTMLElement;
    const title = el.querySelector('.content-title');
    expect(title?.textContent?.trim()).toBe('Demonstração concluída');

    const buttons = el.querySelectorAll('app-button');
    expect(buttons.length).toBe(2);
  });
});

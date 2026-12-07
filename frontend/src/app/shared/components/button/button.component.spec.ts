
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { ButtonComponent } from './button.component';

@Component({
  imports: [ButtonComponent],
  template: `
    <app-button
      variant="primary"
      [fullWidth]="fullWidth"
      (clicked)="onClicked()"
    >
      Clique Aqui
    </app-button>
  `,
})
class TestHostComponent {
  clicked = false;
  fullWidth = false;

  onClicked(): void {
    this.clicked = true;
  }
}

describe('ButtonComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
  });

  it('should render content and respond to click', () => {
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector(
      'button'
    ) as HTMLButtonElement;

    expect(btn.textContent?.trim()).toContain('Clique Aqui');

    btn.click();

    expect(host.clicked).toBe(true);
  });

  it('should apply fullWidth styles to host and button', () => {
    // Define o input antes da primeira renderização.
    host.fullWidth = true;

    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector(
      'app-button'
    ) as HTMLElement;

    const btn = fixture.nativeElement.querySelector(
      'button'
    ) as HTMLButtonElement;

    expect(
      hostEl.classList.contains('button-host--full-width')
    ).toBe(true);

    expect(
      btn.classList.contains('btn--full-width')
    ).toBe(true);
  });
});

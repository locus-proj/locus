import { Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { FormField, email, form, pattern, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { DemoProfileService } from '../../../../core/demo-profile.service';
import { apiErrorMessage } from '../../../../core/api.models';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';

const maxPhotoSize = 5 * 1024 * 1024;
const photoTypes = ['image/jpeg', 'image/png', 'image/svg+xml'];

@Component({
  selector: 'app-edit-profile-page',
  imports: [AvatarComponent, ButtonComponent, FormField, InputComponent, RouterLink],
  templateUrl: './edit-profile-page.component.html',
  styleUrl: './edit-profile-page.component.scss',
})
export class EditProfilePageComponent {
  private readonly demo = inject(DemoProfileService);
  private readonly router = inject(Router);
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');
  protected readonly user = this.demo.user();
  protected readonly draft = signal({
    name: this.user.name,
    email: this.user.email,
    phone: this.user.phone ?? '',
  });
  protected readonly profileForm = form(this.draft, (fields) => {
    required(fields.name, { message: 'Informe seu nome completo.' });
    pattern(fields.name, /\S/, { message: 'Informe seu nome completo.' });
    required(fields.email, { message: 'Informe seu e-mail.' });
    email(fields.email, { message: 'Informe um e-mail válido.' });
    pattern(fields.phone, /^(?:\(?\d{2}\)?[\s-]?)?\d{4,5}[\s-]?\d{4}$/, {
      message: 'Informe um telefone válido, com ou sem DDD.',
    });
  });
  protected readonly photo = signal(this.user.avatarUrl);
  protected readonly photoError = signal('');
  protected readonly readingPhoto = signal(false);
  protected readonly attempted = signal(false);
  private photoRequest = 0;

  constructor() {
    afterNextRender(() => this.heading().nativeElement.focus());
  }

  protected choosePhoto(input: HTMLInputElement): void {
    const file = input.files?.[0];
    if (!file) return;
    input.value = '';
    const request = ++this.photoRequest;
    this.photoError.set('');
    this.readingPhoto.set(false);

    if (!photoTypes.includes(file.type) || file.size > maxPhotoSize || !file.size) {
      this.photoError.set('Selecione uma imagem JPG, PNG ou SVG de até 5 MB.');
      return;
    }

    const reader = new FileReader();
    this.readingPhoto.set(true);
    reader.addEventListener('loadend', () => {
      if (request !== this.photoRequest) return;
      this.readingPhoto.set(false);
      if (typeof reader.result === 'string') {
        this.photo.set(reader.result);
      } else {
        this.photoError.set('Não foi possível ler a foto. Selecione outro arquivo.');
      }
    });
    reader.readAsDataURL(file);
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    if (this.readingPhoto()) return;
    this.attempted.set(true);
    const fields = [this.profileForm.name(), this.profileForm.email(), this.profileForm.phone()];
    const invalid = fields.find((field) => field.invalid());
    if (invalid) {
      invalid.focusBoundControl();
      return;
    }

    const { name, email, phone } = this.draft();
    try {
      await this.demo.update({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        avatarUrl: this.photo(),
      });
      void this.router.navigate(['/perfil'], { info: 'profile-saved' });
    } catch (error) {
      this.photoError.set(apiErrorMessage(error, 'Não foi possível salvar o perfil.'));
    }
  }
}

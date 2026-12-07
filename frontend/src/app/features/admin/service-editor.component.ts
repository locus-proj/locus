import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormField, form, min, pattern, required } from '@angular/forms/signals';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CatalogItem } from './admin.model';
import { AdminService } from './admin.service';

type ServiceDraft = Omit<CatalogItem, 'id' | 'visible'>;

@Component({
  selector: 'app-service-editor',
  imports: [ButtonComponent, FormField],
  templateUrl: './service-editor.component.html',
  styleUrl: './service-editor.component.scss',
})
export class ServiceEditorComponent {
  private readonly admin = inject(AdminService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly initial: ServiceDraft = {
    name: '',
    description: '',
    category: 'Psicologia',
    campus: 'Farolândia',
    cost: 'Gratuito',
    price: null,
    audience: '',
    clinic: this.admin.clinics.Psicologia,
  };
  private readonly draft = signal(this.initial);
  protected readonly editingId = signal<number | null>(null);
  protected readonly categories = this.admin.categories;
  protected readonly costs = this.admin.costs;
  protected readonly clinics = Object.values(this.admin.clinics);
  protected readonly error = signal('');
  protected readonly confirmingRemoval = signal(false);
  readonly updated = output<string>();

  protected readonly fields = form(this.draft, (fields) => {
    required(fields.name, { message: 'Informe o nome do serviço.' });
    pattern(fields.name, /\S/, { message: 'Informe o nome do serviço.' });
    required(fields.audience, { message: 'Informe o público atendido.' });
    pattern(fields.audience, /\S/, { message: 'Informe o público atendido.' });
    required(fields.price, {
      when: ({ valueOf }) => valueOf(fields.cost) !== 'Gratuito',
      message: 'Informe o valor do serviço.',
    });
    min(fields.price, 0.01, { message: 'Informe um valor maior que zero.' });
  });

  open(item?: CatalogItem): void {
    this.editingId.set(item?.id ?? null);
    this.fields().reset(item ?? this.initial);
    this.error.set('');
    this.confirmingRemoval.set(false);
    this.dialog().nativeElement.showModal();
  }

  protected save(event: Event): void {
    event.preventDefault();
    const draft = this.draft();
    const fields = [
      this.fields.name(),
      this.fields.audience(),
      ...(draft.cost === 'Gratuito' ? [] : [this.fields.price()]),
    ];
    const invalid = fields.find((field) => field.invalid());
    if (invalid) {
      this.error.set(invalid.errors()[0]?.message ?? 'Confira os campos do formulário.');
      invalid.focusBoundControl();
      return;
    }
    const { name, description, audience, category, clinic, campus, cost, price } = draft;
    this.admin.saveService(this.editingId(), {
      name: name.trim(),
      description: description.trim(),
      audience: audience.trim(),
      category,
      clinic,
      campus,
      cost,
      price: cost === 'Gratuito' ? null : price,
    });
    this.dialog().nativeElement.close();
    this.updated.emit('Serviço salvo no catálogo demonstrativo.');
  }

  protected remove(): void {
    const id = this.editingId();
    if (id === null) return;
    this.admin.removeService(id);
    this.dialog().nativeElement.close();
    this.updated.emit('Serviço removido do catálogo demonstrativo.');
  }
}

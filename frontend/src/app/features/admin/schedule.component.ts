import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { Professional } from './admin.model';
import { AdminService } from './admin.service';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC',
});

@Component({
  selector: 'app-admin-schedule',
  imports: [ButtonComponent, FormField],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.scss',
})
export class ScheduleComponent {
  private readonly admin = inject(AdminService);
  protected readonly professionals = this.admin.professionals;
  protected readonly selected = signal(this.professionals[0]);
  protected readonly counts = computed(() => {
    const count = new Map<number, number>();
    for (const item of this.admin.slots())
      count.set(item.professionalId, (count.get(item.professionalId) ?? 0) + 1);
    return count;
  });
  protected readonly appointments = computed(() =>
    this.admin
      .slots()
      .filter((slot) => slot.professionalId === this.selected().id)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)),
  );
  private readonly draft = linkedSignal(() => ({
    date: '',
    start: '08:00',
    end: '08:50',
    specialty: this.selected().specialties[0],
  }));
  protected readonly fields = form(this.draft, (fields) => {
    required(fields.date, { message: 'Informe a data.' });
    required(fields.start, { message: 'Informe o início.' });
    required(fields.end, { message: 'Informe o fim.' });
    required(fields.specialty, { message: 'Informe a especialidade.' });
  });
  protected readonly error = signal('');
  protected readonly feedback = signal('');

  protected select(professional: Professional): void {
    this.selected.set(professional);
    this.error.set('');
    this.feedback.set('');
  }

  protected add(event: Event): void {
    event.preventDefault();
    this.feedback.set('');
    const invalid = [
      this.fields.date(),
      this.fields.start(),
      this.fields.end(),
      this.fields.specialty(),
    ].find((field) => field.invalid());
    if (invalid) {
      this.error.set(invalid.errors()[0]?.message ?? 'Confira os dados do horário.');
      invalid.focusBoundControl();
      return;
    }
    const error = this.admin.addSlot({ ...this.draft(), professionalId: this.selected().id });
    this.error.set(error ?? '');
    if (error) return;
    this.feedback.set('Horário adicionado à agenda demonstrativa.');
  }

  protected remove(id: number, anchor: HTMLElement): void {
    this.admin.removeSlot(id);
    anchor.focus();
    this.feedback.set('Horário removido da agenda demonstrativa.');
  }

  protected formatDate(date: string): string {
    return dateFormat.format(new Date(date + 'T00:00:00Z'));
  }
}

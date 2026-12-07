import {
  Component,
  ElementRef,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { ReviewStatus } from './admin.model';
import { AdminService } from './admin.service';

@Component({
  selector: 'app-moderation',
  imports: [ButtonComponent],
  templateUrl: './moderation.component.html',
  styleUrl: './moderation.component.scss',
})
export class ModerationComponent {
  private readonly admin = inject(AdminService);
  private readonly filters = viewChild.required<ElementRef<HTMLElement>>('filters');
  protected readonly tabs = [
    { status: 'PENDENTE', label: 'Pendentes' },
    { status: 'AJUSTES', label: 'Ajustes' },
    { status: 'APROVADO', label: 'Aprovados' },
    { status: 'TODOS', label: 'Todos' },
  ] as const;
  protected readonly selected = signal<ReviewStatus | 'TODOS'>('PENDENTE');
  protected readonly items = computed(() =>
    this.admin
      .reviews()
      .filter((item) => this.selected() === 'TODOS' || item.status === this.selected()),
  );
  protected readonly expanded = linkedSignal<number | null>(() => {
    const status = this.selected();
    return (
      this.admin.reviews().find((item) => status === 'TODOS' || item.status === status)?.id ?? null
    );
  });
  protected readonly message = signal('');
  protected readonly error = signal(false);
  protected readonly feedback = signal('');
  protected readonly labels: Record<ReviewStatus, string> = {
    PENDENTE: 'Pendente',
    AJUSTES: 'Ajustes',
    APROVADO: 'Aprovado',
    REJEITADO: 'Rejeitado',
  };

  protected select(status: ReviewStatus | 'TODOS'): void {
    this.selected.set(status);
    this.resetMessage();
    this.feedback.set('');
  }

  protected toggle(id: number): void {
    this.expanded.set(this.expanded() === id ? null : id);
    this.resetMessage();
  }

  protected apply(id: number, status: ReviewStatus, messageField?: HTMLTextAreaElement): void {
    if (!this.admin.review(id, status, this.message())) {
      this.error.set(true);
      messageField?.focus();
      return;
    }
    this.expanded.set(id);
    this.resetMessage();
    this.feedback.set(
      status === 'PENDENTE'
        ? 'Decisão desfeita na demonstração.'
        : 'Decisão registrada na demonstração.',
    );
    this.filters().nativeElement.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  }

  private resetMessage(): void {
    this.message.set('');
    this.error.set(false);
  }
}

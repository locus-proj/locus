import { Component, computed, inject, signal } from '@angular/core';
import { Category } from './admin.model';
import { AdminService } from './admin.service';
import { ServiceEditorComponent } from './service-editor.component';

const priceFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

@Component({
  selector: 'app-admin-catalog',
  imports: [ServiceEditorComponent],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
})
export class CatalogComponent {
  protected readonly formatPrice = priceFormat.format;
  private readonly admin = inject(AdminService);
  protected readonly categories = ['Todas', ...this.admin.categories] as const;
  protected readonly category = signal<Category | 'Todas'>('Todas');
  protected readonly term = signal('');
  protected readonly feedback = signal('');
  protected readonly total = computed(() => this.admin.catalog().length);
  protected readonly visible = computed(
    () => this.admin.catalog().filter((item) => item.visible).length,
  );
  protected readonly results = computed(() => {
    const query = this.term()
      .trim()
      .toLocaleLowerCase('pt-BR')
      .normalize('NFD')
      .replace(/\p{M}/gu, '');
    return this.admin.catalog().filter((item) => {
      const name = item.name.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '');
      return (
        (this.category() === 'Todas' || this.category() === item.category) && name.includes(query)
      );
    });
  });

  protected toggle(id: number): void {
    this.admin.toggleService(id);
    this.feedback.set('Visibilidade atualizada no catálogo demonstrativo.');
  }
}

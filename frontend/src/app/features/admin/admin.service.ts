import { Service, signal } from '@angular/core';
import { catalog, categories, clinics, costs, professionals, reviews, slots } from './admin.mock';
import { CatalogItem, Category, Cost, Professional, ReviewStatus, Slot } from './admin.model';

@Service()
export class AdminService {
  private readonly reviewState = signal(reviews);
  private readonly catalogState = signal(catalog);
  private readonly slotState = signal(slots);
  private nextService = catalog.length + 1;
  private nextSlot = slots.length + 1;

  readonly categories: readonly Category[] = categories;
  readonly clinics: Readonly<Record<Category, string>> = clinics;
  readonly costs: readonly Cost[] = costs;
  readonly professionals: readonly Professional[] = professionals;

  readonly reviews = this.reviewState.asReadonly();
  readonly catalog = this.catalogState.asReadonly();
  readonly slots = this.slotState.asReadonly();

  review(id: number, status: ReviewStatus, message = ''): boolean {
    const current = this.reviews().find((item) => item.id === id);
    const note = message.trim();
    if (
      !current ||
      (status === 'PENDENTE' ? current.status === 'PENDENTE' : current.status !== 'PENDENTE')
    )
      return false;
    if ((status === 'AJUSTES' || status === 'REJEITADO') && !note) return false;
    this.reviewState.update((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status, message: note || undefined } : item,
      ),
    );
    return true;
  }

  saveService(id: number | null, draft: Omit<CatalogItem, 'id' | 'visible'>): void {
    if (id === null) {
      this.catalogState.update((items) => [
        ...items,
        { ...draft, id: this.nextService++, visible: false },
      ]);
    } else {
      this.catalogState.update((items) =>
        items.map((item) => (item.id === id ? { ...item, ...draft } : item)),
      );
    }
  }

  toggleService(id: number): void {
    this.catalogState.update((items) =>
      items.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item)),
    );
  }

  removeService(id: number): void {
    this.catalogState.update((items) => items.filter((item) => item.id !== id));
  }

  addSlot(draft: Omit<Slot, 'id'>): string | null {
    const professional = this.professionals.find((item) => item.id === draft.professionalId);
    const date = new Date(draft.date + 'T00:00:00Z');
    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== draft.date ||
      !validTime.test(draft.start) ||
      !validTime.test(draft.end) ||
      !professional?.specialties.includes(draft.specialty)
    )
      return 'Confira a data, os horários e a especialidade.';
    if (draft.start >= draft.end) return 'O fim deve ser posterior ao início.';
    if (
      this.slots().some(
        (item) =>
          item.professionalId === draft.professionalId &&
          item.date === draft.date &&
          item.start < draft.end &&
          draft.start < item.end,
      )
    )
      return 'Já existe um horário que se sobrepõe a esse intervalo.';
    this.slotState.update((items) => [...items, { ...draft, id: this.nextSlot++ }]);
    return null;
  }

  removeSlot(id: number): void {
    this.slotState.update((items) => items.filter((item) => item.id !== id));
  }
}

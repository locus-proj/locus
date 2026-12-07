import { Component, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ServicesService } from '../../services.service';

@Component({
  selector: 'app-clinic-filters',
  imports: [FormsModule],
  template: `
    <aside class="filters-panel" role="search" aria-label="Filtros de busca">
      <!-- Cabeçalho de Filtros -->
      <div class="filters-panel__header">
        <h2 class="filters-panel__title">Filtros</h2>
        <button
          type="button"
          class="filters-panel__clear-btn"
          (click)="handleClearAll()"
          aria-label="Limpar todos os filtros"
        >
          Limpar
        </button>
      </div>

      <!-- Grupo 1: Custo de Atendimento -->
      <fieldset class="filter-group">
        <legend class="filter-group__label">Custo de Atendimento</legend>
        <div class="filter-group__options">
          <label class="filter-checkbox">
            <input
              type="checkbox"
              [checked]="isCostSelected('GRATUITO')"
              (change)="toggleCost('GRATUITO')"
            />
            <span>Gratuito</span>
          </label>

          <label class="filter-checkbox">
            <input
              type="checkbox"
              [checked]="isCostSelected('TARIFA_SOCIAL')"
              (change)="toggleCost('TARIFA_SOCIAL')"
            />
            <span>Tarifa Social</span>
          </label>

          <label class="filter-checkbox">
            <input
              type="checkbox"
              [checked]="isCostSelected('PARTICULAR')"
              (change)="toggleCost('PARTICULAR')"
            />
            <span>Particular</span>
          </label>
        </div>
      </fieldset>

      <div class="filter-divider" aria-hidden="true"></div>

      <!-- Grupo 2: Tipo de Serviço -->
      <fieldset class="filter-group">
        <legend class="filter-group__label">Tipo de Serviço</legend>
        <div class="filter-group__options">
          <label class="filter-checkbox">
            <input
              type="checkbox"
              [checked]="isServiceSelected('PSICOTERAPIA')"
              (change)="toggleService('PSICOTERAPIA')"
            />
            <span>Psicoterapia</span>
          </label>

          <label class="filter-checkbox">
            <input
              type="checkbox"
              [checked]="isServiceSelected('ODONTOLOGIA')"
              (change)="toggleService('ODONTOLOGIA')"
            />
            <span>Odontologia</span>
          </label>

          <label class="filter-checkbox">
            <input
              type="checkbox"
              [checked]="isServiceSelected('FISIOTERAPIA')"
              (change)="toggleService('FISIOTERAPIA')"
            />
            <span>Fisioterapia</span>
          </label>
        </div>
      </fieldset>

      <div class="filter-divider" aria-hidden="true"></div>

      <!-- Grupo 3: Distância -->
      <fieldset class="filter-group">
        <legend class="filter-group__label">Distância (km)</legend>
        
        <div class="distance-slider">
          <input
            type="range"
            min="1"
            max="50"
            [value]="servicesService.filters().maxDistanceKm"
            (input)="onDistanceChange($event)"
            class="range-input"
            aria-label="Distância máxima em quilômetros"
          />
          <div class="distance-slider__labels">
            <span>1km</span>
            <span class="active-val">Até {{ servicesService.filters().maxDistanceKm }}km</span>
            <span>50km</span>
          </div>
        </div>
      </fieldset>
    </aside>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .filters-panel {
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      padding: 24px 20px;
      display: flex;
      flex-direction: column;
      gap: 20px;

      &__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__clear-btn {
        background: transparent;
        border: none;
        color: var(--color-main-green, #94fb6c);
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 6px;
        transition: background-color 0.2s;

        &:hover {
          background-color: rgba(148, 251, 108, 0.1);
          text-decoration: underline;
        }
      }
    }

    .filter-group {
      border: none;
      padding: 0;
      margin: 0;

      &__label {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin-bottom: 14px;
        display: block;
      }

      &__options {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
    }

    .filter-checkbox {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      font-family: var(--font-secondary, 'Inter', sans-serif);
      font-size: 0.875rem;
      color: var(--color-main-white, #f1f1f1);

      input[type='checkbox'] {
        width: 18px;
        height: 18px;
        border-radius: 4px;
        accent-color: var(--color-main-green, #94fb6c);
        cursor: pointer;
      }

      &:hover {
        color: var(--color-main-green, #94fb6c);
      }
    }

    .filter-divider {
      height: 1px;
      background-color: var(--color-border-subtle, #252828);
      margin: 4px 0;
    }

    .distance-slider {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .range-input {
        width: 100%;
        accent-color: var(--color-main-green, #94fb6c);
        cursor: pointer;
        height: 6px;
        background: #252828;
        border-radius: 4px;
      }

      &__labels {
        display: flex;
        justify-content: space-between;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        color: var(--color-subtitle-grey, #b5b5b5);

        .active-val {
          color: var(--color-main-green, #94fb6c);
          font-weight: 600;
        }
      }
    }
  `,
})
export class ClinicFiltersComponent {
  readonly cleared = output<void>();
  protected readonly servicesService = inject(ServicesService);

  isCostSelected(cost: 'GRATUITO' | 'TARIFA_SOCIAL' | 'PARTICULAR'): boolean {
    return this.servicesService.filters().costTypes.includes(cost);
  }

  toggleCost(cost: 'GRATUITO' | 'TARIFA_SOCIAL' | 'PARTICULAR'): void {
    const current = [...this.servicesService.filters().costTypes];
    const index = current.indexOf(cost);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(cost);
    }
    this.servicesService.setCostTypes(current);
  }

  isServiceSelected(service: string): boolean {
    return this.servicesService.filters().serviceTypes.includes(service);
  }

  toggleService(service: string): void {
    const current = [...this.servicesService.filters().serviceTypes];
    const index = current.indexOf(service);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(service);
    }
    this.servicesService.setServiceTypes(current);
  }

  onDistanceChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.servicesService.setMaxDistance(Number(input.value));
  }

  handleClearAll(): void {
    this.servicesService.resetFilters();
    this.cleared.emit();
  }
}

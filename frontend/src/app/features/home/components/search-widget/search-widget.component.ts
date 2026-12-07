import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

export interface SearchFilter {
  service: string;
  location: string;
}

@Component({
  selector: 'app-search-widget',
  imports: [FormsModule, ButtonComponent],
  template: `
    <form class="search-widget" (ngSubmit)="submitSearch()" role="search" aria-label="Busca de serviços e clínicas">
      <!-- Campo Serviço -->
      <div class="search-widget__field">
        <div class="search-widget__icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"></path>
            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"></path>
            <circle cx="20" cy="10" r="2"></circle>
          </svg>
        </div>
        <div class="search-widget__input-group">
          <label for="search-service" class="search-widget__label">Qual serviço você procura?</label>
          <input
            id="search-service"
            type="text"
            [(ngModel)]="service"
            name="service"
            placeholder="Ex: Psicologia Infantil"
            class="search-widget__input"
          />
        </div>
      </div>

      <div class="search-widget__divider" aria-hidden="true"></div>

      <!-- Campo Localização -->
      <div class="search-widget__field">
        <div class="search-widget__icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
        </div>
        <div class="search-widget__input-group">
          <label for="search-location" class="search-widget__label">Localização</label>
          <input
            id="search-location"
            type="text"
            [(ngModel)]="location"
            name="location"
            placeholder="Sua cidade ou bairro"
            class="search-widget__input"
          />
        </div>
      </div>

      <!-- Botão Buscar -->
      <div class="search-widget__action">
        <app-button
          type="submit"
          variant="primary"
          size="lg"
          [fullWidth]="true"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          Buscar
        </app-button>
      </div>
    </form>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      max-width: 760px;
      margin: 0 auto;
    }

    .search-widget {
      display: flex;
      align-items: center;
      background-color: var(--color-bg-tertiary, #1e2020);
      border: 1px solid var(--color-border-search, rgba(63, 74, 57, 0.4));
      box-shadow: var(--shadow-widget, 0px 8px 30px 0px rgba(0, 0, 0, 0.4));
      border-radius: 16px;
      padding: 12px 16px;
      gap: 12px;
      transition: border-color 0.2s ease;

      &:focus-within {
        border-color: rgba(148, 251, 108, 0.6);
      }

      &__field {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 12px;
        background-color: var(--color-bg-input, #0d0f0f);
        border: 1px solid var(--color-border-subtle, #252525);
        border-radius: 12px;
        padding: 10px 14px;
        min-height: 64px;
        transition: border-color 0.2s ease;

        &:focus-within {
          border-color: var(--color-main-green, #94fb6c);
        }
      }

      &__icon {
        color: var(--color-main-green, #94fb6c);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      &__input-group {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        text-align: start;
      }

      &__label {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin-bottom: 2px;
      }

      &__input {
        background: transparent;
        border: none;
        outline: none;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--color-main-white, #f1f1f1);
        width: 100%;

        &::placeholder {
          color: var(--color-subtitle-grey, #b5b5b5);
          font-weight: 400;
        }
      }

      &__divider {
        display: none;
      }

      &__action {
        flex-shrink: 0;

        app-button {
          height: 64px;
          display: flex;
          align-items: stretch;

          ::ng-deep button {
            height: 100%;
            padding: 0 28px;
            font-size: 0.9375rem;
          }
        }
      }
    }

    @media (max-width: 768px) {
      .search-widget {
        flex-direction: column;
        padding: 16px;
        gap: 12px;

        &__field {
          width: 100%;
        }

        &__action {
          width: 100%;

          app-button {
            width: 100%;
            display: block;
          }
        }
      }
    }
  `,
})
export class SearchWidgetComponent {
  readonly service = signal('');
  readonly location = signal('');

  readonly searchSubmitted = output<SearchFilter>();

  submitSearch(): void {
    this.searchSubmitted.emit({
      service: this.service().trim(),
      location: this.location().trim(),
    });
  }
}

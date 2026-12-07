import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServicesService } from '../../services.service';
import { ClinicFiltersComponent } from '../../components/clinic-filters/clinic-filters.component';
import { ClinicCardComponent } from '../../components/clinic-card/clinic-card.component';
import { EmptyStateComponent } from '../../../../shared/components/feedback/empty-state.component';
import { LoadingIndicatorComponent } from '../../../../shared/components/feedback/loading-indicator.component';

@Component({
  selector: 'app-services-page',
  imports: [
    FormsModule,
    ClinicFiltersComponent,
    ClinicCardComponent,
    EmptyStateComponent,
    LoadingIndicatorComponent,
  ],
  template: `
    <div class="services-page">
      <div class="services-page__container services-page__layout">
        <!-- Topo: Título, Subtítulo e Ordenação -->
        <header class="services-page__header">
          <div class="services-page__titles">
            <h1 id="services-title" class="services-page__title">Serviços</h1>
            <p class="services-page__subtitle">
              Ache os serviços disponíveis e que melhor atendem sua necessidade.
            </p>
          </div>

          <div class="services-page__sort">
            <label for="sort-select" class="sort-label">Ordenar por:</label>
            <div class="sort-select-wrapper">
              <select
                id="sort-select"
                [ngModel]="servicesService.filters().sortBy"
                (ngModelChange)="onSortChange($event)"
                class="sort-select"
                aria-label="Ordenar resultados"
              >
                <option value="relevance">Relevância</option>
                <option value="rating">Melhor avaliados</option>
                <option value="distance">Menor distância</option>
              </select>
              <span class="select-chevron" aria-hidden="true">▾</span>
            </div>
          </div>
        </header>

        <!-- Barra de Busca Mobile & Botões de Ação -->
        <div class="services-page__mobile-bar">
          <div class="mobile-search-wrapper">
            <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Buscar clínicas, serviços..."
              [ngModel]="servicesService.filters().searchTerm"
              (ngModelChange)="servicesService.setSearchTerm($event)"
              aria-label="Buscar clínicas e serviços"
              class="mobile-search-input"
            />
          </div>

          <div class="mobile-actions">
            <button
              type="button"
              class="mobile-filter-toggle"
              (click)="toggleMobileFilters()"
              [attr.aria-expanded]="showMobileFilters()"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
              </svg>
              <span>Filtros</span>
            </button>

            <span class="results-count">
              {{ filteredClinics().length }} {{ filteredClinics().length === 1 ? 'serviço encontrado' : 'serviços encontrados' }}
            </span>
          </div>
        </div>

        <!-- Conteúdo Principal: Sidebar de Filtros e Grid de Clínicas -->
          <!-- Sidebar Filtros Desktop / Mobile Drawer -->
          <div
            class="services-page__sidebar"
            [class.services-page__sidebar--mobile-open]="showMobileFilters()"
          >
            <app-clinic-filters (cleared)="clearSearchUrl()" />
          </div>

          <!-- Listagem de Clínicas -->
          <section class="services-page__results" aria-labelledby="services-title">
            @if (isLoading()) {
              <div class="loading-wrapper">
                <app-loading-indicator message="Buscando clínicas e serviços..." />
              </div>
            } @else if (filteredClinics().length === 0) {
              <div class="empty-wrapper">
                <app-empty-state
                  title="Nenhum serviço ou clínica encontrado"
                  description="Não encontramos instituições correspondentes aos critérios selecionados. Tente ajustar os filtros ou pesquisar outro termo."
                  actionLabel="Limpar todos os filtros"
                  (actionClick)="handleResetAll()"
                />
              </div>
            } @else {
              <div class="clinics-grid">
                @for (clinic of paginatedClinics(); track clinic.id) {
                  <app-clinic-card [clinic]="clinic" />
                }
              </div>

              <!-- Paginação (Figma) -->
              @if (totalPages() > 1) {
                <nav class="pagination" aria-label="Navegação entre páginas">
                  <button
                    type="button"
                    class="pagination__arrow"
                    [disabled]="currentPage() === 1"
                    (click)="goToPage(currentPage() - 1)"
                    aria-label="Página anterior"
                  >
                    &lsaquo;
                  </button>

                  @for (page of pageNumbers(); track page) {
                    <button
                      type="button"
                      class="pagination__item"
                      [class.pagination__item--active]="currentPage() === page"
                      (click)="goToPage(page)"
                      [attr.aria-current]="currentPage() === page ? 'page' : null"
                    >
                      {{ page }}
                    </button>
                  }

                  <button
                    type="button"
                    class="pagination__arrow"
                    [disabled]="currentPage() === totalPages()"
                    (click)="goToPage(currentPage() + 1)"
                    aria-label="Próxima página"
                  >
                    &rsaquo;
                  </button>
                </nav>
              }
            }
          </section>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
      background-color: var(--color-bg-primary, #121414);
    }

    .services-page {
      padding: 40px 24px 80px;

      &__container {
        max-width: 1152px;
        margin: 0 auto;
      }

      &__header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        grid-area: heading;
        gap: 24px;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 2.25rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0 0 8px;
      }

      &__subtitle {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 1rem;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }

      &__sort {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;

        .sort-label {
          font-family: var(--font-secondary, 'Inter', sans-serif);
          font-size: 0.875rem;
          color: var(--color-subtitle-grey, #b5b5b5);
        }

        .sort-select-wrapper {
          position: relative;
          display: inline-flex;
          align-items: center;

          .sort-select {
            appearance: none;
            background-color: var(--color-bg-secondary, #1a1c1c);
            border: 1px solid var(--color-border-subtle, #252828);
            border-radius: 8px;
            padding: 8px 32px 8px 14px;
            font-family: var(--font-secondary, 'Inter', sans-serif);
            font-size: 0.875rem;
            font-weight: 500;
            color: var(--color-main-white, #f1f1f1);
            cursor: pointer;
            outline: none;

            &:focus {
              border-color: var(--color-main-green, #94fb6c);
            }
          }

          .select-chevron {
            position: absolute;
            right: 12px;
            pointer-events: none;
            color: var(--color-subtitle-grey, #b5b5b5);
            font-size: 0.75rem;
          }
        }
      }

      &__mobile-bar {
        display: none;
        flex-direction: column;
        gap: 16px;
        grid-area: search;
      }

      &__layout {
        display: grid;
        grid-template-columns: 230px minmax(0, 1fr);
        grid-template-areas: "filters heading" "filters results";
        gap: 24px;
        align-items: start;
      }

      &__sidebar {
        grid-area: filters;
        position: sticky;
        top: 96px;
      }

      &__results {
        grid-area: results;
        min-width: 0;
      }
    }

    .clinics-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
    }

    .loading-wrapper,
    .empty-wrapper {
      padding: 60px 20px;
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
      margin-top: 48px;

      &__arrow,
      &__item {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--color-bg-secondary, #1a1c1c);
        border: 1px solid var(--color-border-subtle, #252828);
        color: var(--color-subtitle-grey, #b5b5b5);
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;

        &:hover:not(:disabled) {
          border-color: var(--color-main-green, #94fb6c);
          color: var(--color-main-white, #f1f1f1);
        }

        &:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        &--active {
          background-color: var(--color-main-green, #94fb6c);
          color: var(--color-dark-grey, #121414);
          border-color: var(--color-main-green, #94fb6c);
          font-weight: 700;
        }
      }
    }

    @media (max-width: 960px) {
      .services-page {
        &__header {
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;

          .services-page__sort {
            width: 100%;
            justify-content: space-between;
          }
        }

        &__mobile-bar {
          display: flex;

          .mobile-search-wrapper {
            position: relative;
            width: 100%;

            .search-icon {
              position: absolute;
              left: 14px;
              top: 50%;
              transform: translateY(-50%);
              color: var(--color-subtitle-grey, #b5b5b5);
            }

            .mobile-search-input {
              width: 100%;
              background-color: var(--color-bg-secondary, #1a1c1c);
              border: 1px solid var(--color-border-subtle, #252828);
              border-radius: 12px;
              padding: 12px 14px 12px 42px;
              color: var(--color-main-white, #f1f1f1);
              font-family: var(--font-secondary, 'Inter', sans-serif);
              font-size: 0.9375rem;
              outline: none;

              &:focus {
                border-color: var(--color-main-green, #94fb6c);
              }
            }
          }

          .mobile-actions {
            display: flex;
            align-items: center;
            justify-content: space-between;

            .mobile-filter-toggle {
              display: inline-flex;
              align-items: center;
              gap: 8px;
              background-color: var(--color-bg-secondary, #1a1c1c);
              border: 1px solid var(--color-border-subtle, #252828);
              border-radius: 8px;
              padding: 8px 16px;
              color: var(--color-main-white, #f1f1f1);
              font-family: var(--font-secondary, 'Inter', sans-serif);
              font-size: 0.875rem;
              cursor: pointer;
            }

            .results-count {
              font-family: var(--font-secondary, 'Inter', sans-serif);
              font-size: 0.8125rem;
              color: var(--color-subtitle-grey, #b5b5b5);
            }
          }
        }

        &__layout {
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas: "heading" "search" "filters" "results";
          gap: 16px;
        }

        &__sidebar {
          display: none;
          position: static;

          &--mobile-open {
            display: block;
            margin-bottom: 24px;
          }
        }
      }

      .clinics-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ServicesPageComponent {
  protected readonly servicesService = inject(ServicesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  isLoading = signal(false);
  showMobileFilters = signal(false);
  pageSize = signal(4);

  readonly currentPage = linkedSignal({
    source: () => this.servicesService.filters(),
    computation: () => 1,
  });

  filteredClinics = this.servicesService.filteredClinics;

  totalPages = computed(() => {
    const total = this.filteredClinics().length;
    return Math.max(1, Math.ceil(total / this.pageSize()));
  });

  pageNumbers = computed(() => {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages(); i++) {
      pages.push(i);
    }
    return pages;
  });

  paginatedClinics = computed(() => {
    const clinics = this.filteredClinics();
    const page = this.currentPage();
    const size = this.pageSize();
    const start = (page - 1) * size;
    return clinics.slice(start, start + size);
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const service = params.get('service') ?? params.get('q');
      const location = params.get('location') ?? params.get('loc');
      if (service !== null || location !== null) {
        this.servicesService.setSearchQuery(service ?? '', location ?? '');
      }
    });
  }

  onSortChange(value: 'relevance' | 'rating' | 'distance'): void {
    this.servicesService.setSortBy(value);
  }

  toggleMobileFilters(): void {
    this.showMobileFilters.update((val) => !val);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  handleResetAll(): void {
    this.servicesService.resetFilters();
    this.currentPage.set(1);
    this.clearSearchUrl();
  }

  protected clearSearchUrl(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { service: null, location: null, q: null, loc: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}

import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClinicDetail } from '../../services.model';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';

@Component({
  selector: 'app-clinic-card',
  imports: [RouterLink, BadgeComponent],
  template: `
    <article class="clinic-card" role="region" [attr.aria-label]="clinic().name">
      <!-- Topo: Ícone, Cabeçalho e Badge de Custo -->
      <div class="clinic-card__header">
        <div class="clinic-card__icon-box" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 21h18M3 10h18M5 10v11M19 10v11M9 10v11M15 10v11M12 2 2 7h20L12 2z"></path>
          </svg>
        </div>

        <div class="clinic-card__meta">
          <span class="clinic-card__category">{{ clinic().category }}</span>
          <h2 class="clinic-card__title">{{ clinic().name }}</h2>
          
          <div class="clinic-card__rating">
            <span class="star" aria-hidden="true">★</span>
            <span class="rating-text">{{ clinic().rating }} ({{ clinic().reviewCount }} avaliações)</span>
          </div>
        </div>

        <div class="clinic-card__badge-wrap">
          @if (clinic().costType === 'GRATUITO') {
            <app-badge variant="success" size="sm">
              <span class="badge-icon">🏷️</span> Gratuito
            </app-badge>
          } @else if (clinic().costType === 'TARIFA_SOCIAL') {
            <app-badge variant="neutral" size="sm">
              <span class="badge-icon">🏷️</span> Tarifa Social
            </app-badge>
          } @else {
            <app-badge variant="neutral" size="sm">
              Particular
            </app-badge>
          }
        </div>
      </div>

      <!-- Localização -->
      <div class="clinic-card__location">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
        <span>{{ clinic().location }}</span>
      </div>

      <!-- Tags de Serviços/Especialidades -->
      <div class="clinic-card__tags" role="list">
        @for (tag of clinic().tags; track tag) {
          <span class="clinic-card__tag" role="listitem">{{ tag }}</span>
        }
      </div>

      <!-- Ação: Ver Detalhes e Agendar -->
      <div class="clinic-card__action">
        <a [routerLink]="['/servicos', clinic().id]" queryParamsHandling="preserve" class="action-link">
          Ver Detalhes e Agendar &rarr;
        </a>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .clinic-card {
      background-color: var(--color-bg-secondary, #1a1c1c);
      border: 1px solid var(--color-border-subtle, #252828);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      transition: all 0.2s ease;

      &:hover {
        border-color: rgba(148, 251, 108, 0.35);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      }

      &__header {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: start;
        gap: 16px;
      }

      &__icon-box {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background-color: rgba(148, 251, 108, 0.08);
        border: 1px solid rgba(148, 251, 108, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--color-main-green, #94fb6c);
        flex-shrink: 0;
      }

      &__meta {
        flex: 1;
        min-width: 0;
      }

      &__category {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--color-subtitle-grey, #b5b5b5);
        display: block;
        margin-bottom: 4px;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--color-main-white, #f1f1f1);
        margin: 0 0 6px;
        line-height: 1.3;
        overflow-wrap: anywhere;
      }

      &__rating {
        display: flex;
        align-items: center;
        gap: 6px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.8125rem;
        color: var(--color-subtitle-grey, #b5b5b5);

        .star {
          color: #82effa;
          font-size: 0.9375rem;
        }
      }

      &__badge-wrap {
        flex-shrink: 0;

        .badge-icon {
          margin-right: 4px;
        }
      }

      &__location {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        color: var(--color-subtitle-grey, #b5b5b5);

        svg {
          color: #82effa;
          flex-shrink: 0;
        }
      }

      &__tags {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      &__tag {
        background-color: #222424;
        border: 1px solid #2d3030;
        border-radius: 6px;
        padding: 4px 10px;
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        color: var(--color-subtitle-grey, #b5b5b5);
      }

      &__action {
        margin-top: 8px;

        .action-link {
          text-decoration: none;
          display: grid;
          place-items: center;
          min-height: 48px;
          padding: 8px 16px;
          border-radius: 10px;
          background: var(--color-main-green);
          color: var(--color-dark-grey);
          box-shadow: var(--shadow-button);
          font: 600 0.9375rem var(--font-secondary);
          text-align: center;

          &:hover { filter: brightness(1.08); }
          &:focus-visible {
            outline: 2px solid var(--color-main-green);
            outline-offset: 3px;
          }
        }
      }
    }

    @media (max-width: 480px) {
      .clinic-card {
        padding: 16px;

        &__header { grid-template-columns: auto minmax(0, 1fr); gap: 10px; }
        &__badge-wrap { grid-column: 2; grid-row: 1; justify-self: end; }
        &__meta { grid-column: 2; grid-row: 2; }
        &__icon-box { grid-row: 1 / span 2; }

        &__title {
          font-size: 1.125rem;
          white-space: normal;
        }
      }
    }
  `,
})
export class ClinicCardComponent {
  readonly clinic = input.required<ClinicDetail>();
}

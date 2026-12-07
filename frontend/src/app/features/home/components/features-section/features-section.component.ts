import { Component } from '@angular/core';

interface FeatureCard {
  icon: 'search' | 'choose' | 'schedule';
  title: string;
  description: string;
}

@Component({
  selector: 'app-features-section',
  template: `
    <section class="features" aria-labelledby="features-heading">
      <div class="features__inner">
        <h2 id="features-heading" class="features__title">
          Explore as nossas funcionalidades
        </h2>

        <div class="features__grid">
          @for (card of features; track card.title) {
            <article class="feature-card">
              <div class="feature-card__inner">
                <div class="feature-card__icon" aria-hidden="true">
                  @switch (card.icon) {
                    @case ('search') {
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    }
                    @case ('choose') {
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                        <polyline points="10 9 9 9 8 9"></polyline>
                      </svg>
                    }
                    @case ('schedule') {
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                    }
                  }
                </div>

                <h3 class="feature-card__title">{{ card.title }}</h3>
                <p class="feature-card__description">{{ card.description }}</p>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .features {
      width: 100%;
      padding: 96px 32px 120px;
      background-color: var(--color-bg-primary, #121414);

      &__inner {
        max-width: 1120px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 56px;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 2.25rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        text-align: center;
        margin: 0;
      }

      &__grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 32px;
        width: 100%;
      }
    }

    .feature-card {
      &__inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 16px;
      }

      &__icon {
        width: 80px;
        height: 80px;
        border-radius: 14px;
        background-color: var(--color-bg-secondary, #1a1c1c);
        border: 1px solid var(--color-border-subtle, #252525);
        color: var(--color-main-white, #f1f1f1);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      &:hover .feature-card__icon {
        border-color: var(--color-main-green, #94fb6c);
        color: var(--color-main-green, #94fb6c);
        transform: scale(1.05);
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__description {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        line-height: 1.6;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }
    }

    @media (max-width: 600px) {
      .feature-card__icon { width: 56px; height: 56px; }
    }

    @media (max-width: 860px) {
      .features {
        padding: 64px 20px 80px;

        &__title {
          font-size: 1.75rem;
        }

        &__grid {
          grid-template-columns: minmax(0, 1fr);
          gap: 48px;
        }
      }
    }
  `,
})
export class FeaturesSectionComponent {
  protected readonly features: FeatureCard[] = [
    {
      icon: 'search',
      title: 'Procure',
      description: 'Utilize nossa busca ou navegue pelo mapa para encontrar a especialidade desejada próxima a você.',
    },
    {
      icon: 'choose',
      title: 'Escolha',
      description: 'Analise as clínicas disponíveis, verifique os requisitos de atendimento e disponibilidade de vagas.',
    },
    {
      icon: 'schedule',
      title: 'Agende',
      description: 'Entre em contato diretamente com a clínica universitária através dos canais fornecidos para triagem.',
    },
  ];
}

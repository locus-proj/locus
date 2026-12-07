import { Component } from '@angular/core';

interface TrustBenefit {
  number: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-trust-section',
  template: `
    <section class="trust" aria-labelledby="trust-heading">
      <div class="trust__inner">
        <!-- Coluna Esquerda: Título e Apresentação -->
        <div class="trust__header">
          <span class="trust__eyebrow">SOBRE O ATENDIMENTO</span>
          <h2 id="trust-heading" class="trust__title">
            Por que confiar no atendimento da UNIT
          </h2>
          <p class="trust__description">
            Um atendimento sério, com propósito acadêmico e supervisão profissional em cada etapa.
          </p>
        </div>

        <!-- Coluna Direita: Benefícios Numerados (Figma #52:59) -->
        <div class="trust__list">
          @for (item of benefits; track item.number) {
            <div class="trust-item">
              <span class="trust-item__number" aria-hidden="true">{{ item.number }}</span>
              <div class="trust-item__content">
                <h3 class="trust-item__title">{{ item.title }}</h3>
                <p class="trust-item__description">{{ item.description }}</p>
              </div>
            </div>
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

    .trust {
      width: 100%;
      background-color: var(--color-bg-secondary, #1a1c1c);
      padding: 96px 32px;
      border-bottom: 1px solid var(--color-border-subtle, #252525);

      &__inner {
        max-width: 1120px;
        margin: 0 auto;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 64px;
        align-items: center;
      }

      &__header {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      &__eyebrow {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: var(--color-subtitle-grey, #b5b5b5);
        text-transform: uppercase;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 2.25rem;
        font-weight: 600;
        line-height: 1.25;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__description {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 1rem;
        line-height: 1.6;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }

      &__list {
        display: flex;
        flex-direction: column;
        gap: 40px;
      }
    }

    .trust-item {
      display: flex;
      gap: 24px;
      align-items: flex-start;

      &__number {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--color-main-green, #94fb6c);
        line-height: 1;
        padding-top: 2px;
        min-width: 20px;
      }

      &__content {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--color-main-white, #f1f1f1);
        margin: 0;
      }

      &__description {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 0.875rem;
        line-height: 1.5;
        color: var(--color-subtitle-grey, #b5b5b5);
        margin: 0;
      }
    }

    @media (max-width: 860px) {
      .trust {
        padding: 64px 20px;

        &__inner {
          grid-template-columns: 1fr;
          gap: 48px;
        }

        &__title {
          font-size: 1.75rem;
        }
      }
    }
  `,
})
export class TrustSectionComponent {
  protected readonly benefits: TrustBenefit[] = [
    {
      number: '1',
      title: 'Gratuito ou a preço social',
      description: 'Atendimento sem custo ou com valores reduzidos, conforme o serviço.',
    },
    {
      number: '2',
      title: 'Supervisionado por docentes',
      description: 'Cada atendimento é acompanhado por um professor especialista da área.',
    },
    {
      number: '3',
      title: 'Feito por estudantes da UNIT',
      description: 'Prática real da formação dos cursos de saúde, dentro da rotina do curso.',
    },
  ];
}

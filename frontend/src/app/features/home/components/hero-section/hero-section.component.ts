import { Component, output } from '@angular/core';
import { SearchFilter, SearchWidgetComponent } from '../search-widget/search-widget.component';

@Component({
  selector: 'app-hero-section',
  imports: [SearchWidgetComponent],
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__inner">
        <!-- Título e Subtítulo Principais -->
        <div class="hero__header">
          <h1 id="hero-title" class="hero__title">
            Encontre atendimento especializado gratuito
          </h1>
          <p class="hero__subtitle">
            Acesse os serviços de psicologia, fisioterapia, estética e odontologia oferecidos pela UNIT.
          </p>
        </div>

        <!-- Widget Flutuante de Busca -->
        <div class="hero__search">
          <app-search-widget (searchSubmitted)="searchTriggered.emit($event)" />
        </div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .hero {
      position: relative;
      width: 100%;
      min-height: 752px;
      padding: 96px 24px 96px;
      display: flex;
      justify-content: center;
      align-items: center;
      background-color: var(--color-bg-primary, #121414);
      background-image:
        linear-gradient(
          180deg,
          rgba(18, 20, 20, 0.15) 0%,
          rgba(18, 20, 20, 0.25) 65%,
          rgba(18, 20, 20, 0.55) 88%,
          var(--color-bg-primary, #121414) 100%
        ),
        url('/images/hero-banner.png');
      background-size: cover;
      background-position: center top;
      background-repeat: no-repeat;

      &__inner {
        position: relative;
        z-index: 1;
        max-width: 1024px;
        width: 100%;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 48px;
      }

      &__header {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
        max-width: 920px;
      }

      &__title {
        font-family: var(--font-primary, 'Sora', sans-serif);
        font-weight: 600;
        font-size: clamp(2.5rem, 5.15vw, 4.125rem);
        line-height: 1.15;
        color: var(--color-main-white, #f1f1f1);
        letter-spacing: -0.02em;
        margin: 0;
      }

      &__subtitle {
        font-family: var(--font-secondary, 'Inter', sans-serif);
        font-size: 1.125rem;
        line-height: 1.6;
        color: var(--color-subtitle-grey, #b5b5b5);
        max-width: 680px;
        margin: 0;
      }

      &__search {
        width: 100%;
      }
    }

    @media (max-width: 768px) {
      .hero {
        padding: 56px 16px 72px;
        min-height: auto;
        background-size: 100% 100%, cover;
        background-position: center;

        &__title {
          font-size: 2rem;
          line-height: 1.25;
        }

        &__subtitle {
          font-size: 0.9375rem;
        }

        &__inner {
          gap: 36px;
        }
      }
    }
  `,
})
export class HeroSectionComponent {
  readonly searchTriggered = output<SearchFilter>();
}

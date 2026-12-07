import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HeroSectionComponent } from './components/hero-section/hero-section.component';
import { TrustSectionComponent } from './components/trust-section/trust-section.component';
import { FeaturesSectionComponent } from './components/features-section/features-section.component';
import { SearchFilter } from './components/search-widget/search-widget.component';

@Component({
  selector: 'app-home-page',
  imports: [HeroSectionComponent, TrustSectionComponent, FeaturesSectionComponent],
  template: `
    <div class="home-page">
      <app-hero-section (searchTriggered)="handleSearch($event)" />
      <app-trust-section />
      <app-features-section />
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .home-page {
      display: flex;
      flex-direction: column;
      width: 100%;
    }
  `,
})
export class HomePageComponent {
  private readonly router = inject(Router);

  handleSearch(filter: SearchFilter): void {
    void this.router.navigate(['/servicos'], {
      queryParams: { service: filter.service, location: filter.location },
    });
  }
}

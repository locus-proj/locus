import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { routes } from '../../app.routes';
import { HomePageComponent } from './home-page.component';

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;
  let routerSpy: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    routerSpy = { navigate: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [{ provide: Router, useValue: routerSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create home page component', () => {
    expect(component).toBeTruthy();
  });

  it('should render hero, trust, and features sections', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-hero-section')).toBeTruthy();
    expect(el.querySelector('app-trust-section')).toBeTruthy();
    expect(el.querySelector('app-features-section')).toBeTruthy();
  });

  it('should navigate to /servicos with query params on search', () => {
    component.handleSearch({ service: 'Fisioterapia', location: 'Boa Viagem' });
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/servicos'], {
      queryParams: { service: 'Fisioterapia', location: 'Boa Viagem' },
    });
  });
});

describe('Busca da Home na listagem de serviços', () => {
  it('envia os campos do formulário e combina serviço e localização nos resultados', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    const router = TestBed.inject(Router);

    async function search(location: string): Promise<void> {
      await harness.navigateByUrl('/');
      const home = harness.routeNativeElement!;
      const serviceInput = home.querySelector<HTMLInputElement>('#search-service')!;
      const locationInput = home.querySelector<HTMLInputElement>('#search-location')!;
      serviceInput.value = 'Fisioterapia Respiratória';
      serviceInput.dispatchEvent(new Event('input', { bubbles: true }));
      locationInput.value = location;
      locationInput.dispatchEvent(new Event('input', { bubbles: true }));

      const navigation = firstValueFrom(router.events.pipe(filter((event) => event instanceof NavigationEnd)));
      home.querySelector<HTMLButtonElement>('app-search-widget button[type="submit"]')!.click();
      await navigation;
      await harness.fixture.whenStable();
      harness.detectChanges();

      const url = router.parseUrl(router.url);
      expect(url.root.children['primary'].segments[0].path).toBe('servicos');
      expect(url.queryParams).toEqual({ service: 'Fisioterapia Respiratória', location });
    }

    await search('Bloco 3');
    const cards = harness.routeNativeElement!.querySelectorAll('app-clinic-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].textContent).toContain('Laboratório de Fisioterapia');

    await search('Bloco 1');
    expect(harness.routeNativeElement!.querySelectorAll('app-clinic-card')).toHaveLength(0);
    expect(harness.routeNativeElement!.querySelector('app-empty-state')).toBeTruthy();
  });
});

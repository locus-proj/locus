import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchWidgetComponent, SearchFilter } from './search-widget.component';

describe('SearchWidgetComponent', () => {
  let component: SearchWidgetComponent;
  let fixture: ComponentFixture<SearchWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchWidgetComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create search widget component', () => {
    expect(component).toBeTruthy();
  });

  it('should emit search filter values on submit', () => {
    let emittedFilter: SearchFilter | undefined;
    component.searchSubmitted.subscribe((filter) => {
      emittedFilter = filter;
    });

    component.service.set('Psicologia');
    component.location.set('Recife');
    fixture.detectChanges();

    component.submitSearch();

    expect(emittedFilter).toEqual({
      service: 'Psicologia',
      location: 'Recife',
    });
  });
});

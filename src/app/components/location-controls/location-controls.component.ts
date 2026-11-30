import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CALCULATION_METHODS, QUICK_CITIES } from '../../constants/methods';

export interface CitySearchEvent {
  query: string;
  displayLabel?: string;
}

@Component({
  selector: 'app-location-controls',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section
      aria-label="Recherche de ville et méthode de calcul"
      class="relative z-20 -mt-9 bg-white border border-[#E3DDD0] rounded-2xl shadow-[0_12px_36px_rgba(11,43,38,0.08)] p-5 sm:p-6 space-y-5"
    >
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
        <!-- City Search Form using ngModel -->
        <form
          (ngSubmit)="onSubmit()"
          class="lg:col-span-7 space-y-2"
          role="search"
        >
          <label
            for="city-search-input"
            class="block text-xs font-semibold text-[#3C4642]"
          >
            Rechercher une ville
          </label>
          <div class="flex items-stretch gap-2.5">
            <div class="relative flex-1 min-w-0">
              <svg
                class="w-4 h-4 text-[#6B7470] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                id="city-search-input"
                name="cityQuery"
                type="text"
                [(ngModel)]="cityInput"
                placeholder="Ex. Tunis, Paris, Casablanca, Le Caire…"
                class="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm text-[#141917] bg-[#F8F6F1] border border-[#DDD7C9] rounded-lg placeholder:text-[#868B87] focus:outline-none focus:bg-white focus:border-[#0B2B26] focus:ring-2 focus:ring-[#0B2B26]/15 transition-colors"
              />
            </div>
            <button
              type="submit"
              class="min-h-[44px] px-5 py-2 text-sm font-medium text-[#FBF9F4] bg-[#0B2B26] hover:bg-[#134039] active:bg-[#08201C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2B26] focus-visible:ring-offset-2"
            >
              Rechercher
            </button>
          </div>
        </form>

        <!-- Calculation Method Dropdown using ngModel -->
        <div class="lg:col-span-5 space-y-2">
          <label
            for="method-select"
            class="block text-xs font-semibold text-[#3C4642]"
          >
            Méthode de calcul
          </label>
          <select
            id="method-select"
            name="calculationMethod"
            [ngModel]="selectedMethod"
            (ngModelChange)="onMethodSelect($event)"
            class="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#141917] bg-[#F8F6F1] border border-[#DDD7C9] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2B26] focus:ring-2 focus:ring-[#0B2B26]/15 transition-colors cursor-pointer"
          >
            @for (method of methods; track method.id) {
              <option [ngValue]="method.id">{{ method.label }}</option>
            }
          </select>
        </div>
      </div>

      <!-- Quick Access Cities -->
      <div class="pt-4 border-t border-[#EFECE4] flex flex-wrap items-center gap-2">
        <span class="text-xs text-[#6B7470] mr-1">Villes :</span>
        @for (city of quickCities; track city.query) {
          <button
            type="button"
            (click)="selectQuickCity(city.query, city.label)"
            [class]="
              isCurrentCity(city.label)
                ? 'px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2B26] bg-[#0B2B26] text-[#FBF9F4]'
                : 'px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2B26] bg-[#F4F1EA] text-[#353D39] hover:bg-[#E9E4D8] hover:text-[#141917]'
            "
          >
            {{ city.label }}
          </button>
        }
      </div>
    </section>
  `,
})
export class LocationControlsComponent implements OnChanges {
  @Input() currentCity = 'Tunis';
  @Input() selectedMethod = 3;

  @Output() searchCity = new EventEmitter<CitySearchEvent>();
  @Output() changeMethod = new EventEmitter<number>();

  readonly methods = CALCULATION_METHODS;
  readonly quickCities = QUICK_CITIES;

  cityInput = this.currentCity;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentCity']) {
      this.cityInput = this.currentCity;
    }
  }

  onSubmit(): void {
    const trimmed = this.cityInput.trim();
    if (!trimmed) return;
    this.searchCity.emit({ query: trimmed });
  }

  onMethodSelect(methodId: number): void {
    this.changeMethod.emit(Number(methodId));
  }

  selectQuickCity(query: string, displayLabel: string): void {
    this.searchCity.emit({ query, displayLabel });
  }

  isCurrentCity(label: string): boolean {
    return this.currentCity.toLowerCase() === label.toLowerCase();
  }
}

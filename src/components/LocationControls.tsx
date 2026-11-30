import { FormEvent, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { CALCULATION_METHODS, QUICK_CITIES } from '../constants/methods';

interface LocationControlsProps {
  currentCity: string;
  selectedMethod: number;
  onSearchCity: (cityQuery: string, displayLabel?: string) => void;
  onChangeMethod: (methodId: number) => void;
}

export function LocationControls({
  currentCity,
  selectedMethod,
  onSearchCity,
  onChangeMethod,
}: LocationControlsProps) {
  const [cityInput, setCityInput] = useState(currentCity);

  useEffect(() => {
    setCityInput(currentCity);
  }, [currentCity]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = cityInput.trim();
    if (!trimmed) return;
    onSearchCity(trimmed);
  };

  return (
    <section
      aria-label="Recherche de ville et méthode de calcul"
      className="relative z-20 -mt-9 bg-white border border-[#E3DDD0] rounded-2xl shadow-[0_12px_36px_rgba(11,43,38,0.08)] p-5 sm:p-6 space-y-5"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
        {/* City Search Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 space-y-2"
          role="search"
        >
          <label
            htmlFor="city-search-input"
            className="block text-xs font-semibold text-[#3C4642]"
          >
            Rechercher une ville
          </label>
          <div className="flex items-stretch gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#6B7470] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="city-search-input"
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Ex. Tunis, Paris, Casablanca, Le Caire…"
                className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm text-[#141917] bg-[#F8F6F1] border border-[#DDD7C9] rounded-lg placeholder:text-[#868B87] focus:outline-none focus:bg-white focus:border-[#0B2B26] focus:ring-2 focus:ring-[#0B2B26]/15 transition-colors"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 text-sm font-medium text-[#FBF9F4] bg-[#0B2B26] hover:bg-[#134039] active:bg-[#08201C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2B26] focus-visible:ring-offset-2"
            >
              Rechercher
            </button>
          </div>
        </form>

        {/* Calculation Method Selector */}
        <div className="lg:col-span-5 space-y-2">
          <label
            htmlFor="method-select"
            className="block text-xs font-semibold text-[#3C4642]"
          >
            Méthode de calcul
          </label>
          <select
            id="method-select"
            value={selectedMethod}
            onChange={(e) => onChangeMethod(Number(e.target.value))}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#141917] bg-[#F8F6F1] border border-[#DDD7C9] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2B26] focus:ring-2 focus:ring-[#0B2B26]/15 transition-colors cursor-pointer"
          >
            {CALCULATION_METHODS.map((method) => (
              <option key={method.id} value={method.id}>
                {method.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Access Cities */}
      <div className="pt-4 border-t border-[#EFECE4] flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#6B7470] mr-1">Villes :</span>
        {QUICK_CITIES.map((city) => {
          const isCurrent =
            currentCity.toLowerCase() === city.label.toLowerCase();
          return (
            <button
              key={city.query}
              type="button"
              onClick={() => onSearchCity(city.query, city.label)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2B26] ${
                isCurrent
                  ? 'bg-[#0B2B26] text-[#FBF9F4]'
                  : 'bg-[#F4F1EA] text-[#353D39] hover:bg-[#E9E4D8] hover:text-[#141917]'
              }`}
            >
              {city.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

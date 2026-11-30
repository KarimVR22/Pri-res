import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  LocationState,
  NextPrayerSummary,
  PrayerScheduleData,
} from '../../models/prayer.model';
import {
  formatCoordinate,
  formatFrenchHijriDate,
} from '../../utils/prayer-time.util';

@Component({
  selector: 'app-hero-banner',
  standalone: true,
  template: `
    <header class="relative overflow-hidden bg-[#0B2B26] text-[#FBF9F4]">
      <!-- Architectural limestone arches backdrop veiled under deep emerald scrim -->
      @if (!imgFailed) {
        <img
          src="/images/courtyard_light_arches.jpg"
          alt=""
          aria-hidden="true"
          referrerpolicy="no-referrer"
          (error)="imgFailed = true"
          class="absolute inset-0 w-full h-full object-cover object-center opacity-25 mix-blend-luminosity scale-105"
        />
      }

      <!-- Measured contrast scrim ensuring WCAG AAA readability -->
      <div
        aria-hidden="true"
        class="absolute inset-0 bg-gradient-to-br from-[#071F1B]/95 via-[#0B2B26]/88 to-[#123A33]/92"
      ></div>

      <!-- Subtle geometric lattice texture -->
      <svg
        aria-hidden="true"
        class="absolute inset-0 w-full h-full opacity-[0.045] pointer-events-none"
      >
        <defs>
          <pattern
            id="maghrebi-lattice"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M32 0 L64 32 L32 64 L0 32 Z M32 10 L54 32 L32 54 L10 32 Z"
              fill="none"
              stroke="#E6C98B"
              stroke-width="0.9"
            />
            <circle
              cx="32"
              cy="32"
              r="6"
              fill="none"
              stroke="#E6C98B"
              stroke-width="0.8"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#maghrebi-lattice)" />
      </svg>

      <!-- Content Container -->
      <div class="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-5 pb-16 sm:pb-20">
        <!-- Top Bar -->
        <div class="flex items-center justify-between gap-6 pb-8 border-b border-[#E6C98B]/20">
          <div class="flex items-center gap-3 shrink-0">
            <svg
              viewBox="0 0 28 28"
              class="w-6 h-6 text-[#D8B66E] shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="5"
                y="5"
                width="18"
                height="18"
                stroke="currentColor"
                stroke-width="1.25"
              />
              <rect
                x="5"
                y="5"
                width="18"
                height="18"
                transform="rotate(45 14 14)"
                stroke="currentColor"
                stroke-width="1.25"
              />
              <circle cx="14" cy="14" r="2.2" fill="currentColor" />
            </svg>
            <span class="font-editorial text-xl sm:text-2xl font-medium tracking-tight text-[#FBF9F4] whitespace-nowrap">
              Horaires de Prière
            </span>
          </div>

          <div class="flex items-center gap-4 sm:gap-6 shrink-0">
            @if (nextPrayer) {
              <div class="hidden sm:flex items-baseline gap-2 text-sm text-[#DCE7E3]">
                <span class="text-xs text-[#A9C2BA]">Heure locale</span>
                <span class="font-mono tabular-nums font-medium text-[#FBF9F4] tracking-wide">
                  {{ nextPrayer.cityClock }}
                </span>
              </div>
            }

            <button
              type="button"
              (click)="locateMe.emit()"
              [disabled]="isLocating"
              class="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-[#0B2B26] bg-[#E2C47F] hover:bg-[#ECD296] active:bg-[#D5B56E] disabled:opacity-65 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C47F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2B26]"
            >
              @if (isLocating) {
                <svg
                  class="w-4 h-4 animate-spin shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              } @else {
                <svg
                  class="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <line x1="2" x2="5" y1="12" y2="12" />
                  <line x1="19" x2="22" y1="12" y2="12" />
                  <line x1="12" x2="12" y1="2" y2="5" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                  <circle cx="12" cy="12" r="7" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              }
              <span>{{ isLocating ? 'Localisation…' : 'Ma position' }}</span>
            </button>
          </div>
        </div>

        <!-- Main Hero Grid -->
        <div class="pt-8 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <!-- Left: City, Dates & Coordinates -->
          <div class="lg:col-span-7 space-y-5">
            <div class="space-y-2.5">
              <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#DFC68E]">
                <span>{{ gregorianDate }}</span>
                @if (hijriFr) {
                  <span aria-hidden="true" class="text-[#DFC68E]/50">·</span>
                  <span>{{ hijriFr }}</span>
                }
              </div>

              <h1 class="font-editorial text-5xl sm:text-6xl font-medium tracking-tight text-[#FBF9F4] leading-[1.04]">
                {{ location.displayName }}
              </h1>

              @if (hijriAr) {
                <p
                  dir="rtl"
                  lang="ar"
                  class="text-lg sm:text-xl text-[#D6E3DF]/85 text-left font-normal"
                >
                  {{ hijriAr }}
                </p>
              }
            </div>

            <!-- Geographic Coordinates & Timezone -->
            <div class="pt-3 border-t border-white/12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#C7D8D3]">
              @if (latFormatted && lngFormatted) {
                <span>
                  Latitude
                  <strong class="font-mono tabular-nums font-medium text-[#FBF9F4] ml-1">
                    {{ latFormatted }}
                  </strong>
                </span>
                <span>
                  Longitude
                  <strong class="font-mono tabular-nums font-medium text-[#FBF9F4] ml-1">
                    {{ lngFormatted }}
                  </strong>
                </span>
              }
              @if (schedule?.meta?.timezone) {
                <span>
                  Fuseau
                  <strong class="font-mono font-medium text-[#FBF9F4] ml-1">
                    {{ schedule?.meta?.timezone }}
                  </strong>
                </span>
              }
            </div>
          </div>

          <!-- Right: Next Prayer & Live Countdown Timepiece -->
          <div class="lg:col-span-5">
            <div class="bg-white/[0.06] backdrop-blur-md border border-[#E2C47F]/30 rounded-2xl p-6 sm:p-7 space-y-5">
              @if (loading && !nextPrayer) {
                <div class="space-y-4 animate-pulse" aria-busy="true">
                  <div class="h-3.5 w-32 bg-white/15 rounded"></div>
                  <div class="h-11 w-48 bg-white/15 rounded"></div>
                  <div class="h-14 w-full bg-white/10 rounded-lg"></div>
                </div>
              } @else if (nextPrayer) {
                <div class="flex items-baseline justify-between gap-4">
                  <span class="text-xs font-medium tracking-wide text-[#E2C47F]">
                    Prochaine prière{{ nextPrayer.isTomorrow ? ' · Demain' : '' }}
                  </span>
                  <span class="text-xs text-[#C7D8D3]">
                    Précédente : {{ nextPrayer.previousLabel }}
                    <span class="font-mono tabular-nums">
                      {{ nextPrayer.previousTime }}
                    </span>
                  </span>
                </div>

                <div class="flex items-baseline justify-between gap-4">
                  <div class="flex items-baseline gap-3">
                    <span class="font-editorial text-4xl sm:text-[2.75rem] font-medium text-[#FBF9F4] leading-none">
                      {{ nextPrayer.nextLabel }}
                    </span>
                    <span dir="rtl" lang="ar" class="text-2xl text-[#E2C47F]">
                      {{ nextPrayer.nextArabic }}
                    </span>
                  </div>
                  <span class="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#E2C47F]">
                    {{ nextPrayer.nextTime }}
                  </span>
                </div>

                <!-- Live Countdown Readout -->
                <div class="pt-4 border-t border-white/12 space-y-3">
                  <div class="flex items-baseline justify-between gap-2">
                    <span class="text-xs text-[#C7D8D3]">Temps restant</span>
                    <span class="font-mono tabular-nums text-xs text-[#C7D8D3]">
                      {{ nextPrayer.progressPercent }} % écoulé
                    </span>
                  </div>

                  <div class="grid grid-cols-3 gap-2.5 text-center">
                    <div class="bg-[#071D19]/65 border border-white/10 rounded-lg py-2.5 px-2">
                      <div class="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#FBF9F4]">
                        {{ nextPrayer.remainingHours }}
                      </div>
                      <div class="mt-0.5 text-[11px] text-[#A9C2BA]">heures</div>
                    </div>
                    <div class="bg-[#071D19]/65 border border-white/10 rounded-lg py-2.5 px-2">
                      <div class="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#FBF9F4]">
                        {{ nextPrayer.remainingMinutes }}
                      </div>
                      <div class="mt-0.5 text-[11px] text-[#A9C2BA]">minutes</div>
                    </div>
                    <div class="bg-[#071D19]/65 border border-white/10 rounded-lg py-2.5 px-2">
                      <div class="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#E2C47F]">
                        {{ nextPrayer.remainingSeconds }}
                      </div>
                      <div class="mt-0.5 text-[11px] text-[#A9C2BA]">secondes</div>
                    </div>
                  </div>

                  <!-- Progress Bar -->
                  <div
                    class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden"
                    role="progressbar"
                    [attr.aria-valuenow]="nextPrayer.progressPercent"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-label="Progression vers la prochaine prière"
                  >
                    <div
                      class="h-full bg-[#E2C47F] rounded-full transition-transform duration-300 origin-left"
                      [style.transform]="progressScale"
                    ></div>
                  </div>
                </div>
              } @else {
                <p class="text-sm text-[#C7D8D3]">
                  Saisissez une ville pour afficher la prochaine prière.
                </p>
              }
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
})
export class HeroBannerComponent {
  @Input({ required: true }) location!: LocationState;
  @Input() schedule: PrayerScheduleData | null = null;
  @Input() nextPrayer: NextPrayerSummary | null = null;
  @Input() loading = false;
  @Input() isLocating = false;

  @Output() locateMe = new EventEmitter<void>();

  imgFailed = false;

  get hijriFr(): string {
    return this.schedule ? formatFrenchHijriDate(this.schedule.date.hijri) : '';
  }

  get hijriAr(): string {
    if (!this.schedule) return '';
    const h = this.schedule.date.hijri;
    return `${h.day} ${h.month.ar} ${h.year}`;
  }

  get gregorianDate(): string {
    if (this.nextPrayer?.cityGregorianDate) {
      return this.nextPrayer.cityGregorianDate;
    }
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  get latFormatted(): string {
    const lat = this.schedule?.meta.latitude ?? this.location.latitude;
    return typeof lat === 'number' ? formatCoordinate(lat, 'lat') : '';
  }

  get lngFormatted(): string {
    const lng = this.schedule?.meta.longitude ?? this.location.longitude;
    return typeof lng === 'number' ? formatCoordinate(lng, 'lng') : '';
  }

  get progressScale(): string {
    const pct = this.nextPrayer?.progressPercent ?? 0;
    return `scaleX(${Math.max(0.02, pct / 100)})`;
  }
}

import { Component, Input } from '@angular/core';
import { CALCULATION_METHODS } from '../../constants/methods';
import {
  LocationState,
  NextPrayerSummary,
  PrayerScheduleData,
  SolarMarkerPoint,
} from '../../models/prayer.model';
import {
  cleanTime,
  formatCoordinate,
  timeToMinutes,
} from '../../utils/prayer-time.util';

@Component({
  selector: 'app-solar-timeline',
  standalone: true,
  template: `
    @if (schedule) {
      <section
        aria-label="Parcours solaire et informations géographiques"
        class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <!-- Left: Live Solar Progression Arch -->
        <div class="lg:col-span-7 bg-white border border-[#E3DDD0] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 class="font-editorial text-2xl font-medium text-[#141917]">
                Cycle solaire du jour
              </h2>
              <p class="text-xs text-[#6B7470] mt-0.5">
                Position actuelle de la journée entre l’aube et la nuit
              </p>
            </div>
            <div class="text-xs text-[#5C6561] flex items-center gap-3">
              <span>
                Lever
                <strong class="font-mono tabular-nums font-medium text-[#141917] ml-1">
                  {{ sunriseTime }}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Coucher
                <strong class="font-mono tabular-nums font-medium text-[#141917] ml-1">
                  {{ sunsetTime }}
                </strong>
              </span>
            </div>
          </div>

          <div class="w-full overflow-hidden">
            <svg
              viewBox="0 0 600 176"
              class="w-full h-auto"
              role="img"
              aria-label="Courbe solaire des horaires de prière du jour"
            >
              <defs>
                <linearGradient id="solar-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#D8B66E" stop-opacity="0.24" />
                  <stop offset="100%" stop-color="#D8B66E" stop-opacity="0.0" />
                </linearGradient>
              </defs>

              <!-- Horizon line -->
              <line
                x1="24"
                y1="136"
                x2="576"
                y2="136"
                stroke="#E5DFD2"
                stroke-width="1"
              />

              <!-- Soft sunlit arch fill -->
              <path
                d="M 36 136 Q 300 -60 564 136 Z"
                fill="url(#solar-fill)"
              />

              <!-- Architectural arch curve -->
              <path
                d="M 36 136 Q 300 -60 564 136"
                fill="none"
                stroke="#C9B996"
                stroke-width="1.5"
                stroke-dasharray="4 4"
              />

              <!-- Prayer & Solar Markers -->
              @for (m of markers; track m.label) {
                <g>
                  <line
                    [attr.x1]="m.x"
                    [attr.y1]="m.y"
                    [attr.x2]="m.x"
                    y2="136"
                    stroke="#ECE7DB"
                    stroke-width="1"
                  />
                  <circle
                    [attr.cx]="m.x"
                    [attr.cy]="m.y"
                    r="3.5"
                    [attr.fill]="m.passed ? '#0B2B26' : '#FFFFFF'"
                    [attr.stroke]="m.passed ? '#0B2B26' : '#A69570'"
                    stroke-width="1.5"
                  />
                  <text
                    [attr.x]="m.x"
                    y="153"
                    text-anchor="middle"
                    class="fill-[#3C4642] text-[10px] font-medium"
                  >
                    {{ m.label }}
                  </text>
                  <text
                    [attr.x]="m.x"
                    y="167"
                    text-anchor="middle"
                    class="fill-[#767E7A] text-[9.5px] font-mono"
                  >
                    {{ m.time }}
                  </text>
                </g>
              }

              <!-- Current Time Sun/Moon Indicator on Arch -->
              <g>
                <circle
                  [attr.cx]="nowPoint.x"
                  [attr.cy]="nowPoint.y"
                  r="10"
                  [attr.fill]="isDaytime ? '#E2C47F' : '#0B2B26'"
                  opacity="0.22"
                />
                <circle
                  [attr.cx]="nowPoint.x"
                  [attr.cy]="nowPoint.y"
                  r="5.5"
                  [attr.fill]="isDaytime ? '#C99B3B' : '#0B2B26'"
                  stroke="#FFFFFF"
                  stroke-width="2"
                />
              </g>
            </svg>
          </div>
        </div>

        <!-- Right: Geographic Coordinates & Active Calculation Method -->
        <div class="lg:col-span-5 bg-white border border-[#E3DDD0] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 class="font-editorial text-2xl font-medium text-[#141917]">
              Localisation et calcul
            </h2>
            <p class="text-xs text-[#6B7470] mt-0.5">
              Coordonnées géographiques et convention appliquée
            </p>
          </div>

          <dl class="divide-y divide-[#EFECE4] text-sm">
            <div class="py-2.5 flex items-baseline justify-between gap-4">
              <dt class="text-[#6B7470]">Ville / Position</dt>
              <dd class="font-medium text-[#141917] text-right">
                {{ location.displayName }}
              </dd>
            </div>
            <div class="py-2.5 flex items-baseline justify-between gap-4">
              <dt class="text-[#6B7470]">Latitude</dt>
              <dd class="font-mono tabular-nums font-medium text-[#141917]">
                {{ latText }}
              </dd>
            </div>
            <div class="py-2.5 flex items-baseline justify-between gap-4">
              <dt class="text-[#6B7470]">Longitude</dt>
              <dd class="font-mono tabular-nums font-medium text-[#141917]">
                {{ lngText }}
              </dd>
            </div>
            <div class="py-2.5 flex items-baseline justify-between gap-4">
              <dt class="text-[#6B7470]">Fuseau horaire</dt>
              <dd class="font-mono text-xs font-medium text-[#141917]">
                {{ schedule.meta.timezone }}
              </dd>
            </div>
            <div class="pt-2.5 flex items-baseline justify-between gap-4">
              <dt class="text-[#6B7470] shrink-0">Méthode</dt>
              <dd class="font-medium text-[#0B2B26] text-right">
                {{ activeMethodLabel }}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    }
  `,
})
export class SolarTimelineComponent {
  @Input({ required: true }) location!: LocationState;
  @Input() schedule: PrayerScheduleData | null = null;
  @Input() nextPrayer: NextPrayerSummary | null = null;
  @Input() selectedMethod = 3;

  get sunriseTime(): string {
    return cleanTime(this.schedule?.timings.Sunrise);
  }

  get sunsetTime(): string {
    return cleanTime(this.schedule?.timings.Sunset);
  }

  get latText(): string {
    return this.schedule
      ? formatCoordinate(this.schedule.meta.latitude, 'lat')
      : '—';
  }

  get lngText(): string {
    return this.schedule
      ? formatCoordinate(this.schedule.meta.longitude, 'lng')
      : '—';
  }

  get activeMethodLabel(): string {
    const found = CALCULATION_METHODS.find((m) => m.id === this.selectedMethod);
    return found?.label || this.schedule?.meta.method.name || '';
  }

  private getWindowBounds(): {
    startMin: number;
    totalSpan: number;
    currentMin: number;
  } {
    if (!this.schedule) {
      return { startMin: 240, totalSpan: 960, currentMin: 720 };
    }
    const fajrMin = timeToMinutes(this.schedule.timings.Fajr);
    const dhuhrMin = timeToMinutes(this.schedule.timings.Dhuhr);
    const ishaMin = timeToMinutes(this.schedule.timings.Isha);
    const startMin = Math.max(0, fajrMin - 30);
    const endMin = Math.min(24 * 60, ishaMin + 30);
    const totalSpan = Math.max(60, endMin - startMin);
    const currentMin = this.nextPrayer?.currentMinutes ?? dhuhrMin;
    return { startMin, totalSpan, currentMin };
  }

  private pointForMinutes(minutes: number): { x: number; y: number } {
    const { startMin, totalSpan } = this.getWindowBounds();
    const t = Math.min(1, Math.max(0, (minutes - startMin) / totalSpan));
    const x = 36 + t * 528;
    const y = 136 - Math.sin(t * Math.PI) * 98;
    return { x, y };
  }

  get nowPoint(): { x: number; y: number } {
    const { currentMin } = this.getWindowBounds();
    return this.pointForMinutes(currentMin);
  }

  get isDaytime(): boolean {
    if (!this.schedule) return true;
    const { currentMin } = this.getWindowBounds();
    const sunriseMin = timeToMinutes(this.schedule.timings.Sunrise);
    const maghribMin = timeToMinutes(this.schedule.timings.Maghrib);
    return currentMin >= sunriseMin && currentMin <= maghribMin;
  }

  get markers(): SolarMarkerPoint[] {
    if (!this.schedule) return [];
    const { timings } = this.schedule;
    const { currentMin } = this.getWindowBounds();
    const items = [
      { label: 'Fajr', time: cleanTime(timings.Fajr), min: timeToMinutes(timings.Fajr) },
      { label: 'Lever', time: cleanTime(timings.Sunrise), min: timeToMinutes(timings.Sunrise) },
      { label: 'Dhuhr', time: cleanTime(timings.Dhuhr), min: timeToMinutes(timings.Dhuhr) },
      { label: 'Asr', time: cleanTime(timings.Asr), min: timeToMinutes(timings.Asr) },
      { label: 'Maghrib', time: cleanTime(timings.Maghrib), min: timeToMinutes(timings.Maghrib) },
      { label: 'Isha', time: cleanTime(timings.Isha), min: timeToMinutes(timings.Isha) },
    ];

    return items.map((item) => {
      const pt = this.pointForMinutes(item.min);
      return {
        label: item.label,
        time: item.time,
        x: pt.x,
        y: pt.y,
        passed: currentMin >= item.min,
      };
    });
  }
}

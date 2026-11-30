import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { HeroBannerComponent } from '../../components/hero-banner/hero-banner.component';
import {
  CitySearchEvent,
  LocationControlsComponent,
} from '../../components/location-controls/location-controls.component';
import { PrayerCardsGridComponent } from '../../components/prayer-cards-grid/prayer-cards-grid.component';
import { SolarTimelineComponent } from '../../components/solar-timeline/solar-timeline.component';
import {
  LocationState,
  NextPrayerSummary,
  PrayerRowItem,
  PrayerScheduleData,
} from '../../models/prayer.model';
import { AladhanService } from '../../services/aladhan.service';
import { computeNextPrayer } from '../../utils/prayer-time.util';

@Component({
  selector: 'app-horaires-page',
  standalone: true,
  imports: [
    HeroBannerComponent,
    LocationControlsComponent,
    PrayerCardsGridComponent,
    SolarTimelineComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F5F2EB] text-[#141917]">
      <app-hero-banner
        [location]="location"
        [schedule]="schedule"
        [nextPrayer]="nextPrayer"
        [loading]="loading"
        [isLocating]="isLocating"
        (locateMe)="handleLocateMe()"
      />

      <main class="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pb-14 space-y-8 sm:space-y-10">
        <app-location-controls
          [currentCity]="location.displayName"
          [selectedMethod]="selectedMethod"
          (searchCity)="handleSearchCity($event)"
          (changeMethod)="handleMethodChange($event)"
        />

        @if (geoMessage) {
          <div
            role="status"
            class="bg-white border border-[#DFD8C8] rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 text-sm text-[#141917]"
          >
            <span>{{ geoMessage }}</span>
            <button
              type="button"
              (click)="geoMessage = null"
              aria-label="Fermer le message"
              class="p-1 text-[#6B7470] hover:text-[#141917] cursor-pointer"
            >
              <svg
                class="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        }

        <app-prayer-cards-grid
          [rows]="rows"
          [loading]="loading"
          [error]="error"
          (retry)="loadPrayerTimes()"
        />

        <app-solar-timeline
          [location]="location"
          [schedule]="schedule"
          [nextPrayer]="nextPrayer"
          [selectedMethod]="selectedMethod"
        />
      </main>

      <footer class="border-t border-[#E3DDD0] bg-[#EFECE3]">
        <div class="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5E6662]">
          <span>Application « Prières » — Horaires des cinq prières quotidiennes</span>
          <span>Données fournies par AlAdhan Prayer Times API</span>
        </div>
      </footer>
    </div>
  `,
})
export class HorairesPageComponent implements OnInit, OnDestroy {
  private readonly aladhanService = inject(AladhanService);
  private requestSub?: Subscription;
  private geoSub?: Subscription;
  private clockTimer?: ReturnType<typeof setInterval>;

  location: LocationState = {
    mode: 'city',
    query: 'Tunis, Tunisie',
    displayName: 'Tunis',
  };

  selectedMethod = 3;
  schedule: PrayerScheduleData | null = null;
  nextPrayer: NextPrayerSummary | null = null;
  rows: PrayerRowItem[] = [];

  loading = true;
  error: string | null = null;
  isLocating = false;
  geoMessage: string | null = null;

  ngOnInit(): void {
    this.loadPrayerTimes();
    this.clockTimer = setInterval(() => {
      this.recomputeLiveState();
    }, 1000);
  }

  ngOnDestroy(): void {
    this.requestSub?.unsubscribe();
    this.geoSub?.unsubscribe();
    if (this.clockTimer) {
      clearInterval(this.clockTimer);
    }
  }

  loadPrayerTimes(): void {
    this.requestSub?.unsubscribe();
    this.loading = true;
    this.error = null;

    this.requestSub = this.aladhanService
      .getDailyTimings(this.location, this.selectedMethod)
      .subscribe({
        next: (data) => {
          this.schedule = data;
          this.loading = false;
          this.recomputeLiveState();
        },
        error: (err: unknown) => {
          this.error =
            err instanceof Error
              ? err.message
              : 'Erreur lors du chargement des horaires.';
          this.loading = false;
        },
      });
  }

  handleSearchCity(event: CitySearchEvent): void {
    this.geoMessage = null;
    const cleaned = event.query.trim();
    if (!cleaned) return;
    const displayName =
      event.displayLabel ||
      cleaned
        .split(',')[0]
        .trim()
        .replace(/^\w/, (c) => c.toUpperCase());

    this.location = {
      mode: 'city',
      query: cleaned,
      displayName,
    };
    this.loadPrayerTimes();
  }

  handleMethodChange(methodId: number): void {
    this.selectedMethod = methodId;
    this.loadPrayerTimes();
  }

  handleLocateMe(): void {
    if (!('geolocation' in navigator)) {
      this.geoMessage =
        'La géolocalisation n’est pas disponible sur ce navigateur.';
      return;
    }

    this.isLocating = true;
    this.geoMessage = null;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        this.geoSub?.unsubscribe();
        this.geoSub = this.aladhanService
          .reverseGeocodeCity(latitude, longitude)
          .subscribe((cityLabel) => {
            this.location = {
              mode: 'coords',
              query: cityLabel,
              displayName: cityLabel,
              latitude,
              longitude,
            };
            this.isLocating = false;
            this.loadPrayerTimes();
          });
      },
      (geoErr) => {
        this.isLocating = false;
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          this.geoMessage =
            'Accès à la position refusé. Recherchez votre ville directement ci-dessous.';
        } else {
          this.geoMessage =
            'Impossible de détecter votre position actuelle. Veuillez saisir une ville.';
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  private recomputeLiveState(): void {
    if (!this.schedule?.timings) {
      this.nextPrayer = null;
      this.rows = [];
      return;
    }
    const result = computeNextPrayer(
      this.schedule.timings,
      this.schedule.meta.timezone,
      new Date()
    );
    this.nextPrayer = result.summary;
    this.rows = result.rows;
  }
}

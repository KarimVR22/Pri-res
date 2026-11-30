import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PrayerRowItem } from '../../models/prayer.model';

@Component({
  selector: 'app-prayer-cards-grid',
  standalone: true,
  template: `
    <section aria-label="Les cinq prières quotidiennes" class="space-y-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="font-editorial text-2xl sm:text-3xl font-medium text-[#141917]">
          Les cinq prières du jour
        </h2>
        <span class="text-xs text-[#6B7470]">
          Horaires calculés en temps réel via AlAdhan
        </span>
      </div>

      @if (error) {
        <div class="bg-white border border-[#E3DDD0] rounded-2xl px-6 py-14 text-center space-y-4">
          <div class="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#B42318]/10 text-[#B42318]">
            <svg
              class="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
          </div>
          <div class="max-w-md mx-auto space-y-1">
            <p class="text-sm font-semibold text-[#141917]">
              Impossible d’afficher les horaires
            </p>
            <p class="text-sm text-[#5E6662]">{{ error }}</p>
          </div>
          <button
            type="button"
            (click)="retry.emit()"
            class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#FBF9F4] bg-[#0B2B26] hover:bg-[#134039] rounded-lg transition-colors cursor-pointer"
          >
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
              <path d="M21 3v5h-5" />
              <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
              <path d="M8 16H3v5" />
            </svg>
            <span>Réessayer</span>
          </button>
        </div>
      } @else if (loading && rows.length === 0) {
        <div
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          aria-busy="true"
        >
          @for (item of skeletonItems; track item) {
            <div class="bg-white border border-[#E3DDD0] rounded-2xl p-6 space-y-6 animate-pulse">
              <div class="flex items-center justify-between">
                <div class="h-5 w-5 bg-[#EAE5D9] rounded"></div>
                <div class="h-4 w-12 bg-[#F0ECE2] rounded"></div>
              </div>
              <div class="space-y-2">
                <div class="h-6 w-20 bg-[#EAE5D9] rounded"></div>
                <div class="h-3.5 w-16 bg-[#F0ECE2] rounded"></div>
              </div>
              <div class="h-9 w-24 bg-[#EAE5D9] rounded"></div>
            </div>
          }
        </div>
      } @else {
        <ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          @for (row of rows; track row.key) {
            <li
              [class]="
                row.status === 'next'
                  ? 'rounded-2xl p-6 flex flex-col justify-between gap-6 transition-transform duration-200 bg-[#0B2B26] text-[#FBF9F4] border border-[#D8B66E]/60 shadow-[0_14px_32px_rgba(11,43,38,0.22)] lg:-translate-y-1'
                  : 'rounded-2xl p-6 flex flex-col justify-between gap-6 transition-transform duration-200 bg-white text-[#141917] border border-[#E3DDD0]'
              "
            >
              <!-- Top Row: Solar Phase Icon via @switch + Arabic Calligraphy -->
              <div class="flex items-center justify-between gap-2">
                <span
                  [class]="
                    row.status === 'next' ? 'text-[#E2C47F]' : 'text-[#8C7038]'
                  "
                  aria-hidden="true"
                >
                  @switch (row.key) {
                    @case ('Fajr') {
                      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 2v8" />
                        <path d="m4.93 10.93 1.41 1.41" />
                        <path d="M2 18h2" />
                        <path d="M20 18h2" />
                        <path d="m19.07 10.93-1.41 1.41" />
                        <path d="M22 22H2" />
                        <path d="m8 6 4-4 4 4" />
                        <path d="M16 18a4 4 0 0 0-8 0" />
                      </svg>
                    }
                    @case ('Dhuhr') {
                      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2" />
                        <path d="M12 20v2" />
                        <path d="m4.93 4.93 1.41 1.41" />
                        <path d="m17.66 17.66 1.41 1.41" />
                        <path d="M2 12h2" />
                        <path d="M20 12h2" />
                        <path d="m6.34 17.66-1.41 1.41" />
                        <path d="m19.07 4.93-1.41 1.41" />
                      </svg>
                    }
                    @case ('Asr') {
                      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 2v2" />
                        <path d="m4.93 4.93 1.41 1.41" />
                        <path d="M20 12h2" />
                        <path d="m19.07 4.93-1.41 1.41" />
                        <path d="M15.947 12.65a4 4 0 0 0-5.925-4.128" />
                        <path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" />
                      </svg>
                    }
                    @case ('Maghrib') {
                      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 10V2" />
                        <path d="m4.93 10.93 1.41 1.41" />
                        <path d="M2 18h2" />
                        <path d="M20 18h2" />
                        <path d="m19.07 10.93-1.41 1.41" />
                        <path d="M22 22H2" />
                        <path d="m16 6-4 4-4-4" />
                        <path d="M16 18a4 4 0 0 0-8 0" />
                      </svg>
                    }
                    @case ('Isha') {
                      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                      </svg>
                    }
                  }
                </span>

                <span
                  dir="rtl"
                  lang="ar"
                  [class]="
                    row.status === 'next'
                      ? 'text-lg text-[#E2C47F]'
                      : row.status === 'passed'
                      ? 'text-lg text-[#9A9E9B]'
                      : 'text-lg text-[#8C7038]'
                  "
                >
                  {{ row.arabic }}
                </span>
              </div>

              <!-- Middle: Prayer Name & Solar Moment -->
              <div class="space-y-1">
                <h3
                  [class]="
                    row.status === 'next'
                      ? 'font-editorial text-2xl font-medium leading-tight text-[#FBF9F4]'
                      : row.status === 'passed'
                      ? 'font-editorial text-2xl font-medium leading-tight text-[#737B77]'
                      : 'font-editorial text-2xl font-medium leading-tight text-[#141917]'
                  "
                >
                  {{ row.label }}
                </h3>
                <p
                  [class]="
                    row.status === 'next'
                      ? 'text-xs text-[#B5CEC6]'
                      : 'text-xs text-[#767E7A]'
                  "
                >
                  {{ row.moment }}
                </p>
              </div>

              <!-- Bottom: Monumental Time & Crisp Unboxed Status -->
              <div
                [class]="
                  row.status === 'next'
                    ? 'pt-4 border-t border-white/15 flex items-baseline justify-between gap-2'
                    : 'pt-4 border-t border-[#EFECE4] flex items-baseline justify-between gap-2'
                "
              >
                <span
                  [class]="
                    row.status === 'next'
                      ? 'font-mono tabular-nums text-3xl font-medium tracking-tight text-[#E2C47F]'
                      : row.status === 'passed'
                      ? 'font-mono tabular-nums text-3xl font-medium tracking-tight text-[#7F8783]'
                      : 'font-mono tabular-nums text-3xl font-medium tracking-tight text-[#141917]'
                  "
                >
                  {{ row.time }}
                </span>

                <span
                  [class]="
                    row.status === 'next'
                      ? 'text-xs font-medium text-[#FBF9F4]'
                      : row.status === 'passed'
                      ? 'text-xs font-medium text-[#919894]'
                      : 'text-xs font-medium text-[#5C6561]'
                  "
                >
                  @switch (row.status) {
                    @case ('next') {
                      Prochaine
                    }
                    @case ('passed') {
                      Passée
                    }
                    @default {
                      À venir
                    }
                  }
                </span>
              </div>
            </li>
          }
        </ol>
      }
    </section>
  `,
})
export class PrayerCardsGridComponent {
  @Input() rows: PrayerRowItem[] = [];
  @Input() loading = false;
  @Input() error: string | null = null;

  @Output() retry = new EventEmitter<void>();

  readonly skeletonItems = [1, 2, 3, 4, 5];
}

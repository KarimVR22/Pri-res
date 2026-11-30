import { useState } from 'react';
import { Loader2, LocateFixed } from 'lucide-react';
import {
  LocationState,
  NextPrayerSummary,
  PrayerScheduleData,
} from '../types/prayer';
import {
  formatCoordinate,
  formatFrenchHijriDate,
} from '../utils/prayerTime';

const ARCHES_BACKDROP =
  '/src/assets/images/courtyard_light_arches_1796070701356.jpg';

interface HeroBannerProps {
  location: LocationState;
  schedule: PrayerScheduleData | null;
  nextPrayer: NextPrayerSummary | null;
  loading: boolean;
  isLocating: boolean;
  onLocateMe: () => void;
}

export function HeroBanner({
  location,
  schedule,
  nextPrayer,
  loading,
  isLocating,
  onLocateMe,
}: HeroBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const hijriFr = schedule ? formatFrenchHijriDate(schedule.date.hijri) : '';
  const hijriAr = schedule
    ? `${schedule.date.hijri.day} ${schedule.date.hijri.month.ar} ${schedule.date.hijri.year}`
    : '';

  const gregorianDate =
    nextPrayer?.cityGregorianDate ||
    (() => {
      const s = new Intl.DateTimeFormat('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
      return s.charAt(0).toUpperCase() + s.slice(1);
    })();

  const lat = schedule?.meta.latitude ?? location.latitude;
  const lng = schedule?.meta.longitude ?? location.longitude;

  return (
    <header className="relative overflow-hidden bg-[#0B2B26] text-[#FBF9F4]">
      {/* Architectural limestone arches backdrop veiled under a deep emerald scrim */}
      {!imgFailed && (
        <img
          src={ARCHES_BACKDROP}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25 mix-blend-luminosity scale-105"
        />
      )}

      {/* Measured contrast scrim ensuring WCAG AAA readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#071F1B]/95 via-[#0B2B26]/88 to-[#123A33]/92"
      />

      {/* Subtle architectural geometric lattice pattern */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-[0.045] pointer-events-none"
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
              strokeWidth="0.9"
            />
            <circle
              cx="32"
              cy="32"
              r="6"
              fill="none"
              stroke="#E6C98B"
              strokeWidth="0.8"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#maghrebi-lattice)" />
      </svg>

      {/* Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-5 pb-16 sm:pb-20">
        {/* Top Row: Wordmark + Live Clock & Geolocation Action */}
        <div className="flex items-center justify-between gap-6 pb-8 border-b border-[#E6C98B]/20">
          <div className="flex items-center gap-3 shrink-0">
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6 text-[#D8B66E] shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="5"
                y="5"
                width="18"
                height="18"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <rect
                x="5"
                y="5"
                width="18"
                height="18"
                transform="rotate(45 14 14)"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <circle cx="14" cy="14" r="2.2" fill="currentColor" />
            </svg>
            <span className="font-editorial text-xl sm:text-2xl font-medium tracking-tight text-[#FBF9F4] whitespace-nowrap">
              Horaires de Prière
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            {nextPrayer && (
              <div className="hidden sm:flex items-baseline gap-2 text-sm text-[#DCE7E3]">
                <span className="text-xs text-[#A9C2BA]">Heure locale</span>
                <span className="font-mono tabular-nums font-medium text-[#FBF9F4] tracking-wide">
                  {nextPrayer.cityClock}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onLocateMe}
              disabled={isLocating}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-[#0B2B26] bg-[#E2C47F] hover:bg-[#ECD296] active:bg-[#D5B56E] disabled:opacity-65 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C47F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2B26]"
            >
              {isLocating ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <LocateFixed className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isLocating ? 'Localisation…' : 'Ma position'}</span>
            </button>
          </div>
        </div>

        {/* Main Hero Grid: City/Dates Left + Next Prayer Timepiece Right */}
        <div className="pt-8 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: City, Gregorian + Hijri Dates, Geographic Coordinates */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#DFC68E]">
                <span>{gregorianDate}</span>
                {hijriFr && (
                  <>
                    <span aria-hidden="true" className="text-[#DFC68E]/50">
                      ·
                    </span>
                    <span>{hijriFr}</span>
                  </>
                )}
              </div>

              <h1 className="font-editorial text-5xl sm:text-6xl font-medium tracking-tight text-[#FBF9F4] leading-[1.04]">
                {location.displayName}
              </h1>

              {hijriAr && (
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-lg sm:text-xl text-[#D6E3DF]/85 text-left font-normal"
                >
                  {hijriAr}
                </p>
              )}
            </div>

            {/* Coordinates & Timezone Readout */}
            <div className="pt-3 border-t border-white/12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#C7D8D3]">
              {typeof lat === 'number' && typeof lng === 'number' && (
                <>
                  <span>
                    Latitude{' '}
                    <strong className="font-mono tabular-nums font-medium text-[#FBF9F4] ml-1">
                      {formatCoordinate(lat, 'lat')}
                    </strong>
                  </span>
                  <span>
                    Longitude{' '}
                    <strong className="font-mono tabular-nums font-medium text-[#FBF9F4] ml-1">
                      {formatCoordinate(lng, 'lng')}
                    </strong>
                  </span>
                </>
              )}
              {schedule?.meta.timezone && (
                <span>
                  Fuseau{' '}
                  <strong className="font-mono font-medium text-[#FBF9F4] ml-1">
                    {schedule.meta.timezone}
                  </strong>
                </span>
              )}
            </div>
          </div>

          {/* Right: Luminous Framed Next Prayer & Live Countdown Timepiece */}
          <div className="lg:col-span-5">
            <div className="bg-white/[0.06] backdrop-blur-md border border-[#E2C47F]/30 rounded-2xl p-6 sm:p-7 space-y-5">
              {loading && !nextPrayer ? (
                <div className="space-y-4 animate-pulse" aria-busy="true">
                  <div className="h-3.5 w-32 bg-white/15 rounded" />
                  <div className="h-11 w-48 bg-white/15 rounded" />
                  <div className="h-14 w-full bg-white/10 rounded-lg" />
                </div>
              ) : nextPrayer ? (
                <>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-xs font-medium tracking-wide text-[#E2C47F]">
                      Prochaine prière{nextPrayer.isTomorrow ? ' · Demain' : ''}
                    </span>
                    <span className="text-xs text-[#C7D8D3]">
                      Précédente : {nextPrayer.previousLabel}{' '}
                      <span className="font-mono tabular-nums">
                        {nextPrayer.previousTime}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-editorial text-4xl sm:text-[2.75rem] font-medium text-[#FBF9F4] leading-none">
                        {nextPrayer.nextLabel}
                      </span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="text-2xl text-[#E2C47F]"
                      >
                        {nextPrayer.nextArabic}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#E2C47F]">
                      {nextPrayer.nextTime}
                    </span>
                  </div>

                  {/* Countdown Readout */}
                  <div className="pt-4 border-t border-white/12 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-[#C7D8D3]">
                        Temps restant
                      </span>
                      <span className="font-mono tabular-nums text-xs text-[#C7D8D3]">
                        {nextPrayer.progressPercent} % écoulé
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      <div className="bg-[#071D19]/65 border border-white/10 rounded-lg py-2.5 px-2">
                        <div className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#FBF9F4]">
                          {nextPrayer.remainingHours}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#A9C2BA]">
                          heures
                        </div>
                      </div>
                      <div className="bg-[#071D19]/65 border border-white/10 rounded-lg py-2.5 px-2">
                        <div className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#FBF9F4]">
                          {nextPrayer.remainingMinutes}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#A9C2BA]">
                          minutes
                        </div>
                      </div>
                      <div className="bg-[#071D19]/65 border border-white/10 rounded-lg py-2.5 px-2">
                        <div className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#E2C47F]">
                          {nextPrayer.remainingSeconds}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#A9C2BA]">
                          secondes
                        </div>
                      </div>
                    </div>

                    {/* Elapsed Progress Track */}
                    <div
                      className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={nextPrayer.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Progression vers la prochaine prière"
                    >
                      <div
                        className="h-full bg-[#E2C47F] rounded-full transition-transform duration-300 origin-left"
                        style={{
                          transform: `scaleX(${Math.max(
                            0.02,
                            nextPrayer.progressPercent / 100
                          )})`,
                        }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#C7D8D3]">
                  Saisissez une ville pour afficher la prochaine prière.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

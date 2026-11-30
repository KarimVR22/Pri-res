import { CALCULATION_METHODS } from '../constants/methods';
import {
  LocationState,
  NextPrayerSummary,
  PrayerScheduleData,
} from '../types/prayer';
import {
  cleanTime,
  formatCoordinate,
  timeToMinutes,
} from '../utils/prayerTime';

interface SolarTimelineAndCoordsProps {
  location: LocationState;
  schedule: PrayerScheduleData | null;
  nextPrayer: NextPrayerSummary | null;
  selectedMethod: number;
}

export function SolarTimelineAndCoords({
  location,
  schedule,
  nextPrayer,
  selectedMethod,
}: SolarTimelineAndCoordsProps) {
  if (!schedule) return null;

  const { timings, meta } = schedule;
  const fajrMin = timeToMinutes(timings.Fajr);
  const sunriseMin = timeToMinutes(timings.Sunrise);
  const dhuhrMin = timeToMinutes(timings.Dhuhr);
  const asrMin = timeToMinutes(timings.Asr);
  const maghribMin = timeToMinutes(timings.Maghrib);
  const ishaMin = timeToMinutes(timings.Isha);
  const currentMin = nextPrayer?.currentMinutes ?? dhuhrMin;

  // Map daylight window (Fajr -> Isha) onto a graceful quadratic arch (x: 36..564)
  const startMin = Math.max(0, fajrMin - 30);
  const endMin = Math.min(24 * 60, ishaMin + 30);
  const totalSpan = Math.max(60, endMin - startMin);

  const getPointOnArch = (minutes: number) => {
    const t = Math.min(1, Math.max(0, (minutes - startMin) / totalSpan));
    const x = 36 + t * 528;
    // Arch peaks cleanly around Dhuhr
    const y = 136 - Math.sin(t * Math.PI) * 98;
    return { x, y, t };
  };

  const nowPoint = getPointOnArch(currentMin);
  const isDaytime = currentMin >= sunriseMin && currentMin <= maghribMin;

  const markers = [
    { label: 'Fajr', time: cleanTime(timings.Fajr), min: fajrMin },
    { label: 'Lever', time: cleanTime(timings.Sunrise), min: sunriseMin },
    { label: 'Dhuhr', time: cleanTime(timings.Dhuhr), min: dhuhrMin },
    { label: 'Asr', time: cleanTime(timings.Asr), min: asrMin },
    { label: 'Maghrib', time: cleanTime(timings.Maghrib), min: maghribMin },
    { label: 'Isha', time: cleanTime(timings.Isha), min: ishaMin },
  ];

  const activeMethod = CALCULATION_METHODS.find(
    (m) => m.id === selectedMethod
  );

  return (
    <section
      aria-label="Parcours solaire et informations géographiques"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
    >
      {/* Left: Live Solar Progression Arch */}
      <div className="lg:col-span-7 bg-white border border-[#E3DDD0] rounded-2xl p-6 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[#141917]">
              Cycle solaire du jour
            </h2>
            <p className="text-xs text-[#6B7470] mt-0.5">
              Position actuelle de la journée entre l’aube et la nuit
            </p>
          </div>
          <div className="text-xs text-[#5C6561] flex items-center gap-3">
            <span>
              Lever{' '}
              <strong className="font-mono tabular-nums font-medium text-[#141917]">
                {cleanTime(timings.Sunrise)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Coucher{' '}
              <strong className="font-mono tabular-nums font-medium text-[#141917]">
                {cleanTime(timings.Sunset)}
              </strong>
            </span>
          </div>
        </div>

        <div className="w-full overflow-hidden">
          <svg
            viewBox="0 0 600 176"
            className="w-full h-auto"
            role="img"
            aria-label="Courbe solaire des horaires de prière du jour"
          >
            <defs>
              <linearGradient id="solar-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D8B66E" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#D8B66E" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizon line */}
            <line
              x1="24"
              y1="136"
              x2="576"
              y2="136"
              stroke="#E5DFD2"
              strokeWidth="1"
            />

            {/* Soft sunlit area under arch */}
            <path
              d="M 36 136 Q 300 -60 564 136 Z"
              fill="url(#solar-fill)"
            />

            {/* Architectural arch curve */}
            <path
              d="M 36 136 Q 300 -60 564 136"
              fill="none"
              stroke="#C9B996"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Prayer & Solar Markers */}
            {markers.map((m) => {
              const pt = getPointOnArch(m.min);
              const passed = currentMin >= m.min;
              return (
                <g key={m.label}>
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={pt.x}
                    y2="136"
                    stroke="#ECE7DB"
                    strokeWidth="1"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="3.5"
                    fill={passed ? '#0B2B26' : '#FFFFFF'}
                    stroke={passed ? '#0B2B26' : '#A69570'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.x}
                    y="153"
                    textAnchor="middle"
                    className="fill-[#3C4642] text-[10px] font-medium"
                  >
                    {m.label}
                  </text>
                  <text
                    x={pt.x}
                    y="167"
                    textAnchor="middle"
                    className="fill-[#767E7A] text-[9.5px] font-mono"
                  >
                    {m.time}
                  </text>
                </g>
              );
            })}

            {/* Current Time Sun/Moon Indicator on Arch */}
            <g>
              <circle
                cx={nowPoint.x}
                cy={nowPoint.y}
                r="10"
                fill={isDaytime ? '#E2C47F' : '#0B2B26'}
                opacity="0.22"
              />
              <circle
                cx={nowPoint.x}
                cy={nowPoint.y}
                r="5.5"
                fill={isDaytime ? '#C99B3B' : '#0B2B26'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Right: Geographic Coordinates & API Calculation Metadata */}
      <div className="lg:col-span-5 bg-white border border-[#E3DDD0] rounded-2xl p-6 flex flex-col justify-between gap-5">
        <div>
          <h2 className="font-editorial text-2xl font-medium text-[#141917]">
            Localisation et calcul
          </h2>
          <p className="text-xs text-[#6B7470] mt-0.5">
            Coordonnées géographiques et convention appliquée
          </p>
        </div>

        <dl className="divide-y divide-[#EFECE4] text-sm">
          <div className="py-2.5 flex items-baseline justify-between gap-4">
            <dt className="text-[#6B7470]">Ville / Position</dt>
            <dd className="font-medium text-[#141917] text-right">
              {location.displayName}
            </dd>
          </div>
          <div className="py-2.5 flex items-baseline justify-between gap-4">
            <dt className="text-[#6B7470]">Latitude</dt>
            <dd className="font-mono tabular-nums font-medium text-[#141917]">
              {formatCoordinate(meta.latitude, 'lat')}
            </dd>
          </div>
          <div className="py-2.5 flex items-baseline justify-between gap-4">
            <dt className="text-[#6B7470]">Longitude</dt>
            <dd className="font-mono tabular-nums font-medium text-[#141917]">
              {formatCoordinate(meta.longitude, 'lng')}
            </dd>
          </div>
          <div className="py-2.5 flex items-baseline justify-between gap-4">
            <dt className="text-[#6B7470]">Fuseau horaire</dt>
            <dd className="font-mono text-xs font-medium text-[#141917]">
              {meta.timezone}
            </dd>
          </div>
          <div className="pt-2.5 flex items-baseline justify-between gap-4">
            <dt className="text-[#6B7470] shrink-0">Méthode</dt>
            <dd className="font-medium text-[#0B2B26] text-right">
              {activeMethod?.label || meta.method.name}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

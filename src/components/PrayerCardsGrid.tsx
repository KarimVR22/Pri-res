import {
  AlertCircle,
  CloudSun,
  Moon,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { PrayerKey, PrayerRowItem } from '../types/prayer';

interface PrayerCardsGridProps {
  rows: PrayerRowItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

function PrayerPhaseIcon({
  prayerKey,
  active,
}: {
  prayerKey: PrayerKey;
  active: boolean;
}) {
  const cls = `w-5 h-5 ${active ? 'text-[#E2C47F]' : 'text-[#8C7038]'}`;
  switch (prayerKey) {
    case 'Fajr':
      return <Sunrise className={cls} aria-hidden="true" />;
    case 'Dhuhr':
      return <Sun className={cls} aria-hidden="true" />;
    case 'Asr':
      return <CloudSun className={cls} aria-hidden="true" />;
    case 'Maghrib':
      return <Sunset className={cls} aria-hidden="true" />;
    case 'Isha':
      return <Moon className={cls} aria-hidden="true" />;
  }
}

export function PrayerCardsGrid({
  rows,
  loading,
  error,
  onRetry,
}: PrayerCardsGridProps) {
  return (
    <section aria-label="Les cinq prières quotidiennes" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#141917]">
          Les cinq prières du jour
        </h2>
        <span className="text-xs text-[#6B7470]">
          Horaires calculés en temps réel via AlAdhan
        </span>
      </div>

      {error ? (
        <div className="bg-white border border-[#E3DDD0] rounded-2xl px-6 py-14 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#B42318]/10 text-[#B42318]">
            <AlertCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <p className="text-sm font-semibold text-[#141917]">
              Impossible d’afficher les horaires
            </p>
            <p className="text-sm text-[#5E6662]">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#FBF9F4] bg-[#0B2B26] hover:bg-[#134039] rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Réessayer</span>
          </button>
        </div>
      ) : loading && rows.length === 0 ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          aria-busy="true"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border border-[#E3DDD0] rounded-2xl p-6 space-y-6 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-5 bg-[#EAE5D9] rounded" />
                <div className="h-4 w-12 bg-[#F0ECE2] rounded" />
              </div>
              <div className="space-y-2">
                <div className="h-6 w-20 bg-[#EAE5D9] rounded" />
                <div className="h-3.5 w-16 bg-[#F0ECE2] rounded" />
              </div>
              <div className="h-9 w-24 bg-[#EAE5D9] rounded" />
            </div>
          ))}
        </div>
      ) : (
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {rows.map((row) => {
            const isNext = row.status === 'next';
            const isPassed = row.status === 'passed';

            return (
              <li
                key={row.key}
                className={`rounded-2xl p-6 flex flex-col justify-between gap-6 transition-transform duration-200 ${
                  isNext
                    ? 'bg-[#0B2B26] text-[#FBF9F4] border border-[#D8B66E]/60 shadow-[0_14px_32px_rgba(11,43,38,0.22)] lg:-translate-y-1'
                    : 'bg-white text-[#141917] border border-[#E3DDD0]'
                }`}
              >
                {/* Top Row: Solar Phase Icon + Arabic Calligraphy */}
                <div className="flex items-center justify-between gap-2">
                  <PrayerPhaseIcon prayerKey={row.key} active={isNext} />
                  <span
                    dir="rtl"
                    lang="ar"
                    className={`text-lg ${
                      isNext
                        ? 'text-[#E2C47F]'
                        : isPassed
                        ? 'text-[#9A9E9B]'
                        : 'text-[#8C7038]'
                    }`}
                  >
                    {row.arabic}
                  </span>
                </div>

                {/* Middle: Prayer Name & Solar Moment */}
                <div className="space-y-1">
                  <h3
                    className={`font-editorial text-2xl font-medium leading-tight ${
                      isNext
                        ? 'text-[#FBF9F4]'
                        : isPassed
                        ? 'text-[#737B77]'
                        : 'text-[#141917]'
                    }`}
                  >
                    {row.label}
                  </h3>
                  <p
                    className={`text-xs ${
                      isNext ? 'text-[#B5CEC6]' : 'text-[#767E7A]'
                    }`}
                  >
                    {row.moment}
                  </p>
                </div>

                {/* Bottom: Monumental Time & Crisp Unboxed Status */}
                <div
                  className={`pt-4 border-t flex items-baseline justify-between gap-2 ${
                    isNext ? 'border-white/15' : 'border-[#EFECE4]'
                  }`}
                >
                  <span
                    className={`font-mono tabular-nums text-3xl font-medium tracking-tight ${
                      isNext
                        ? 'text-[#E2C47F]'
                        : isPassed
                        ? 'text-[#7F8783]'
                        : 'text-[#141917]'
                    }`}
                  >
                    {row.time}
                  </span>

                  <span
                    className={`text-xs font-medium ${
                      isNext
                        ? 'text-[#FBF9F4]'
                        : isPassed
                        ? 'text-[#919894]'
                        : 'text-[#5C6561]'
                    }`}
                  >
                    {isNext ? 'Prochaine' : isPassed ? 'Passée' : 'À venir'}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

import {
  FIVE_PRAYERS_ORDER,
  HIJRI_MONTHS_FR,
  PRAYER_DETAILS,
} from '../constants/methods';
import {
  AlAdhanHijriDate,
  AlAdhanTimings,
  NextPrayerSummary,
  PrayerKey,
  PrayerRowItem,
} from '../models/prayer.model';

export function cleanTime(raw?: string): string {
  if (!raw) return '--:--';
  return raw.replace(/\s*\(.*\)$/, '').trim();
}

export function timeToMinutes(hhmm: string): number {
  const cleaned = cleanTime(hhmm);
  const [hStr, mStr] = cleaned.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatDateForAlAdhan(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function formatFrenchHijriDate(hijri?: AlAdhanHijriDate): string {
  if (!hijri) return '';
  const monthFr = HIJRI_MONTHS_FR[hijri.month.number] || hijri.month.en;
  return `${Number(hijri.day)} ${monthFr} ${hijri.year} H`;
}

export function formatCoordinate(value: number, axis: 'lat' | 'lng'): string {
  const dir =
    axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'O';
  return `${Math.abs(value).toFixed(4)}° ${dir}`;
}

function getCityTimeParts(now: Date, timeZone?: string): {
  hours: number;
  minutes: number;
  seconds: number;
  clock: string;
  gregorianDate: string;
} {
  const zone = timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  try {
    const parts = new Intl.DateTimeFormat('fr-FR', {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const hours =
      Number(parts.find((p) => p.type === 'hour')?.value ?? now.getHours()) % 24;
    const minutes = Number(
      parts.find((p) => p.type === 'minute')?.value ?? now.getMinutes()
    );
    const seconds = Number(
      parts.find((p) => p.type === 'second')?.value ?? now.getSeconds()
    );

    const clock = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
      2,
      '0'
    )}:${String(seconds).padStart(2, '0')}`;

    const rawDate = new Intl.DateTimeFormat('fr-FR', {
      timeZone: zone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);

    return {
      hours,
      minutes,
      seconds,
      clock,
      gregorianDate: rawDate.charAt(0).toUpperCase() + rawDate.slice(1),
    };
  } catch {
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const rawDate = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);

    return {
      hours,
      minutes,
      seconds,
      clock: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
        2,
        '0'
      )}:${String(seconds).padStart(2, '0')}`,
      gregorianDate: rawDate.charAt(0).toUpperCase() + rawDate.slice(1),
    };
  }
}

export function computeNextPrayer(
  timings: AlAdhanTimings,
  timezone: string | undefined,
  now: Date
): { summary: NextPrayerSummary; rows: PrayerRowItem[] } {
  const { hours, minutes, seconds, clock, gregorianDate } = getCityTimeParts(
    now,
    timezone
  );
  const currentTotalSeconds = hours * 3600 + minutes * 60 + seconds;
  const currentMinutes = hours * 60 + minutes + seconds / 60;

  const entries = FIVE_PRAYERS_ORDER.map((key) => {
    const time = cleanTime(timings[key]);
    return {
      key,
      time,
      totalSeconds: timeToMinutes(time) * 60,
      ...PRAYER_DETAILS[key],
    };
  });

  let nextIdx = entries.findIndex((p) => p.totalSeconds > currentTotalSeconds);
  let isTomorrow = false;

  if (nextIdx === -1) {
    nextIdx = 0;
    isTomorrow = true;
  }

  const nextEntry = entries[nextIdx];
  const prevIdx = nextIdx === 0 ? entries.length - 1 : nextIdx - 1;
  const prevEntry = entries[prevIdx];

  const remainingTotalSeconds = isTomorrow
    ? 24 * 3600 - currentTotalSeconds + nextEntry.totalSeconds
    : nextEntry.totalSeconds - currentTotalSeconds;

  const safeRemaining = Math.max(0, remainingTotalSeconds);
  const remH = String(Math.floor(safeRemaining / 3600)).padStart(2, '0');
  const remM = String(Math.floor((safeRemaining % 3600) / 60)).padStart(2, '0');
  const remS = String(safeRemaining % 60).padStart(2, '0');

  let spanSeconds: number;
  let elapsedSeconds: number;
  if (nextIdx === 0) {
    spanSeconds = 24 * 3600 - prevEntry.totalSeconds + nextEntry.totalSeconds;
    elapsedSeconds = isTomorrow
      ? currentTotalSeconds - prevEntry.totalSeconds
      : 24 * 3600 - prevEntry.totalSeconds + currentTotalSeconds;
  } else {
    spanSeconds = Math.max(60, nextEntry.totalSeconds - prevEntry.totalSeconds);
    elapsedSeconds = currentTotalSeconds - prevEntry.totalSeconds;
  }

  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((elapsedSeconds / Math.max(1, spanSeconds)) * 100))
  );

  const rows: PrayerRowItem[] = entries.map((entry, idx) => ({
    key: entry.key as PrayerKey,
    label: entry.label,
    arabic: entry.arabic,
    moment: entry.moment,
    time: entry.time,
    status: isTomorrow
      ? 'passed'
      : idx < nextIdx
      ? 'passed'
      : idx === nextIdx
      ? 'next'
      : 'upcoming',
  }));

  return {
    summary: {
      nextKey: nextEntry.key,
      nextLabel: nextEntry.label,
      nextArabic: nextEntry.arabic,
      nextTime: nextEntry.time,
      isTomorrow,
      previousLabel: prevEntry.label,
      previousTime: prevEntry.time,
      remainingHours: remH,
      remainingMinutes: remM,
      remainingSeconds: remS,
      formattedShort: `${remH}h ${remM}min`,
      progressPercent,
      currentMinutes,
      cityClock: clock,
      cityGregorianDate: gregorianDate,
    },
    rows,
  };
}

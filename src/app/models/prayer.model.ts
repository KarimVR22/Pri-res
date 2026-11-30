export type PrayerKey = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface AlAdhanTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Sunset: string;
  Maghrib: string;
  Isha: string;
}

export interface AlAdhanHijriDate {
  date: string;
  day: string;
  month: {
    number: number;
    en: string;
    ar: string;
  };
  year: string;
}

export interface AlAdhanGregorianDate {
  date: string;
  day: string;
  month: {
    number: number;
    en: string;
  };
  year: string;
}

export interface AlAdhanMeta {
  latitude: number;
  longitude: number;
  timezone: string;
  method: {
    id: number;
    name: string;
  };
}

export interface PrayerScheduleData {
  timings: AlAdhanTimings;
  date: {
    readable: string;
    timestamp: string;
    hijri: AlAdhanHijriDate;
    gregorian: AlAdhanGregorianDate;
  };
  meta: AlAdhanMeta;
}

export interface AlAdhanApiResponse {
  code: number;
  status: string;
  data: PrayerScheduleData;
}

export interface LocationState {
  mode: 'city' | 'coords';
  query: string;
  displayName: string;
  latitude?: number;
  longitude?: number;
}

export interface CalculationMethodOption {
  id: number;
  label: string;
}

export interface PrayerRowItem {
  key: PrayerKey;
  label: string;
  arabic: string;
  moment: string;
  time: string;
  status: 'passed' | 'next' | 'upcoming';
}

export interface NextPrayerSummary {
  nextKey: PrayerKey;
  nextLabel: string;
  nextArabic: string;
  nextTime: string;
  isTomorrow: boolean;
  previousLabel: string;
  previousTime: string;
  remainingHours: string;
  remainingMinutes: string;
  remainingSeconds: string;
  formattedShort: string;
  progressPercent: number;
  currentMinutes: number;
  cityClock: string;
  cityGregorianDate: string;
}

export interface SolarMarkerPoint {
  label: string;
  time: string;
  x: number;
  y: number;
  passed: boolean;
}

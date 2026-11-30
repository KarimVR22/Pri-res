import { CalculationMethodOption, PrayerKey } from '../models/prayer.model';

export const FIVE_PRAYERS_ORDER: PrayerKey[] = [
  'Fajr',
  'Dhuhr',
  'Asr',
  'Maghrib',
  'Isha',
];

export const PRAYER_DETAILS: Record<
  PrayerKey,
  { label: string; arabic: string; moment: string }
> = {
  Fajr: { label: 'Fajr', arabic: 'الفجر', moment: 'Aube' },
  Dhuhr: { label: 'Dhuhr', arabic: 'الظهر', moment: 'Zénith' },
  Asr: { label: 'Asr', arabic: 'العصر', moment: 'Après-midi' },
  Maghrib: { label: 'Maghrib', arabic: 'المغرب', moment: 'Coucher' },
  Isha: { label: 'Isha', arabic: 'العشاء', moment: 'Nuit' },
};

export const CALCULATION_METHODS: CalculationMethodOption[] = [
  { id: 3, label: 'Muslim World League' },
  { id: 5, label: 'Egyptian General Authority' },
  { id: 1, label: 'University of Islamic Sciences, Karachi' },
  { id: 4, label: 'Umm Al-Qura University' },
  { id: 18, label: 'Tunisia — Ministère des Affaires religieuses' },
  { id: 21, label: 'Morocco — Ministère des Habous' },
  { id: 19, label: 'Algeria — Ministère des Affaires religieuses' },
  { id: 12, label: 'Union Organization Islamic de France (UOIF)' },
  { id: 2, label: 'Islamic Society of North America (ISNA)' },
];

export const QUICK_CITIES = [
  { label: 'Tunis', query: 'Tunis, Tunisie' },
  { label: 'Paris', query: 'Paris, France' },
  { label: 'Casablanca', query: 'Casablanca, Maroc' },
  { label: 'Alger', query: 'Alger, Algérie' },
  { label: 'Le Caire', query: 'Cairo, Egypt' },
  { label: 'La Mecque', query: 'Makkah, Saudi Arabia' },
];

export const HIJRI_MONTHS_FR: Record<number, string> = {
  1: 'Mouharram',
  2: 'Safar',
  3: 'Rabi al-Awal',
  4: 'Rabi al-Thani',
  5: 'Joumada al-Oula',
  6: 'Joumada al-Thania',
  7: 'Rajab',
  8: 'Chaabane',
  9: 'Ramadan',
  10: 'Chawwal',
  11: 'Dhou al-Qida',
  12: 'Dhou al-Hijja',
};

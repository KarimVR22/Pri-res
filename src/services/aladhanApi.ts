import { LocationState, PrayerScheduleData } from '../types/prayer';
import { formatDateForAlAdhan } from '../utils/prayerTime';

const ALADHAN_BASE = 'https://api.aladhan.com/v1';

interface AlAdhanResponse {
  code: number;
  status: string;
  data: PrayerScheduleData;
}

export async function fetchDailyPrayerTimes(
  location: LocationState,
  method: number,
  signal?: AbortSignal
): Promise<PrayerScheduleData> {
  const dateStr = formatDateForAlAdhan(new Date());
  let url: string;

  if (
    location.mode === 'coords' &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number'
  ) {
    const params = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      method: String(method),
    });
    url = `${ALADHAN_BASE}/timings/${dateStr}?${params.toString()}`;
  } else {
    const params = new URLSearchParams({
      address: location.query.trim() || 'Tunis',
      method: String(method),
    });
    url = `${ALADHAN_BASE}/timingsByAddress/${dateStr}?${params.toString()}`;
  }

  const response = await fetch(url, { signal });
  if (!response.ok) {
    if (response.status === 400 || response.status === 404) {
      throw new Error(
        `Ville introuvable (« ${location.query} »). Essayez de préciser le pays, par exemple « Tunis, Tunisie ».`
      );
    }
    throw new Error('Impossible de récupérer les horaires depuis AlAdhan.');
  }

  const payload: AlAdhanResponse = await response.json();
  if (payload.code !== 200 || !payload.data?.timings) {
    throw new Error(
      `Aucun horaire trouvé pour « ${location.query} ». Vérifiez le nom de la ville.`
    );
  }

  return payload.data;
}

export async function reverseGeocodeCity(
  latitude: number,
  longitude: number
): Promise<string> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      latitude
    )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=fr`;
    const res = await fetch(url);
    if (!res.ok) return 'Position actuelle';
    const data = await res.json();
    const city = data.city || data.locality || data.principalSubdivision;
    return city || 'Position actuelle';
  } catch {
    return 'Position actuelle';
  }
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { HeroBanner } from './components/HeroBanner';
import { LocationControls } from './components/LocationControls';
import { PrayerCardsGrid } from './components/PrayerCardsGrid';
import { SolarTimelineAndCoords } from './components/SolarTimelineAndCoords';
import {
  fetchDailyPrayerTimes,
  reverseGeocodeCity,
} from './services/aladhanApi';
import { LocationState, PrayerScheduleData } from './types/prayer';
import { computeNextPrayer } from './utils/prayerTime';

const DEFAULT_LOCATION: LocationState = {
  mode: 'city',
  query: 'Tunis, Tunisie',
  displayName: 'Tunis',
};

export default function App() {
  const [location, setLocation] = useState<LocationState>(DEFAULT_LOCATION);
  const [selectedMethod, setSelectedMethod] = useState<number>(3);
  const [schedule, setSchedule] = useState<PrayerScheduleData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  // Tick every second for accurate live countdown and city clock
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Fetch prayer timings from AlAdhan REST API
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchDailyPrayerTimes(location, selectedMethod, controller.signal)
      .then((data) => {
        setSchedule(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          err instanceof Error
            ? err.message
            : 'Erreur lors du chargement des horaires.'
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [location, selectedMethod, reloadTick]);

  const handleSearchCity = useCallback(
    (rawCity: string, displayLabel?: string) => {
      setGeoMessage(null);
      const cleaned = rawCity.trim();
      if (!cleaned) return;
      const displayName =
        displayLabel ||
        cleaned
          .split(',')[0]
          .trim()
          .replace(/^\w/, (c) => c.toUpperCase());

      setLocation({
        mode: 'city',
        query: cleaned,
        displayName,
      });
    },
    []
  );

  const handleLocateMe = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGeoMessage(
        'La géolocalisation n’est pas disponible sur ce navigateur.'
      );
      return;
    }

    setIsLocating(true);
    setGeoMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const cityLabel = await reverseGeocodeCity(latitude, longitude);
        setLocation({
          mode: 'coords',
          query: cityLabel,
          displayName: cityLabel,
          latitude,
          longitude,
        });
        setIsLocating(false);
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setGeoMessage(
            'Accès à la position refusé. Recherchez votre ville directement ci-dessous.'
          );
        } else {
          setGeoMessage(
            'Impossible de détecter votre position actuelle. Veuillez saisir une ville.'
          );
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  const { summary: nextPrayer, rows } = useMemo(() => {
    if (!schedule?.timings) return { summary: null, rows: [] };
    return computeNextPrayer(schedule.timings, schedule.meta.timezone, now);
  }, [schedule, now]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-[#141917]">
      <HeroBanner
        location={location}
        schedule={schedule}
        nextPrayer={nextPrayer}
        loading={loading}
        isLocating={isLocating}
        onLocateMe={handleLocateMe}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pb-14 space-y-8 sm:space-y-10">
        <LocationControls
          currentCity={location.displayName}
          selectedMethod={selectedMethod}
          onSearchCity={handleSearchCity}
          onChangeMethod={setSelectedMethod}
        />

        {geoMessage && (
          <div
            role="status"
            className="bg-white border border-[#DFD8C8] rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 text-sm text-[#141917]"
          >
            <span>{geoMessage}</span>
            <button
              type="button"
              onClick={() => setGeoMessage(null)}
              aria-label="Fermer le message"
              className="p-1 text-[#6B7470] hover:text-[#141917] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <PrayerCardsGrid
          rows={rows}
          loading={loading}
          error={error}
          onRetry={() => setReloadTick((t) => t + 1)}
        />

        <SolarTimelineAndCoords
          location={location}
          schedule={schedule}
          nextPrayer={nextPrayer}
          selectedMethod={selectedMethod}
        />
      </main>

      <footer className="border-t border-[#E3DDD0] bg-[#EFECE3]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5E6662]">
          <span>Application « Prières » — Horaires des cinq prières quotidiennes</span>
          <span>Données fournies par AlAdhan Prayer Times API</span>
        </div>
      </footer>
    </div>
  );
}

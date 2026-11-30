import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import {
  AlAdhanApiResponse,
  LocationState,
  PrayerScheduleData,
} from '../models/prayer.model';
import { formatDateForAlAdhan } from '../utils/prayer-time.util';

interface ReverseGeocodeResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AladhanService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api.aladhan.com/v1';

  getDailyTimings(
    location: LocationState,
    method: number
  ): Observable<PrayerScheduleData> {
    const dateStr = formatDateForAlAdhan(new Date());

    if (
      location.mode === 'coords' &&
      typeof location.latitude === 'number' &&
      typeof location.longitude === 'number'
    ) {
      const params = new HttpParams()
        .set('latitude', String(location.latitude))
        .set('longitude', String(location.longitude))
        .set('method', String(method));

      return this.http
        .get<AlAdhanApiResponse>(`${this.baseUrl}/timings/${dateStr}`, {
          params,
        })
        .pipe(
          map((res) => this.extractSchedule(res, location.query)),
          catchError((err) => this.handleError(err, location.query))
        );
    }

    const params = new HttpParams()
      .set('address', location.query.trim() || 'Tunis, Tunisie')
      .set('method', String(method));

    return this.http
      .get<AlAdhanApiResponse>(`${this.baseUrl}/timingsByAddress/${dateStr}`, {
        params,
      })
      .pipe(
        map((res) => this.extractSchedule(res, location.query)),
        catchError((err) => this.handleError(err, location.query))
      );
  }

  reverseGeocodeCity(latitude: number, longitude: number): Observable<string> {
    const params = new HttpParams()
      .set('latitude', String(latitude))
      .set('longitude', String(longitude))
      .set('localityLanguage', 'fr');

    return this.http
      .get<ReverseGeocodeResponse>(
        'https://api.bigdatacloud.net/data/reverse-geocode-client',
        { params }
      )
      .pipe(
        map(
          (data) =>
            data.city ||
            data.locality ||
            data.principalSubdivision ||
            'Position actuelle'
        ),
        catchError(() => of('Position actuelle'))
      );
  }

  private extractSchedule(
    response: AlAdhanApiResponse,
    query: string
  ): PrayerScheduleData {
    if (response.code !== 200 || !response.data?.timings) {
      throw new Error(
        `Aucun horaire trouvé pour « ${query} ». Vérifiez le nom de la ville.`
      );
    }
    return response.data;
  }

  private handleError(err: unknown, query: string): Observable<never> {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 400 || err.status === 404) {
        return throwError(
          () =>
            new Error(
              `Ville introuvable (« ${query} »). Essayez de préciser le pays, par exemple « Tunis, Tunisie ».`
            )
        );
      }
      return throwError(
        () => new Error('Impossible de récupérer les horaires depuis AlAdhan.')
      );
    }
    return throwError(() =>
      err instanceof Error
        ? err
        : new Error('Erreur lors du chargement des horaires.')
    );
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BookingRecord } from '../models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/booking-service/api/bookings`;

  mine(): Observable<BookingRecord[]> {
    return this.http.get<unknown>(this.url).pipe(map(payload => {
      if (Array.isArray(payload)) return payload as BookingRecord[];
      if (payload && typeof payload === 'object') {
        const response = payload as Record<string, unknown>;
        if (Array.isArray(response['content'])) return response['content'] as BookingRecord[];
        if (Array.isArray(response['bookings'])) return response['bookings'] as BookingRecord[];
        if (Array.isArray(response['data'])) return response['data'] as BookingRecord[];
      }
      throw new Error('Unrecognized bookings response.');
    }));
  }

  get(id: number | string): Observable<BookingRecord> {
    return this.http.get<BookingRecord>(`${this.url}/${id}`);
  }

  cancel(id: number | string): Observable<BookingRecord> {
    return this.http.post<BookingRecord>(`${this.url}/${id}/cancel`, {});
  }
}

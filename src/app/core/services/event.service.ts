import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TicketEvent } from '../models/event.model';

export interface EventBookingRequest { eventId: number | string; quantity: number; }
export interface EventBooking { id?: number | string; bookingId?: number | string; eventId?: number | string; quantity?: number; status?: string; paymentUrl?: string; }

/** Adapte une réponse liste ou une enveloppe Page Spring au modèle du catalogue. */
@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly http = inject(HttpClient);
  getEvents(): Observable<TicketEvent[]> {
    return this.http.get<unknown>(`${environment.apiUrl}/event-service/api/events`).pipe(map(payload => {
      if (Array.isArray(payload)) return payload as TicketEvent[];
      if (payload && typeof payload === 'object' && 'content' in payload && Array.isArray(payload.content)) return payload.content as TicketEvent[];
      throw new Error('La réponse de /api/events n’est pas une liste d’événements.');
    }));
  }

  getEvent(id: string): Observable<TicketEvent | undefined> {
    return this.http.get<TicketEvent>(`${environment.apiUrl}/event-service/api/events/${id}`);
  }

  bookEvent(request: EventBookingRequest): Observable<EventBooking> {
    return this.http.post<EventBooking>(`${environment.apiUrl}/booking-service/api/bookings`, request);
  }
}

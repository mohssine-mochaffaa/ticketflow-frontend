import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TicketEvent } from '../models/event.model';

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
}

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminEvent, AdminEventPage, AdminEventRequest } from '../models/admin-event.model';

@Injectable({ providedIn: 'root' })
export class AdminEventService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/event-service/api/admin/events`;

  list(page = 0): Observable<AdminEventPage> {
    const params = new HttpParams().set('page', page).set('size', 20).set('sort', 'date,asc');
    return this.http.get<AdminEventPage>(this.url, { params });
  }

  create(request: AdminEventRequest): Observable<AdminEvent> {
    return this.http.post<AdminEvent>(this.url, request);
  }

  update(id: number, request: AdminEventRequest): Observable<AdminEvent> {
    return this.http.put<AdminEvent>(`${this.url}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  publish(id: number): Observable<AdminEvent> {
    return this.http.post<AdminEvent>(`${this.url}/${id}/publish`, {});
  }
}

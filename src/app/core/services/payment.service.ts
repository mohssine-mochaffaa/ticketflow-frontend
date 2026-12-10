import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CreatePaymentRequest { bookingId: number; amount: number; cardToken: string | null; }
export interface PaymentSession { id?: number | string; paymentUrl?: string; checkoutUrl?: string; status?: string; paymentStatus?: string; success?: boolean; message?: string; }

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/payment-service/api/payments`;

  createSession(request: CreatePaymentRequest): Observable<PaymentSession> {
    return this.http.post<PaymentSession>(this.url, request);
  }
}

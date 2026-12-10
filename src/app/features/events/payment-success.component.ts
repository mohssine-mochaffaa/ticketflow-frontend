import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventBooking } from '../../core/services/event.service';
import { TicketEvent } from '../../core/models/event.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="success-card" role="status" aria-live="polite">
      <span class="success-icon" aria-hidden="true">✓</span>
      <div class="eyebrow">PAIEMENT CONFIRMÉ</div>
      <h1>Votre réservation est réussie !</h1>
      <p>Le paiement a été accepté. Votre place est réservée.</p>
      @if (event?.title) { <div class="event-summary"><strong>{{ event?.title }}</strong>@if (event?.date) { <span>{{ event?.date | date:'EEEE d MMMM yyyy · HH:mm':'':'fr' }}</span> }@if (quantity > 0) { <span>{{ quantity }} place{{ quantity > 1 ? 's' : '' }}</span> }</div> }
      @if (bookingId) { <span class="booking-ref">Réservation #{{ bookingId }}</span> }
      <a class="button primary" routerLink="/reservations">Voir mes réservations</a>
      <a class="catalog-link" routerLink="/events">Retour aux événements</a>
    </section>
  `,
  styles: [`
    :host{display:block}.success-card{min-height:410px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#fff;border:1px solid #dcefe3;border-radius:17px;padding:42px 30px;box-shadow:0 12px 36px #35806010}.success-icon{width:66px;height:66px;display:grid;place-items:center;border-radius:50%;background:#e8f8ee;color:#258253;border:1px solid #d1efdd;font-size:32px;font-weight:800;margin-bottom:21px}.success-card .eyebrow{color:#358060}.success-card h1{font:800 29px/1.2 Manrope,sans-serif;letter-spacing:-.8px;color:#263b30;margin:0 0 10px}.success-card>p{font-size:13px;line-height:1.7;color:#6f8176;margin:0}.event-summary{display:flex;flex-direction:column;gap:6px;background:#f5fbf7;border:1px solid #e4f2e9;border-radius:10px;padding:14px 20px;margin-top:22px;color:#5d7465;font-size:11px}.event-summary strong{font-size:13px;color:#334a3b}.booking-ref{font-size:10px;color:#819187;margin-top:13px}.success-card .button{margin-top:24px;min-width:220px;justify-content:center}.catalog-link{font-size:11px;color:#737d76;margin-top:14px}.catalog-link:hover{text-decoration:underline}
    @media(max-width:560px){.success-card{padding:34px 20px;min-height:360px}.success-card h1{font-size:25px}}
  `]
})
export class PaymentSuccessComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly state = window.history.state as { booking?: EventBooking; event?: TicketEvent; quantity?: number };
  readonly bookingId = this.state.booking?.bookingId ?? this.state.booking?.id ?? this.route.snapshot.paramMap.get('bookingId') ?? '';
  readonly event = this.state.event ?? null;
  readonly quantity = this.state.quantity ?? this.state.booking?.quantity ?? 0;
}

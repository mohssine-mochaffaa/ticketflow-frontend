import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingRecord } from '../../core/models/booking.model';
import { BookingService } from '../../core/services/booking.service';
import { EventService } from '../../core/services/event.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-heading"><div><div class="eyebrow">VOTRE ESPACE</div><h1>Mes réservations</h1><p class="muted">Retrouvez vos places et le suivi de vos réservations.</p></div><a class="button secondary" routerLink="/events">Découvrir les événements <span>→</span></a></section>
    @if (cancelSuccess()) { <p class="notice success" role="status">{{ cancelSuccess() }}</p> }
    @if (error()) { <div class="notice error" role="alert">{{ error() }} <button type="button" class="retry" (click)="load()">Réessayer</button></div> }
    @if (loading()) { <section class="state-card" role="status"><span class="spinner"></span><p>Chargement de vos réservations…</p></section> }
    @else if (!error() && !bookings().length) { <section class="state-card empty"><span class="empty-icon">⌑</span><h2>Pas encore de réservation</h2><p>Quand vous réservez une place, elle apparaîtra ici avec son statut et les détails de l’événement.</p><a class="button primary" routerLink="/events">Parcourir les événements <span>→</span></a></section> }
    @else if (bookings().length) {
      <section class="panel reservations-panel" aria-label="Vos réservations" [attr.aria-busy]="loading()">
        <div class="panel-title"><div><h2>Historique</h2><p class="muted">{{ bookings().length }} réservation{{ bookings().length === 1 ? '' : 's' }}</p></div><button class="button secondary small" type="button" (click)="load()" [disabled]="loading()">Actualiser</button></div>
        <div class="booking-list">
          @for (booking of bookings(); track booking.bookingId || booking.id || $index) {
            <article class="booking-item">
              <div class="booking-mark">{{ initials(booking) }}</div>
              <div class="booking-main"><div class="booking-heading"><h3>{{ title(booking) }}</h3><span class="booking-status" [class.pending]="isPending(booking)" [class.cancelled]="isCancelled(booking)">{{ status(booking) }}</span></div>
                <div class="booking-meta"><span>@if (booking.event?.date || booking.event?.startsAt || booking.date) { {{ (booking.event?.date || booking.event?.startsAt || booking.date) | date:'EEE d MMM yyyy · HH:mm':'':'fr' }} } @else { Date à confirmer }</span><span>{{ seatCount(booking) }} place{{ seatCount(booking) === 1 ? '' : 's' }}</span>@if (booking.event?.venue || booking.event?.city) { <span>{{ location(booking) }}</span> }</div>
                @if (booking.bookingId || booking.id) { <span class="booking-reference">Réservation #{{ booking.bookingId || booking.id }}</span> }
              </div>
              <div class="booking-side">@if (amount(booking) != null) { <strong class="booking-price">{{ amount(booking) | currency:'MAD':'د.م. ':'1.2-2':'fr-MA' }}</strong> }@if (isPending(booking) && (booking.bookingId || booking.id)) { <a class="button primary small pay-link" [routerLink]="['/payment', booking.bookingId || booking.id]">Compléter le paiement</a> }@if (canCancel(booking) && (booking.bookingId || booking.id)) { <button class="button danger-outline small cancel-link" type="button" (click)="cancel(booking)" [disabled]="cancelingId() !== null">{{ cancelingId() === (booking.bookingId || booking.id) ? 'Annulation...' : 'Annuler' }}</button> }@if (booking.eventId || booking.event?.id) { <a class="details-link" [routerLink]="['/events', booking.eventId || booking.event?.id]">Voir l’événement <span>↗</span></a> }</div>
            </article>
          }
        </div>
      </section>
    }
  `,
  styles: [`
    :host{display:block}.page-heading{gap:20px}.page-heading .button{flex-shrink:0}.page-heading h1{margin-bottom:8px}.reservations-panel{padding-bottom:8px}.reservations-panel .panel-title{padding-bottom:20px}.reservations-panel .panel-title .muted{margin-top:5px;font-size:11px}.booking-list{display:flex;flex-direction:column}.booking-item{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:15px;align-items:center;padding:20px 2px;border-bottom:1px solid #f0f0f5}.booking-item:last-child{border-bottom:0}.booking-mark{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;color:#6d59d1;background:linear-gradient(145deg,#f0edff,#e3defb);font:800 13px Manrope,sans-serif}.booking-main{min-width:0}.booking-heading{display:flex;align-items:center;gap:11px;flex-wrap:wrap}.booking-heading h3{font:700 14px Manrope,sans-serif;color:#292a3c;margin:0}.booking-status{border-radius:15px;padding:5px 9px;background:#effaf4;color:#358060;font-size:9px;font-weight:700;white-space:nowrap}.booking-status.pending{background:#fff6e6;color:#97661d}.booking-status.cancelled{background:#fff0f1;color:#a34555}.booking-meta{display:flex;align-items:center;gap:7px 15px;flex-wrap:wrap;margin-top:8px;color:#85889a;font-size:10px}.booking-reference{display:inline-block;margin-top:9px;color:#a0a1ad;font-size:9px}.booking-side{display:flex;align-items:flex-end;flex-direction:column;gap:8px}.booking-price{font-size:13px;color:#303246;white-space:nowrap}.details-link{font-size:10px;font-weight:600;color:#6d59d1;white-space:nowrap}.details-link:hover{text-decoration:underline}.state-card{min-height:260px;background:#fff;border:1px solid #eeeff4;border-radius:14px;padding:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:13px;text-align:center}.state-card p{max-width:420px;color:#85889a;font-size:12px;line-height:1.7;margin:0}.state-card h2{font:700 17px Manrope,sans-serif;margin:0}.state-card .button{margin-top:5px}.empty-icon{width:44px;height:44px;display:grid;place-items:center;border-radius:13px;background:#f0edff;color:#7561de;font-size:21px}.spinner{width:27px;height:27px;border:3px solid #ebe8fa;border-top-color:#705bd7;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.retry{border:0;padding:0;background:none;color:#6d59d1;font:inherit;font-weight:700;cursor:pointer;margin-left:8px}
    @media(max-width:640px){.page-heading .button{width:100%}.booking-item{grid-template-columns:40px minmax(0,1fr);gap:12px;padding:17px 0}.booking-mark{width:39px;height:39px}.booking-side{grid-column:2;align-items:flex-start;flex-direction:row;justify-content:space-between}.booking-heading{gap:7px}.booking-heading h3{font-size:13px}.booking-meta{gap:6px 10px}}
  `]
})
export class ReservationsComponent {
  private readonly api = inject(BookingService);
  private readonly eventsApi = inject(EventService);
  readonly bookings = signal<BookingRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly cancelSuccess = signal('');
  readonly cancelingId = signal<number | string | null>(null);

  constructor() { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.mine().subscribe({
      next: bookings => {
        this.bookings.set(bookings);
        this.loading.set(false);
        for (const booking of bookings) this.enrichEvent(booking);
      },
      error: (error: unknown) => {
        const response = error instanceof HttpErrorResponse ? error : null;
        this.error.set(response?.status === 0 ? 'Le service de réservation est inaccessible. Réessayez plus tard.' : response?.status === 401 ? 'Votre session a expiré. Reconnectez-vous.' : response?.status === 403 ? 'Vous ne pouvez consulter que vos propres réservations.' : 'Impossible de charger vos réservations.');
        this.loading.set(false);
      }
    });
  }

  cancel(booking: BookingRecord): void {
    const id = booking.bookingId ?? booking.id;
    if (id == null || this.cancelingId() !== null || !window.confirm(`Annuler la reservation pour ${this.title(booking)} ?`)) return;
    this.cancelingId.set(id);
    this.error.set('');
    this.cancelSuccess.set('');
    this.api.cancel(id).subscribe({
      next: () => {
        this.cancelSuccess.set('La reservation a ete annulee.');
        this.cancelingId.set(null);
        this.load();
      },
      error: (error: unknown) => {
        const response = error instanceof HttpErrorResponse ? error : null;
        this.error.set(response?.status === 0 ? 'Le service de reservation est inaccessible.' : response?.error?.detail ?? 'Impossible d’annuler cette reservation.');
        this.cancelingId.set(null);
      }
    });
  }

  private enrichEvent(booking: BookingRecord): void {
    const eventId = booking.eventId ?? booking.event?.id;
    if (eventId == null || booking.event) return;
    this.eventsApi.getEvent(String(eventId)).subscribe({
      next: event => {
        if (!event) return;
        this.bookings.update(items => items.map(item => item === booking ? { ...item, event } : item));
      },
      error: () => undefined
    });
  }

  title(booking: BookingRecord): string { return booking.event?.title || booking.eventTitle || booking.title || (booking.eventId ? `Événement #${booking.eventId}` : 'Réservation'); }
  seatCount(booking: BookingRecord): number { return booking.quantity ?? booking.numberOfSeats ?? booking.seats ?? 1; }
  amount(booking: BookingRecord): number | null { return booking.totalPrice ?? booking.amount ?? booking.price ?? null; }
  location(booking: BookingRecord): string { return [booking.event?.venue, booking.event?.city].filter(Boolean).join(' · '); }
  initials(booking: BookingRecord): string { return this.title(booking).split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase() ?? '').join(''); }
  status(booking: BookingRecord): string {
    const value = (booking.status ?? 'CONFIRMED').toUpperCase();
    return ({ CONFIRMED: 'Confirmée', PENDING: 'En attente', CREATED: 'À payer', PAID: 'Payée', CANCELLED: 'Annulée', CANCELED: 'Annulée', REJECTED: 'Refusée' } as Record<string, string>)[value] ?? value;
  }
  isPending(booking: BookingRecord): boolean { return ['PENDING', 'CREATED', 'AWAITING_PAYMENT'].includes((booking.status ?? '').toUpperCase()); }
  isCancelled(booking: BookingRecord): boolean { return ['CANCELLED', 'CANCELED', 'REJECTED'].includes((booking.status ?? '').toUpperCase()); }
  canCancel(booking: BookingRecord): boolean { return !this.isCancelled(booking) && !['COMPLETED', 'EXPIRED'].includes((booking.status ?? '').toUpperCase()); }
}

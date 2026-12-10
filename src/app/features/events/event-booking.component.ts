import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventBooking, EventService } from '../../core/services/event.service';
import { TicketEvent } from '../../core/models/event.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a class="back-link" [routerLink]="['/events', eventId]">← Retour aux détails</a>
    @if (loading()) { <section class="booking-state"><span class="spinner"></span><p>Chargement…</p></section> }
    @else if (!event()) { <section class="booking-state"><h1>Événement introuvable</h1><a class="button secondary" routerLink="/events">Retour au programme</a></section> }
    @else if (booking(); as receipt) {
      <section class="booking-state success-state"><span class="success-mark">✓</span><div class="eyebrow">RÉSERVATION ENREGISTRÉE</div><h1>Votre demande est confirmée</h1><p>{{ event()!.title }} · {{ quantity() }} place{{ quantity() > 1 ? 's' : '' }}</p>@if (receipt.id) { <div class="reference">Référence <strong>{{ receipt.id }}</strong></div> }<a class="button primary" routerLink="/events">Retour aux événements</a></section>
    }
    @else if (event(); as item) {
      <section class="booking-layout">
        <div class="booking-form-card"><div class="eyebrow">FINALISER LA RÉSERVATION</div><h1>Réservez votre place</h1><p class="muted">Choisissez le nombre de places à réserver.</p>
          @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }
          <label for="quantity">Nombre de places</label><select id="quantity" [value]="quantity()" (change)="setQuantity($event)" [disabled]="saving()"><option [value]="1">1 place</option><option [value]="2">2 places</option><option [value]="3">3 places</option><option [value]="4">4 places</option><option [value]="5">5 places</option></select>
          <button class="button primary confirm-button" type="button" (click)="submit()" [disabled]="saving() || !isAvailable(item)">{{ saving() ? 'Réservation…' : 'Confirmer ma réservation' }}<span>→</span></button>
          <p class="fine-print">La disponibilité sera vérifiée au moment de la réservation.</p>
        </div>
        <aside class="order-summary"><h2>Votre événement</h2><div class="summary-art"><span>{{ initials(item.title) }}</span></div><div class="summary-category">{{ item.category || 'Événement' }}</div><h3>{{ item.title }}</h3><p>{{ (item.date || item.startsAt) ? ((item.date || item.startsAt) | date:'EEE d MMM yyyy · HH:mm':'':'fr') : 'Date à confirmer' }}</p><p>{{ location(item) }}</p><div class="price-line"><span>{{ item.price != null ? (item.price | currency:'MAD':'د.م. ':'1.2-2':'fr-MA') : 'Prix à confirmer' }} × {{ quantity() }}</span><strong>{{ total() != null ? (total() | currency:'MAD':'د.م. ':'1.2-2':'fr-MA') : '—' }}</strong></div><div class="total-line"><span>Total estimé</span><strong>{{ total() != null ? (total() | currency:'MAD':'د.م. ':'1.2-2':'fr-MA') : 'À confirmer' }}</strong></div></aside>
      </section>
    }
  `,
  styles: [`
    :host{display:block}.back-link{display:inline-block;margin-bottom:20px;color:#77798a;font-size:12px}.back-link:hover{color:var(--purple)}.booking-layout{display:grid;grid-template-columns:minmax(0,1fr) 350px;gap:22px;align-items:start}.booking-form-card,.order-summary,.booking-state{background:#fff;border:1px solid #eeeff4;border-radius:15px;padding:30px;box-shadow:0 5px 22px #1e245009}.booking-form-card h1,.booking-state h1{font:800 27px/1.2 Manrope,sans-serif;letter-spacing:-.7px;margin:0 0 9px;color:#292a3c}.booking-form-card>.muted{margin-bottom:28px}.booking-form-card label{display:block;margin-bottom:9px}.booking-form-card select{width:100%;height:46px;border:1px solid #e4e3ec;border-radius:8px;padding:0 12px;background:#fff;color:#34364a;font:inherit;font-size:12px}.booking-form-card select:focus{outline:2px solid #9483ef;outline-offset:1px}.confirm-button{width:100%;margin-top:22px;justify-content:space-between}.fine-print{text-align:center;font-size:10px;line-height:1.6;color:#9294a2;margin:14px 0 0}.order-summary{padding:23px}.order-summary h2{font:700 15px Manrope,sans-serif;margin:0 0 17px}.summary-art{height:128px;border-radius:10px;display:grid;place-items:center;color:white;background:linear-gradient(135deg,#453977,#8171dd,#c09adb)}.summary-art span{font:800 45px Manrope,sans-serif;letter-spacing:-3px}.summary-category{font-size:9px;color:#725ed2;text-transform:uppercase;font-weight:700;letter-spacing:.8px;margin-top:16px}.order-summary h3{font:700 16px/1.4 Manrope,sans-serif;margin:6px 0 12px}.order-summary>p{font-size:11px;color:#77798a;margin:5px 0}.price-line,.total-line{display:flex;justify-content:space-between;align-items:center;gap:12px}.price-line{border-top:1px solid #eeeef3;margin-top:18px;padding-top:15px;font-size:11px;color:#77798a}.total-line{border-top:1px solid #eeeef3;margin-top:14px;padding-top:15px;font-size:12px;color:#34364a}.total-line strong{font-size:15px}.booking-state{min-height:280px;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;gap:13px}.booking-state p{font-size:12px;color:#77798a;margin:0}.success-state{padding:45px}.success-mark{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:#eaf8f0;color:#37805d;font-weight:800;font-size:22px}.reference{background:#f7f6fc;border-radius:7px;padding:10px 14px;font-size:11px;color:#77798a}.success-state .button{margin-top:9px}.spinner{width:26px;height:26px;border:3px solid #ebe8fa;border-top-color:#705bd7;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
    @media(max-width:760px){.booking-layout{grid-template-columns:1fr}}@media(max-width:560px){.booking-form-card,.order-summary{padding:22px}.booking-form-card h1{font-size:24px}}
  `]
})
export class EventBookingComponent {
  private readonly api = inject(EventService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly eventId = this.route.snapshot.paramMap.get('id') ?? '';
  readonly event = signal<TicketEvent | null>(null);
  readonly booking = signal<EventBooking | null>(null);
  readonly quantity = signal(1);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly total = computed(() => this.event()?.price == null ? null : this.event()!.price! * this.quantity());

  constructor() {
    this.api.getEvent(this.eventId).subscribe({ next: event => { this.event.set(event ?? null); this.loading.set(false); }, error: () => { this.loading.set(false); } });
  }

  setQuantity(event: Event): void { this.quantity.set(Number((event.target as HTMLSelectElement).value)); }
  initials(title: string): string { return title.split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase() ?? '').join(''); }
  location(event: TicketEvent): string { return [event.venue, event.city].filter(value => !!value).join(' · ') || 'Lieu à confirmer'; }
  isAvailable(event: TicketEvent): boolean { const value = (event.availability ?? event.status ?? '').toUpperCase(); return event.availableSeats !== 0 && event.remainingSeats !== 0 && ['AVAILABLE', 'OPEN', ''].includes(value); }

  submit(): void {
    if (this.saving() || !this.event() || !this.isAvailable(this.event()!)) return;
    this.saving.set(true);
    this.error.set('');
      this.api.bookEvent({ eventId: Number(this.eventId), quantity: this.quantity() }).subscribe({
      next: booking => {
        this.booking.set(booking ?? {});
        this.saving.set(false);
        if (booking?.paymentUrl) { window.location.assign(booking.paymentUrl); return; }
          const bookingId = booking?.bookingId ?? booking?.id;
          void this.router.navigate(bookingId != null ? ['/payment', bookingId] : ['/payment'], {
          state: { booking: booking ?? {}, event: this.event(), quantity: this.quantity(), total: this.total() }
        });
      },
      error: (error: unknown) => {
        const response = error instanceof HttpErrorResponse ? error : null;
        this.error.set(response?.status === 0 ? 'Le service de réservation est inaccessible. Réessayez plus tard.' : response?.status === 401 ? 'Votre session a expiré. Reconnectez-vous.' : response?.status === 409 ? 'Il ne reste pas assez de places pour cette réservation.' : response?.error?.detail ?? 'Impossible de confirmer la réservation.');
        this.saving.set(false);
      }
    });
  }
}

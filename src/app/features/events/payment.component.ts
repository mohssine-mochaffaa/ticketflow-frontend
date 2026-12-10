import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PaymentService, PaymentSession } from '../../core/services/payment.service';
import { EventBooking } from '../../core/services/event.service';
import { TicketEvent } from '../../core/models/event.model';
import { BookingRecord } from '../../core/models/booking.model';
import { BookingService } from '../../core/services/booking.service';
import { EventService } from '../../core/services/event.service';

const MOCK_CARD_TOKEN = 'tok_success';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (paymentSuccess()) { <p class="notice success payment-success-notice" role="status">Paiement rÃ©ussi ! Votre rÃ©servation est confirmÃ©e.</p> }
    <a class="back-link" routerLink="/events">← Retour au programme</a>
      <div class="payment-layout">
        <section class="payment-card"><div class="eyebrow">DERNIÈRE ÉTAPE</div><h1>Finalisez votre paiement</h1><p class="muted">Votre réservation est enregistrée. Démarrez le paiement sécurisé pour confirmer vos places.</p>
          @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }
          <div class="payment-assurance"><span class="lock-icon">⌑</span><div><strong>Paiement sécurisé</strong><span>Vous serez redirigé vers la plateforme de paiement.</span></div></div>
          <button class="button primary pay-button" type="button" (click)="startPayment()" [disabled]="!canStartPayment()">{{ processing() ? 'Préparation du paiement…' : 'Continuer vers le paiement' }}<span>→</span></button>
          @if (!bookingId) { <p class="missing-booking" role="alert">La référence de réservation est absente. Revenez aux événements et recommencez la réservation.</p> }
          <a class="back-events" routerLink="/events">Retour aux événements</a>
        </section>
        <aside class="order-card"><h2>Récapitulatif</h2><div class="order-art"><span>{{ initials }}</span></div><div class="order-category">{{ event?.category || 'Événement' }}</div><h3>{{ event?.title || booking?.eventTitle || 'Votre réservation' }}</h3><p>{{ event?.date || event?.startsAt || booking?.date | date:'EEE d MMM yyyy · HH:mm':'':'fr' }}</p><div class="summary-row"><span>Places</span><strong>{{ quantity }}</strong></div><div class="summary-row total-row"><span>Total à payer</span><strong>{{ total != null ? (total | currency:'MAD':'د.م. ':'1.2-2':'fr-MA') : 'À confirmer' }}</strong></div>@if (bookingId) { <div class="booking-reference">Réservation <strong>#{{ bookingId }}</strong></div> }</aside>
      </div>
  `,
  styles: [`
    :host{display:block}.back-link{display:inline-block;margin-bottom:20px;color:#77798a;font-size:12px}.back-link:hover{color:var(--purple)}.payment-layout{display:grid;grid-template-columns:minmax(0,1fr) 350px;gap:22px;align-items:start}.payment-card,.order-card{background:#fff;border:1px solid #eeeff4;border-radius:15px;padding:30px;box-shadow:0 5px 22px #1e245009}.payment-card h1{font:800 27px/1.2 Manrope,sans-serif;letter-spacing:-.7px;color:#292a3c;margin:0 0 10px}.payment-card>.muted{margin-bottom:24px}.payment-assurance{display:flex;align-items:center;gap:13px;padding:16px;border-radius:10px;background:#f5f3ff;margin-top:25px}.lock-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:9px;background:#fff;color:#705bd7}.payment-assurance div{display:flex;flex-direction:column;gap:4px}.payment-assurance strong{font-size:11px;color:#34364a}.payment-assurance span:not(.lock-icon){font-size:10px;color:#85889a}.pay-button{width:100%;justify-content:space-between;margin-top:20px}.back-events{display:block;text-align:center;font-size:11px;color:#77798a;margin-top:16px}.missing-booking{font-size:11px;line-height:1.6;color:#ad4550}.order-card{padding:23px}.order-card h2{font:700 15px Manrope,sans-serif;margin:0 0 17px}.order-art{height:130px;border-radius:10px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#453977,#8171dd,#c09adb)}.order-art span{font:800 45px Manrope,sans-serif;letter-spacing:-3px}.order-category{font-size:9px;color:#725ed2;text-transform:uppercase;font-weight:700;letter-spacing:.8px;margin-top:16px}.order-card h3{font:700 16px/1.4 Manrope,sans-serif;margin:6px 0 8px}.order-card>p{font-size:11px;color:#77798a;margin:0 0 14px}.summary-row{display:flex;justify-content:space-between;padding:13px 0;border-top:1px solid #eeeef3;font-size:11px;color:#77798a}.summary-row strong{color:#3d3f52}.total-row{font-size:12px;color:#34364a}.total-row strong{font-size:15px}.booking-reference{margin-top:8px;padding-top:13px;border-top:1px solid #eeeef3;font-size:10px;color:#9294a2}.booking-reference strong{color:#55576a}.notice.error{margin:16px 0 0}.payment-success-notice{padding:17px 20px;font-size:14px;font-weight:700;border:1px solid #d8f0e1;box-shadow:0 5px 18px #35806015}.payment-success{min-height:330px;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center}.payment-success p{max-width:440px;font-size:12px;line-height:1.7;color:#77798a}.success-mark{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:#eaf8f0;color:#37805d;font-weight:800;font-size:22px;margin-bottom:6px}
    @media(max-width:760px){.payment-layout{grid-template-columns:1fr}}@media(max-width:560px){.payment-card,.order-card{padding:22px}.payment-card h1{font-size:24px}}
  `]
})
export class PaymentComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(PaymentService);
  private readonly bookingsApi = inject(BookingService);
  private readonly eventsApi = inject(EventService);
  private readonly navigationState = window.history.state as { booking?: EventBooking; event?: TicketEvent; quantity?: number; total?: number | null };
  readonly bookingId = this.navigationState.booking?.bookingId ?? this.navigationState.booking?.id ?? this.route.snapshot.paramMap.get('bookingId') ?? '';
  booking: BookingRecord | null = this.navigationState.booking ?? null;
  event: TicketEvent | null = this.navigationState.event ?? null;
  quantity = this.navigationState.quantity ?? this.navigationState.booking?.quantity ?? 1;
  total = this.navigationState.total ?? (this.event?.price != null ? this.event.price * this.quantity : null);
  initials = this.event?.title.split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase() ?? '').join('') ?? 'TF';
  readonly loading = signal(false);
  readonly processing = signal(false);
  readonly paymentSuccess = signal(false);
  readonly error = signal('');

  constructor() { if (!this.booking && this.bookingId) this.loadBooking(); }

  private loadBooking(): void {
    this.loading.set(true);
    this.bookingsApi.get(this.bookingId).subscribe({
      next: booking => {
        this.booking = booking;
        this.quantity = booking.quantity ?? booking.numberOfSeats ?? booking.seats ?? this.quantity;
        this.total = booking.totalPrice ?? booking.totalAmount ?? booking.amount ?? (booking.price != null ? booking.price * this.quantity : this.total);
        if (booking.event) { this.setEvent(booking.event); return; }
        if (booking.eventId == null) { this.loading.set(false); return; }
        this.eventsApi.getEvent(String(booking.eventId)).subscribe({
          next: event => { if (event) this.setEvent(event); else this.loading.set(false); },
          error: () => this.loading.set(false)
        });
      },
      error: (error: unknown) => {
        this.error.set(error instanceof HttpErrorResponse && error.status === 404 ? 'Reservation not found.' : 'Unable to load this reservation.');
        this.loading.set(false);
      }
    });
  }

  private setEvent(event: TicketEvent): void {
    this.event = event;
    this.initials = event.title.split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase() ?? '').join('');
    if (this.total == null && event.price != null) this.total = event.price * this.quantity;
    this.loading.set(false);
  }

  canStartPayment(): boolean {
    return !this.processing() && !this.paymentSuccess() && !this.loading() && Number.isSafeInteger(Number(this.bookingId)) && Number(this.bookingId) > 0 && this.total != null && Number.isFinite(this.total) && this.total > 0;
  }

  startPayment(): void {
    if (!this.canStartPayment()) {
      this.error.set('Une reference de reservation et un montant positif sont necessaires pour payer.');
      return;
    }
    this.processing.set(true);
    this.error.set('');
    this.api.createSession({ bookingId: Number(this.bookingId), amount: this.total!, cardToken: MOCK_CARD_TOKEN }).subscribe({
      next: (session: PaymentSession) => {
        const checkoutUrl = session?.checkoutUrl || session?.paymentUrl;
        this.processing.set(false);
        const status = (session?.paymentStatus || session?.status || '').toUpperCase();
        const message = (session?.message || '').toLowerCase();
        const succeeded = session?.success === true || ['SUCCESS', 'SUCCEEDED', 'PAID', 'COMPLETED'].some(value => status.includes(value)) || message.includes('success') || message.includes('réussi') || (!status && !checkoutUrl);
        if (succeeded) {
          this.paymentSuccess.set(true);
          if (status === 'SUCCEEDED') {
            void this.router.navigate(['/payment/success', this.bookingId], {
              state: { booking: this.booking, event: this.event, quantity: this.quantity, total: this.total }
            });
          }
          return;
        }
        if (['FAILED', 'DECLINED', 'ERROR', 'CANCELLED'].some(value => status.includes(value))) {
          this.error.set(session?.message || 'Le paiement a échoué. Vérifiez les informations et réessayez.');
          return;
        }
        if (checkoutUrl) window.location.assign(checkoutUrl);
        else this.error.set('Le service de paiement n’a pas renvoyé de lien sécurisé. Réessayez ou contactez le support.');
      },
      error: (error: unknown) => {
        const response = error instanceof HttpErrorResponse ? error : null;
        this.error.set(response?.status === 0 ? 'Le service de paiement est inaccessible. Réessayez plus tard.' : response?.status === 401 ? 'Votre session a expiré. Reconnectez-vous.' : response?.error?.detail ?? 'Impossible de préparer le paiement.');
        this.processing.set(false);
      }
    });
  }
}

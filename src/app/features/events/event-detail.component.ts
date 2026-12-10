import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventService } from '../../core/services/event.service';
import { TicketEvent } from '../../core/models/event.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a class="back-link" routerLink="/events">← Retour au programme</a>
    @if (loading()) { <section class="detail-state"><span class="spinner"></span><p>Chargement de l’événement…</p></section> }
    @else if (error()) { <section class="detail-state"><span class="state-icon">!</span><h1>{{ error() }}</h1><p>Réessayez ou revenez au programme.</p><a class="button secondary" routerLink="/events">Voir les événements</a></section> }
    @else if (event(); as item) {
      <article class="detail-card">
        <div class="detail-art"><span class="detail-orbit"></span><span class="detail-category">{{ item.category || 'ÉVÉNEMENT' }}</span><span class="detail-monogram">{{ initials(item.title) }}</span><span class="detail-status" [class.unavailable]="!isAvailable(item)">{{ availabilityLabel(item) }}</span></div>
        <div class="detail-content">
          <div class="detail-main"><div class="eyebrow">DÉCOUVREZ L’ÉVÉNEMENT</div><h1>{{ item.title }}</h1><p class="detail-summary">{{ item.summary || item.description || 'Toutes les informations sur cet événement.' }}</p>
            @if (item.description && item.summary && item.description !== item.summary) { <section class="description-block"><h2>À propos</h2><p>{{ item.description }}</p></section> }
          </div>
          <aside class="booking-card"><h2>Informations pratiques</h2>
            <div class="info-row"><span class="info-icon">◷</span><div><small>Date et heure</small><strong>{{ (item.date || item.startsAt) ? ((item.date || item.startsAt) | date:'EEEE d MMMM yyyy · HH:mm':'':'fr') : 'À confirmer' }}</strong>@if (item.endsAt) { <span class="info-sub">Fin : {{ item.endsAt | date:'d MMM yyyy · HH:mm':'':'fr' }}</span> }</div></div>
            <div class="info-row"><span class="info-icon">⌖</span><div><small>Lieu</small><strong>{{ item.venue || 'Lieu à confirmer' }}</strong><span class="info-sub">{{ item.city || 'Ville à confirmer' }}</span></div></div>
            <div class="info-row"><span class="info-icon">د.م.</span><div><small>Prix par place</small><strong>{{ item.price != null ? (item.price | currency:'MAD':'د.م. ':'1.2-2':'fr-MA') : 'À confirmer' }}</strong></div></div>
            <div class="availability-line"><span>Disponibilité</span><strong>{{ availabilityLabel(item) }}</strong></div>
            @if (item.remainingSeats != null) { <div class="availability-line seats-line"><span>Places restantes</span><strong>{{ item.remainingSeats }}</strong></div> } @if (isAvailable(item)) { <a class="button primary book-button" [routerLink]="['/events', item.id, 'book']">Réserver ma place <span>→</span></a> } @else { <button class="button primary book-button" disabled>Réservation indisponible</button> }
            <p class="secure-note">Réservation sécurisée · confirmation après validation</p>
          </aside>
        </div>
      </article>
    }
  `,
  styles: [`
    :host{display:block}.back-link{display:inline-block;margin-bottom:20px;color:#77798a;font-size:12px}.back-link:hover{color:var(--purple)}
    .detail-card{overflow:hidden;background:#fff;border:1px solid #eeeff4;border-radius:17px;box-shadow:0 8px 30px #1e24500b}.detail-art{height:270px;position:relative;overflow:hidden;display:grid;place-items:center;color:#fff;background:linear-gradient(120deg,#342b68,#6c5ad1 65%,#b18cdf)}.detail-orbit{position:absolute;width:340px;height:340px;border:1px solid #ffffff45;border-radius:50%;transform:scaleX(1.7) rotate(28deg);box-shadow:0 0 0 35px #ffffff0b,0 0 0 70px #ffffff08}.detail-category{position:absolute;top:24px;left:28px;padding:8px 11px;background:#ffffff24;border-radius:6px;font-size:9px;font-weight:700;letter-spacing:1px}.detail-monogram{font:800 76px/1 Manrope,sans-serif;letter-spacing:-5px;text-shadow:0 8px 30px #20174366}.detail-status{position:absolute;right:24px;bottom:22px;background:#fff;color:#388468;border-radius:20px;padding:8px 12px;font-size:10px;font-weight:700}.detail-status.unavailable{color:#a34555}.detail-content{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:36px;padding:34px}.detail-main h1{font:800 32px/1.2 Manrope,sans-serif;letter-spacing:-1px;margin:0 0 13px;color:#292a3c}.detail-summary,.description-block p{font-size:13px;line-height:1.9;color:#717386;white-space:pre-line;margin:0}.description-block{border-top:1px solid #eeeef3;margin-top:28px;padding-top:23px}.description-block h2,.booking-card h2{font:700 16px Manrope,sans-serif;margin:0 0 18px;color:#292a3c}.booking-card{align-self:start;padding:23px;border:1px solid #eceaf5;border-radius:13px;background:#fbfaff}.booking-card h2{font-size:14px;margin-bottom:20px}.info-row{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid #eeedf4}.info-icon{width:32px;height:32px;flex:0 0 32px;display:grid;place-items:center;border-radius:9px;background:#f0edff;color:#705bd7;font-weight:700;font-size:12px}.info-row div{display:flex;flex-direction:column;gap:4px}.info-row small,.availability-line span{font-size:10px;color:#9294a2}.info-row strong{font-size:11px;color:#3d3f52;line-height:1.5}.info-sub{font-size:10px;color:#85889a}.availability-line{display:flex;justify-content:space-between;padding:16px 0;color:#535568}.availability-line strong{font-size:12px}.book-button{width:100%;margin-top:18px;text-decoration:none}.secure-note{text-align:center;font-size:9px;color:#9294a2;margin:12px 0 0}.detail-state{min-height:300px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:13px;background:#fff;border:1px solid #eeeff4;border-radius:14px;text-align:center;padding:24px}.detail-state p{margin:0;color:#85889a;font-size:12px}.detail-state h1{font:700 19px Manrope,sans-serif;margin:0}.state-icon{width:40px;height:40px;display:grid;place-items:center;border-radius:12px;background:#fff0f1;color:#b34f5a;font-weight:700}.spinner{width:26px;height:26px;border:3px solid #ebe8fa;border-top-color:#705bd7;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
    @media(max-width:800px){.detail-content{grid-template-columns:1fr;gap:25px}.booking-card{width:100%}}@media(max-width:560px){.detail-art{height:205px}.detail-monogram{font-size:58px}.detail-content{padding:23px 19px}.detail-main h1{font-size:25px}.booking-card{padding:19px}}
  `]
})
export class EventDetailComponent {
  private readonly api = inject(EventService);
  private readonly route = inject(ActivatedRoute);
  readonly event = signal<TicketEvent | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (!id) { this.error.set('Événement introuvable'); this.loading.set(false); return; }
      this.loading.set(true);
      this.api.getEvent(id).subscribe({
        next: item => { this.event.set(item ?? null); this.error.set(item ? '' : 'Événement introuvable'); this.loading.set(false); },
        error: (e: unknown) => { this.error.set(e instanceof HttpErrorResponse && e.status === 0 ? 'Le catalogue est momentanément inaccessible.' : 'Impossible de charger cet événement.'); this.loading.set(false); }
      });
    });
  }

  initials(title: string): string { return title.split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase() ?? '').join(''); }
  isAvailable(event: TicketEvent): boolean { return ['AVAILABLE', 'OPEN', ''].includes((event.availability ?? event.status ?? '').toUpperCase()) && event.availableSeats !== 0 && event.remainingSeats !== 0; }
  availabilityLabel(event: TicketEvent): string {
    const value = (event.availability ?? event.status ?? '').toUpperCase();
    if (event.availableSeats === 0 || event.remainingSeats === 0 || ['FULL', 'SOLD_OUT', 'SOLD-OUT'].includes(value)) return 'Complet';
    if (['CLOSED', 'CANCELLED', 'CANCELED'].includes(value)) return 'Fermé';
    return 'Disponible';
  }
}

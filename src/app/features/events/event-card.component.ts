import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventAvailability, TicketEvent } from '../../core/models/event.model';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a class="event-card" [routerLink]="['/events', event().id]" [attr.aria-label]="'Voir les détails de ' + event().title">
      <div class="event-art" [class.full-art]="availability() === 'full'" [class.closed-art]="availability() === 'closed'">
        <span class="art-orbit orbit-one"></span><span class="art-orbit orbit-two"></span>
        <span class="art-category">{{ event().category || 'ÉVÉNEMENT' }}</span>
        <span class="art-monogram">{{ initials() }}</span>
        <span class="availability" [class.available]="availability() === 'available'" [class.full]="availability() === 'full'" [class.closed]="availability() === 'closed'"><i></i>{{ availabilityLabel() }}</span>
      </div>
      <div class="event-info">
        <div class="event-date">{{ event().startsAt ? (event().startsAt | date:'EEE d MMM · HH:mm':'':'fr') : 'Date à annoncer' }}</div>
        <h2>{{ event().title }}</h2>
        <p class="event-description">{{ event().description || 'Retrouvez tous les détails de cet événement prochainement.' }}</p>
        <div class="event-meta">
          <span class="event-location"><span aria-hidden="true">⌖</span> {{ location() }}</span>
          <span class="event-price">{{ event().price != null ? (event().price | currency:'MAD':'د.م. ':'1.0-0':'fr-MA') : 'Prix à venir' }}</span>
        </div>
        @if (event().availableSeats != null && availability() === 'available') { <div class="seat-line"><span>{{ event().availableSeats }} places restantes</span>@if (event().totalSeats) { <span>{{ event().totalSeats }} places</span> }</div><div class="seat-track"><span [style.width.%]="seatPercent()"></span></div> }
      </div>
    </a>
  `,
  styles: [':host{display:block}.event-card{display:block;color:inherit;text-decoration:none} .event-card:focus-visible{outline:3px solid #6852df;outline-offset:3px}'],
  styleUrl: './event-card.component.css'
})
export class EventCardComponent {
  readonly event = input.required<TicketEvent>();
  availability(): EventAvailability {
    const event = this.event();
    const status = (event.status ?? '').toLowerCase().replaceAll('-', '_').replaceAll(' ', '_');
    if (['closed', 'cancelled', 'canceled', 'ended', 'fermé', 'ferme'].includes(status)) return 'closed';
    if (['full', 'sold_out', 'complete', 'complet'].includes(status) || event.availableSeats === 0) return 'full';
    return 'available';
  }
  availabilityLabel(): string { return ({ available: 'Disponible', full: 'Complet', closed: 'Fermé' } as const)[this.availability()]; }
  location(): string { return [this.event().venue, this.event().city].filter(Boolean).join(' · ') || 'Lieu à annoncer'; }
  initials(): string { return this.event().title.split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase() ?? '').join(''); }
  seatPercent(): number {
    const { availableSeats, totalSeats } = this.event();
    if (!totalSeats || availableSeats == null) return 0;
    return Math.max(0, Math.min(100, ((totalSeats - availableSeats) / totalSeats) * 100));
  }
}

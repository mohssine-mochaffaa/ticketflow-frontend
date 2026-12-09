import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { EventCardComponent } from './event-card.component';
import { TicketEvent } from '../../core/models/event.model';
import { EventService } from '../../core/services/event.service';

@Component({
  standalone: true,
  imports: [CommonModule, EventCardComponent],
  template: `
    <section class="catalog-hero">
      <div class="hero-copy"><div class="eyebrow">VIVEZ LE MOMENT</div><h1>Des expériences<br>qui <span>vous ressemblent.</span></h1><p>Concerts, rencontres et découvertes : trouvez votre prochain rendez-vous.</p></div>
      <div class="hero-orb orb-purple"></div><div class="hero-orb orb-pink"></div><div class="hero-spark">✳</div><div class="hero-ticket"><span>TF</span><i></i><b>YOUR NEXT<br>EXPERIENCE</b><small>TICKETFLOW · 2026</small></div>
      <div class="hero-count"><strong>{{ events().length | number:'2.0-0' }}</strong><span>ÉVÉNEMENTS<br>À DÉCOUVRIR</span></div>
    </section>
    <div class="catalog-heading"><div><div class="eyebrow">LE PROGRAMME</div><h2>À l’affiche</h2></div><span class="results-count">{{ filteredEvents().length }} résultat{{ filteredEvents().length > 1 ? 's' : '' }}</span></div>
    @if (loading()) { <div class="catalog-state"><span class="spinner"></span><p>Nous préparons le programme…</p></div> }
    @else if (error()) { <div class="catalog-state error-state"><span class="state-icon">!</span><h3>Le catalogue ne répond pas</h3><p>{{ error() }}</p><button class="retry-button" (click)="loadEvents()">Réessayer <span>↻</span></button></div> }
    @else if (!events().length) { <div class="catalog-state"><span class="state-icon">✳</span><h3>Le programme se prépare</h3><p>Les prochains événements apparaîtront ici dès leur publication.</p></div> }
    @else { @if (!filteredEvents().length) { <div class="catalog-state"><span class="state-icon">⌕</span><h3>Aucun événement sur cette page</h3><p>Revenez à la première page pour parcourir le programme.</p></div> }
      <div class="event-grid">@for (event of pagedEvents(); track event.id) { <app-event-card [event]="event" /> }</div>
      @if (pageCount() > 1) { <nav class="pagination" aria-label="Pagination des événements"><button class="page-arrow" (click)="goToPage(currentPage() - 1)" [disabled]="currentPage() === 1" aria-label="Page précédente">←</button>@for (page of pages(); track page) { <button class="page-number" [class.current]="page === currentPage()" [attr.aria-current]="page === currentPage() ? 'page' : null" (click)="goToPage(page)">{{ page }}</button> }<button class="page-arrow" (click)="goToPage(currentPage() + 1)" [disabled]="currentPage() === pageCount()" aria-label="Page suivante">→</button></nav> }
    }
    <section class="catalog-note"><span class="note-icon">✦</span><div><strong>Le bon moment, au bon endroit.</strong><p>Consultez les disponibilités avant que les places ne partent.</p></div><span class="note-arrow">↗</span></section>
  `,
  styleUrl: './events-list.component.css'
})
export class EventsListComponent {
  private readonly eventService = inject(EventService);
  readonly events = signal<TicketEvent[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly currentPage = signal(1);
  readonly pageSize = 6;
  readonly filteredEvents = computed(() => this.events());
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filteredEvents().length / this.pageSize)));
  readonly pagedEvents = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredEvents().slice(start, start + this.pageSize);
  });
  readonly pages = computed(() => Array.from({ length: this.pageCount() }, (_, i) => i + 1));

  constructor() { this.loadEvents(); }
  loadEvents(): void {
    this.loading.set(true);
    this.error.set('');
    this.eventService.getEvents().subscribe({
      next: events => { this.events.set(events); this.currentPage.set(1); this.loading.set(false); },
      error: (error: unknown) => {
        this.error.set(error instanceof HttpErrorResponse
          ? error.status === 0 ? 'Vérifiez que le service d’événements est démarré et accessible.' : `Le serveur a répondu avec le code ${error.status}. Réessayez un peu plus tard.`
          : 'Le format des événements reçu par le serveur n’est pas reconnu.');
        this.loading.set(false);
      }
    });
  }
  goToPage(page: number): void { if (page >= 1 && page <= this.pageCount()) this.currentPage.set(page); }
}

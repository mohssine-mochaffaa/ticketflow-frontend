import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Customer } from '../../core/models/customer.model';
import { AuthService } from '../../core/services/auth.service';
import { CustomerService } from '../../core/services/customer.service';
import { AuthMessageComponent } from '../../shared/auth-message.component';

@Component({ standalone: true, imports: [CommonModule, RouterLink, AuthMessageComponent], template: `
<div class="page-heading"><div><div class="eyebrow">VOTRE ESPACE</div><h1>Mon profil</h1><p class="muted">Vos informations personnelles et votre compte.</p>@if (roles().length) { <p class="role-list">Accès : {{ roles().join(' · ') }}</p> }</div><span class="status-pill"><i></i> Session active</span></div><app-auth-message />
<section class="panel"><div class="panel-title"><div><div class="eyebrow">IDENTITÉ</div><h2>Informations personnelles</h2></div><a class="button secondary small" routerLink="/profile/edit">Modifier <span>↗</span></a></div>
@if (loading()) { <p class="muted">Chargement de votre profil…</p> } @else if (customer(); as c) { <div class="profile-grid"><div class="avatar">{{ initials() }}</div><div class="identity"><strong>{{ c.firstName }} {{ c.lastName }}</strong><span>Membre TicketFlow</span></div><div class="detail"><span>Adresse e-mail</span><strong>{{ c.email }}</strong></div><div class="detail"><span>Téléphone</span><strong>{{ c.phone || 'Non renseigné' }}</strong></div><div class="detail"><span>Compte créé le</span><strong>{{ c.createdAt | date:'d MMMM y' }}</strong></div></div> }
@else { <div class="empty-state"><div class="empty-icon">✳</div><h3>Votre profil client reste à relier</h3><p>Keycloak confirme votre identité, mais l’API actuelle ne fournit pas de recherche par e-mail ni de lien entre l’identifiant Keycloak et un profil client. Pour éviter d’afficher le profil d’une autre personne, aucun enregistrement n’est sélectionné automatiquement.</p><a routerLink="/profile/edit" class="button primary">Créer mon profil client <span>→</span></a></div> }</section>
<section class="panel account-panel"><div><div class="eyebrow">SÉCURITÉ</div><h2>Votre compte</h2><p class="muted">La fermeture supprime le profil client enregistré dans TicketFlow. Les identifiants Keycloak ne sont pas supprimés par cette action.</p></div><button class="button danger-outline" (click)="confirmClose()" [disabled]="!customer()">Demander la fermeture</button></section>
@if (confirming()) { <div class="modal-backdrop" role="presentation"><section class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="close-title"><div class="eyebrow">ACTION DÉFINITIVE</div><h2 id="close-title">Fermer votre compte client ?</h2><p>Cette action supprimera vos informations de profil client. Votre compte Keycloak restera actif.</p>@if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }<div class="dialog-actions"><button class="button secondary" (click)="confirming.set(false)">Annuler</button><button class="button danger" (click)="closeAccount()" [disabled]="deleting()">{{ deleting() ? 'Suppression…' : 'Confirmer la fermeture' }}</button></div></section></div> }` })
export class ProfileComponent {
  private readonly service = inject(CustomerService); readonly auth = inject(AuthService);
  readonly customer = signal<Customer | null>(null); readonly loading = signal(true); readonly confirming = signal(false); readonly deleting = signal(false); readonly error = signal('');
  readonly roles = () => this.auth.tokenClaims().realm_access?.roles ?? [];
  readonly initials = () => `${this.customer()?.firstName[0] ?? ''}${this.customer()?.lastName[0] ?? ''}`.toUpperCase();
  private readonly storageKey = `ticketflow.customerId:${this.auth.tokenClaims().sub ?? 'unknown'}`;
  constructor() { const id = Number(localStorage.getItem(this.storageKey)); if (!id || this.storageKey.endsWith(':unknown')) { this.loading.set(false); return; } this.service.get(id).subscribe({ next: value => { this.customer.set(value); this.loading.set(false); }, error: () => { localStorage.removeItem(this.storageKey); this.loading.set(false); } }); }
  confirmClose(): void { this.confirming.set(true); this.error.set(''); }
  closeAccount(): void { const id = this.customer()?.id; if (!id) return; this.deleting.set(true); this.service.closeAccount(id).subscribe({ next: () => { localStorage.removeItem(this.storageKey); this.customer.set(null); this.confirming.set(false); this.deleting.set(false); }, error: (error: HttpErrorResponse) => { this.error.set(error.status === 401 ? 'Votre session a expiré.' : error.status === 403 ? 'Vous ne pouvez pas fermer ce compte.' : 'La fermeture du compte a échoué. Réessayez.'); this.deleting.set(false); } }); }
}

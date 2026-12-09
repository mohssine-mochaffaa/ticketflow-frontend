import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet, RouterLink, RouterLinkActive], template: `
<div class="app-shell"><header class="topbar"><a routerLink="/events" class="brand" aria-label="TicketFlow, accueil"><span class="brand-mark">t.</span><span>ticketflow</span></a><nav aria-label="Navigation principale"><a routerLink="/events" routerLinkActive="active">Événements</a>@if (auth.authenticated()) { <a routerLink="/profile" routerLinkActive="active">Mon profil</a><button class="nav-button" (click)="signOut()">Déconnexion <span>↗</span></button> } @else { <a routerLink="/login" routerLinkActive="active">Connexion</a><a routerLink="/register" class="nav-cta">Créer un compte <span>↗</span></a> }</nav></header>
<main><div class="content"><router-outlet /></div></main><footer><a class="brand footer-brand" routerLink="/events"><span class="brand-mark">t.</span><span>ticketflow</span></a><span>Votre prochaine expérience commence ici.</span><span>© 2026 TicketFlow</span></footer></div>` })
export class AppComponent { readonly auth = inject(AuthService); private readonly router = inject(Router); constructor() { void this.auth.initialize(); } async signOut(): Promise<void> { await this.auth.logout(); await this.router.navigate(['/login']); } }

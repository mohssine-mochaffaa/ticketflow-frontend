import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="panel empty-state" aria-labelledby="access-title">
      <div class="eyebrow">ADMINISTRATION</div>
      <h1 id="access-title">Accès réservé</h1>
      <p>Votre compte ne dispose pas du rôle administrateur nécessaire pour gérer les événements.</p>
      <a class="button primary" routerLink="/events">Retour aux événements</a>
    </section>
  `
})
export class AdminForbiddenComponent {}

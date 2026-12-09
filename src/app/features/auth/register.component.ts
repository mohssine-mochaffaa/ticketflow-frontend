import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AuthMessageComponent } from '../../shared/auth-message.component';

@Component({ standalone: true, imports: [ReactiveFormsModule, RouterLink, AuthMessageComponent], template: `
<section class="auth-card"><div class="eyebrow">VOTRE ESPACE, EN UN INSTANT</div><h1>Bienvenue à bord.</h1><p class="muted">Créez votre compte TicketFlow en toute sécurité.</p><app-auth-message />
<form [formGroup]="form" (ngSubmit)="create()" novalidate>
  <label>Adresse e-mail<input formControlName="email" type="email" autocomplete="email" placeholder="vous@exemple.com"><small>{{ fieldError() }}</small></label>
  <button class="button primary full" type="submit" [disabled]="loading()">{{ loading() ? 'Redirection…' : 'Créer mon compte' }} <span aria-hidden="true">→</span></button>
</form>
<p class="fine-print">Vous choisirez votre mot de passe sur la page sécurisée d’inscription de Keycloak.</p><div class="divider"><span>Déjà inscrit·e ?</span></div><a class="button secondary full" routerLink="/login">Se connecter</a></section>` })
export class RegisterComponent {
  readonly auth = inject(AuthService);
  readonly loading = signal(false);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  fieldError(): string {
    const email = this.form.controls.email;
    if (!email.touched || email.valid) return '';
    return email.hasError('email') ? 'Saisissez une adresse e-mail valide.' : 'L’adresse e-mail est obligatoire.';
  }
  async create(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    await this.auth.register(this.form.controls.email.value.trim());
    this.loading.set(false);
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AuthMessageComponent } from '../../shared/auth-message.component';

@Component({ standalone: true, imports: [ReactiveFormsModule, RouterLink, AuthMessageComponent], template: `
<section class="auth-card"><div class="eyebrow">ESPACE CLIENT</div><h1>Ravi de vous revoir.</h1><p class="muted">Connectez-vous pour retrouver votre compte TicketFlow.</p>
<app-auth-message /> @if (notice()) { <p class="notice">{{ notice() }}</p> }
<form [formGroup]="form" (ngSubmit)="connect()" novalidate>
  <label>Adresse e-mail<input formControlName="email" type="email" autocomplete="username" placeholder="vous@exemple.com"><small>{{ fieldError('email') }}</small></label>
  <label>Mot de passe<input formControlName="password" type="password" autocomplete="current-password"><small>{{ fieldError('password') }}</small></label>
  <button class="button primary full" type="submit" [disabled]="loading()">{{ loading() ? 'Connexion…' : 'Se connecter' }} <span aria-hidden="true">→</span></button>
</form>
<p class="fine-print">Vos identifiants sont vérifiés par Keycloak.</p>
<div class="divider"><span>Première visite ?</span></div><a class="button secondary full" routerLink="/register">Créer un compte</a></section>` })
export class LoginComponent {
  readonly auth = inject(AuthService); readonly loading = signal(false); readonly notice = signal('');
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  private readonly route = inject(ActivatedRoute);
  fieldError(field: 'email' | 'password'): string {
    const control = this.form.controls[field];
    if (!control.touched || control.valid) return '';
    if (field === 'email' && control.hasError('email')) return 'Saisissez une adresse e-mail valide.';
    return field === 'email' ? 'L’adresse e-mail est obligatoire.' : 'Le mot de passe est obligatoire.';
  }
  async connect(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    const target = this.route.snapshot.queryParamMap.get('returnUrl');
    if (target?.startsWith('/')) sessionStorage.setItem('ticketflow.returnUrl', target);
    await this.auth.login(this.form.controls.email.value.trim(), this.form.controls.password.value); this.loading.set(false);
  }
}

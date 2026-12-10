import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { AdminEvent, AdminEventRequest, AdminEventStatus } from '../../core/models/admin-event.model';
import { AdminEventService } from '../../core/services/admin-event.service';

function futureDate(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const date = new Date(String(control.value)).getTime();
  return Number.isFinite(date) && date > Date.now() ? null : { future: true };
}

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-events.component.html',
  styleUrl: './admin-events.component.css'
})
export class AdminEventsComponent {
  private readonly api = inject(AdminEventService);
  private readonly fb = inject(FormBuilder);
  readonly events = signal<AdminEvent[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly publishing = signal<number | null>(null);
  readonly deleting = signal<number | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly showForm = signal(false);
  readonly listError = signal('');
  readonly formError = signal('');
  readonly success = signal('');
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(180)]],
    summary: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(500)]],
    description: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(5000)]],
    date: ['', [Validators.required, futureDate]],
    venue: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(180)]],
    city: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
    category: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    price: [0, [Validators.required, Validators.min(0), Validators.max(99999999.99), Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    capacity: [100, [Validators.required, Validators.min(1), Validators.max(2147483647), Validators.pattern(/^\d+$/)]]
  });

  constructor() { void this.loadEvents(); }

  async loadEvents(page = 0): Promise<void> {
    this.loading.set(true);
    this.listError.set('');
    try {
      const result = await firstValueFrom(this.api.list(page));
      this.events.set(result.content);
      this.page.set(result.number);
      this.totalPages.set(result.totalPages);
      this.totalElements.set(result.totalElements);
    } catch (error) {
      this.listError.set(this.errorMessage(error, 'Impossible de charger les événements.'));
    } finally { this.loading.set(false); }
  }

  openForm(): void {
    this.formError.set('');
    this.success.set('');
    this.editingId.set(null);
    this.form.reset({ title: '', summary: '', description: '', date: '', venue: '', city: '', category: '', price: 0, capacity: 100 });
    this.showForm.set(true);
  }

  edit(event: AdminEvent): void {
    this.formError.set('');
    this.success.set('');
    this.editingId.set(event.id);
    this.form.reset({
      title: event.title, summary: event.summary, description: event.description,
      date: event.date.slice(0, 16), venue: event.venue, city: event.city,
      category: event.category, price: event.price, capacity: event.capacity
    });
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form.reset();
    this.formError.set('');
  }

  fieldError(field: keyof AdminEventRequest): string {
    const control = this.form.controls[field];
    if (!control.touched || control.valid) return '';
    if (control.hasError('required')) return 'Ce champ est obligatoire.';
    if (control.hasError('maxlength')) return 'Le texte dépasse la longueur autorisée.';
    if (control.hasError('future')) return 'Choisissez une date et une heure futures.';
    if (field === 'price') return 'Saisissez un prix entre 0 et 99 999 999,99 MAD, avec deux décimales maximum.';
    if (field === 'capacity') return 'Saisissez un nombre entier de places entre 1 et 2 147 483 647.';
    return 'Ce champ ne peut pas contenir uniquement des espaces.';
  }

  async save(): Promise<void> {
    if (this.saving()) return;
    this.form.controls.date.updateValueAndValidity();
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    this.formError.set('');
    this.success.set('');
    const value = this.form.getRawValue();
    const request: AdminEventRequest = {
      ...value,
      title: value.title.trim(), summary: value.summary.trim(), description: value.description.trim(),
      city: value.city.trim(), venue: value.venue.trim(), category: value.category.trim(),
      date: value.date.length === 16 ? `${value.date}:00` : value.date
    };
    try {
      const editingId = this.editingId();
      if (editingId === null) await firstValueFrom(this.api.create(request));
      else await firstValueFrom(this.api.update(editingId, request));
      this.closeForm();
      this.success.set('Événement créé en brouillon. Publiez-le pour le rendre visible dans le catalogue.');
      await this.loadEvents(this.page());
    } catch (error) {
      this.formError.set(this.errorMessage(error, 'Impossible de créer cet événement.'));
    } finally { this.saving.set(false); }
  }

  async remove(event: AdminEvent): Promise<void> {
    if (this.deleting() !== null || !window.confirm(`Supprimer l’événement « ${event.title} » ? Cette action est définitive.`)) return;
    this.deleting.set(event.id);
    this.listError.set('');
    this.success.set('');
    try {
      await firstValueFrom(this.api.delete(event.id));
      this.success.set(`« ${event.title} » a été supprimé.`);
      const pageToLoad = this.events().length === 1 && this.page() > 0 ? this.page() - 1 : this.page();
      await this.loadEvents(pageToLoad);
    } catch (error) {
      this.listError.set(this.errorMessage(error, 'Impossible de supprimer cet événement.'));
    } finally { this.deleting.set(null); }
  }

  async publish(event: AdminEvent): Promise<void> {
    if (this.publishing() !== null || event.status !== 'DRAFT') return;
    this.publishing.set(event.id);
    this.listError.set('');
    this.success.set('');
    try {
      await firstValueFrom(this.api.publish(event.id));
      this.success.set(`« ${event.title} » est publié dans le catalogue.`);
      await this.loadEvents(this.page());
    } catch (error) {
      this.listError.set(this.errorMessage(error, 'Impossible de publier cet événement.'));
    } finally { this.publishing.set(null); }
  }

  statusLabel(status: AdminEventStatus): string {
    return { DRAFT: 'Brouillon', PUBLISHED: 'Publié', CANCELLED: 'Annulé', CLOSED: 'Fermé' }[status];
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) return fallback;
    if (error.status === 0) return 'Le service d’événements est inaccessible. Vérifiez son démarrage et réessayez.';
    if (error.status === 401) return 'Votre session a expiré. Connectez-vous à nouveau.';
    if (error.status === 403) return 'Votre compte ne dispose pas du rôle administrateur nécessaire.';
    const detail: unknown = error.error?.detail;
    return typeof detail === 'string' ? detail : `${fallback} Le serveur a répondu avec le code ${error.status}.`;
  }
}

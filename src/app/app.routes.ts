import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'events' },
  { path: 'events', loadComponent: () => import('./features/events/events-list.component').then(m => m.EventsListComponent) },
  { path: 'events/:id/book', canActivate: [authGuard], loadComponent: () => import('./features/events/event-booking.component').then(m => m.EventBookingComponent) },
  { path: 'events/:id', loadComponent: () => import('./features/events/event-detail.component').then(m => m.EventDetailComponent) },
  { path: 'payment/success/:bookingId', canActivate: [authGuard], loadComponent: () => import('./features/events/payment-success.component').then(m => m.PaymentSuccessComponent) },
  { path: 'payment/:bookingId', canActivate: [authGuard], loadComponent: () => import('./features/events/payment.component').then(m => m.PaymentComponent) },
  { path: 'payment', canActivate: [authGuard], loadComponent: () => import('./features/events/payment.component').then(m => m.PaymentComponent) },
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) },
  { path: 'reservations', canActivate: [authGuard], loadComponent: () => import('./features/profile/reservations.component').then(m => m.ReservationsComponent) },
  { path: 'profile/edit', canActivate: [authGuard], loadComponent: () => import('./features/profile/edit-profile.component').then(m => m.EditProfileComponent) },
  { path: 'admin/access-denied', loadComponent: () => import('./features/admin/admin-forbidden.component').then(m => m.AdminForbiddenComponent) },
  { path: 'admin', canActivate: [adminGuard], loadComponent: () => import('./features/admin/admin-events.component').then(m => m.AdminEventsComponent) },
  { path: '**', redirectTo: 'profile' }
];

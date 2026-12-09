import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'events' },
  { path: 'events', loadComponent: () => import('./features/events/events-list.component').then(m => m.EventsListComponent) },
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) },
  { path: 'profile/edit', canActivate: [authGuard], loadComponent: () => import('./features/profile/edit-profile.component').then(m => m.EditProfileComponent) },
  { path: 'admin/access-denied', loadComponent: () => import('./features/admin/admin-forbidden.component').then(m => m.AdminForbiddenComponent) },
  { path: 'admin', canActivate: [adminGuard], loadComponent: () => import('./features/admin/admin-events.component').then(m => m.AdminEventsComponent) },
  { path: '**', redirectTo: 'profile' }
];

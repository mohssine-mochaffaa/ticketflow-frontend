import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AdminAccessService {
  private readonly auth = inject(AuthService);

  isAdmin(): boolean {
    if (!this.auth.authenticated()) return false;
    const access = this.auth.tokenClaims()['resource_access'];
    if (!access || typeof access !== 'object') return false;
    const client = (access as Record<string, unknown>)[environment.keycloak.clientId];
    if (!client || typeof client !== 'object') return false;
    const roles = (client as Record<string, unknown>)['roles'];
    return Array.isArray(roles) && roles.includes('ADMIN');
  }
}

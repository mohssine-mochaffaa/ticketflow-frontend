import { Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface TicketFlowToken {
  sub?: string;
  given_name?: string;
  family_name?: string;
  email?: string;
  realm_access?: { roles: string[] };
  [claim: string]: unknown;
}

export interface TicketFlowProfile {
  firstName?: string;
  lastName?: string;
  email?: string;
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in?: number;
  token_type: string;
}

const TOKEN_STORAGE_KEY = 'ticketflow.auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenEndpoint = `${environment.keycloak.url}/realms/${environment.keycloak.realm}/protocol/openid-connect/token`;
  private tokens: TokenResponse | null = null;
  private tokenExpiresAt = 0;
  private initialization: Promise<void> | null = null;
  readonly authenticated = signal(false);
  readonly profile = signal<TicketFlowProfile | null>(null);
  readonly error = signal<string | null>(null);

  initialize(): Promise<void> {
    if (this.initialization) return this.initialization;
    this.initialization = (async () => {
      const saved = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (!saved) return;
      try {
        const parsed = JSON.parse(saved) as { tokens: TokenResponse; expiresAt: number };
        this.tokens = parsed.tokens;
        this.tokenExpiresAt = parsed.expiresAt;
        if (this.tokenExpiresAt <= Date.now() + 30_000) await this.refreshToken();
        else this.authenticated.set(true);
        if (this.authenticated()) await this.loadProfile();
      } catch {
        this.clearSession();
      }
    })();
    return this.initialization;
  }

  async login(email: string, password: string): Promise<void> {
    this.error.set(null);
    try {
      const body = new URLSearchParams({
        grant_type: 'password',
        client_id: environment.keycloak.clientId,
        username: email,
        password,
        scope: 'openid profile email'
      });
      const response = await fetch(this.tokenEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      const result = await response.json() as TokenResponse & { error?: string; error_description?: string };
      if (!response.ok) {
        this.error.set(result.error === 'invalid_grant'
          ? 'E-mail ou mot de passe incorrect.'
          : result.error_description ?? 'Keycloak a refusé la connexion. Vérifiez la configuration du client.');
        return;
      }
      this.setSession(result);
      await this.loadProfile();
      const returnUrl = sessionStorage.getItem('ticketflow.returnUrl');
      sessionStorage.removeItem('ticketflow.returnUrl');
      window.location.assign(returnUrl?.startsWith('/') ? returnUrl : '/profile');
    } catch {
      this.error.set('Impossible de joindre Keycloak. Vérifiez son adresse et les origines CORS du client.');
    }
  }

  async register(email: string): Promise<void> {
    const redirectUri = `${window.location.origin}/profile`;
    const params = new URLSearchParams({
      client_id: environment.keycloak.clientId,
      response_type: 'code',
      scope: 'openid',
      login_hint: email,
      redirect_uri: redirectUri
    });
    window.location.assign(`${environment.keycloak.url}/realms/${environment.keycloak.realm}/protocol/openid-connect/registrations?${params}`);
  }

  async logout(): Promise<void> {
    this.clearSession();
  }

  async accessToken(): Promise<string | undefined> {
    if (!this.tokens || !this.authenticated()) return undefined;
    if (this.tokenExpiresAt <= Date.now() + 30_000) {
      try { await this.refreshToken(); }
      catch {
        this.clearSession();
        this.error.set('Votre session a expiré. Connectez-vous à nouveau.');
        return undefined;
      }
    }
    return this.tokens?.access_token;
  }

  tokenClaims(): TicketFlowToken {
    if (!this.tokens) return {};
    try {
      const payload = this.tokens.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)) as TicketFlowToken;
    } catch { return {}; }
  }

  private setSession(tokens: TokenResponse): void {
    this.tokens = tokens;
    this.tokenExpiresAt = Date.now() + tokens.expires_in * 1000;
    sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify({ tokens, expiresAt: this.tokenExpiresAt }));
    this.authenticated.set(true);
  }

  private async refreshToken(): Promise<void> {
    if (!this.tokens?.refresh_token) throw new Error('No refresh token');
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: environment.keycloak.clientId,
      refresh_token: this.tokens.refresh_token
    });
    const response = await fetch(this.tokenEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    if (!response.ok) throw new Error('Token refresh failed');
    this.setSession(await response.json() as TokenResponse);
  }

  private async loadProfile(): Promise<void> {
  const token = this.tokens?.access_token;
  if (!token) return;

  try {
    const response = await fetch(
      `${environment.keycloak.url}/realms/${environment.keycloak.realm}/protocol/openid-connect/userinfo`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      console.error('UserInfo failed:', response.status);
      return;
    }

    const user = await response.json();

    this.profile.set({
      firstName: user.given_name,
      lastName: user.family_name,
      email: user.email
    });

  } catch (error) {
    console.error('Profile loading failed:', error);
  }
}

  private clearSession(): void {
    this.tokens = null;
    this.tokenExpiresAt = 0;
    this.authenticated.set(false);
    this.profile.set(null);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

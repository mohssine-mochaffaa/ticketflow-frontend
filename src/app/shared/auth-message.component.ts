import { Component, inject } from '@angular/core';
import { AuthService } from '../core/services/auth.service';

@Component({ selector: 'app-auth-message', standalone: true, template: `@if (auth.error(); as message) { <p class="notice error" role="alert">{{ message }}</p> }` })
export class AuthMessageComponent { readonly auth = inject(AuthService); }

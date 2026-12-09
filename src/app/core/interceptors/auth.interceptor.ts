import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const isApi = request.url.startsWith(environment.apiUrl);
  const token = isApi ? from(auth.accessToken()) : from(Promise.resolve(undefined));
  return token.pipe(switchMap(value => next(value ? request.clone({ setHeaders: { Authorization: `Bearer ${value}` } }) : request)), catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && error.status === 401) auth.error.set('Votre session a expiré. Connectez-vous à nouveau.');
    if (error instanceof HttpErrorResponse && error.status === 403) auth.error.set('Votre compte ne dispose pas des droits nécessaires pour cette action.');
    return throwError(() => error);
  }));
};

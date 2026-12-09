import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAccessService } from '../services/admin-access.service';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const access = inject(AdminAccessService);
  const router = inject(Router);
  await auth.initialize();
  const token = await auth.accessToken();
  if (!token) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  return access.isAdmin() ? true : router.createUrlTree(['/admin/access-denied']);
};

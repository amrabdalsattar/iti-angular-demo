import { inject } from '@angular/core';
import { Router, CanActivateChildFn } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export const authGuard: CanActivateChildFn = (childRoute, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.currentUser()) {
    return true;
  }
  
  return router.createUrlTree(['/signup']);
};

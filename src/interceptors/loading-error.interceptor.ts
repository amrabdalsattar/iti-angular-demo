import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize, catchError, throwError } from 'rxjs';
import { GlobalStateService } from '../services/global-state.service';

export const loadingErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const globalState = inject(GlobalStateService);
  globalState.setLoading(true);
  
  return next(req).pipe(
    catchError(error => {
      globalState.setError(error.message || 'An unexpected error occurred.');
      return throwError(() => error);
    }),
    finalize(() => {
      globalState.setLoading(false);
    })
  );
};

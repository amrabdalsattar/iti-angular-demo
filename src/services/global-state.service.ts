import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GlobalStateService {
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  isLoading = this.loadingSignal.asReadonly();
  errorMessage = this.errorSignal.asReadonly();

  setLoading(isLoading: boolean) {
    this.loadingSignal.set(isLoading);
  }

  setError(errorMessage: string | null) {
    this.errorSignal.set(errorMessage);
  }
}

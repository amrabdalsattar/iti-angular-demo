import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, map, Observable, switchMap, tap, throwError } from 'rxjs';
import { AuthPayload, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'http://localhost:3001/users';
  private readonly storageKey = 'iti-shop-user';

  private currentUserSignal = signal<User | null>(this.getStoredUser());
  private loadingSignal = signal(false);
  private errorSignal = signal('');

  currentUser = this.currentUserSignal.asReadonly();
  isLoading = this.loadingSignal.asReadonly();
  errorMessage = this.errorSignal.asReadonly();

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string): Observable<User> {
    this.loadingSignal.set(true);
    this.errorSignal.set('');
    const normalizedEmail = email.trim().toLowerCase();
    const encodedEmail = encodeURIComponent(normalizedEmail);

    return this.http.get<User[]>(`${this.apiUrl}?email=${encodedEmail}`).pipe(
      map(users => {
        const user = users.find(item => item.password === password);
        if (!user) {
          throw new Error('Invalid email or password.');
        }
        return user;
      }),
      tap(user => this.setCurrentUser(user)),
      catchError(error => this.handleError(error, 'Login failed. Please try again.')),
      finalize(() => this.loadingSignal.set(false))
    );
  }

  signup(payload: AuthPayload): Observable<User> {
    this.loadingSignal.set(true);
    this.errorSignal.set('');
    const normalizedPayload = {
      ...payload,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase()
    };
    const encodedEmail = encodeURIComponent(normalizedPayload.email);

    return this.http.get<User[]>(`${this.apiUrl}?email=${encodedEmail}`).pipe(
      switchMap(users => {
        if (users.length) {
          return throwError(() => new Error('This email is already registered.'));
        }
        return this.http.post<User>(this.apiUrl, normalizedPayload);
      }),
      tap(user => this.setCurrentUser(user)),
      catchError(error => this.handleError(error, 'Signup failed. Please try again.')),
      finalize(() => this.loadingSignal.set(false))
    );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  private setCurrentUser(user: User): void {
    localStorage.setItem(this.storageKey, JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  private getStoredUser(): User | null {
    const rawUser = localStorage.getItem(this.storageKey);
    return rawUser ? JSON.parse(rawUser) as User : null;
  }

  private handleError(error: unknown, fallbackMessage: string): Observable<never> {
    const message = error instanceof Error ? error.message : fallbackMessage;
    this.errorSignal.set(message);
    return throwError(() => new Error(message));
  }
}

import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';

const STORAGE_KEY = 'ecom_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private authState = signal<AuthResponse | null>(this.readStoredAuth());
  readonly currentUser = this.authState.asReadonly();

  constructor(private http: HttpClient) {}

  private readStoredAuth(): AuthResponse | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/register`, request)
      .pipe(tap(res => this.setSession(res)));
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, request)
      .pipe(tap(res => this.setSession(res)));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.authState.set(null);
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(res));
    this.authState.set(res);
  }

  getToken(): string | null {
    return this.authState()?.token ?? null;
  }

  isLoggedIn(): boolean {
    return !!this.authState();
  }

  isSeller(): boolean {
    return this.authState()?.role === 'SELLER';
  }

  isAdmin(): boolean {
    return this.authState()?.role === 'ADMIN';
  }
}

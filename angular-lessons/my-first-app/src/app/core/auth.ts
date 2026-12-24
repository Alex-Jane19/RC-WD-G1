import { inject, Injectable, isDevMode, signal } from '@angular/core';
import {
  HttpClient,
  HttpInterceptorFn,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { Router, CanActivateFn } from '@angular/router';
import { catchError, firstValueFrom, from, map, throwError } from 'rxjs';
import type { User } from './domain';
export const demo = !isDevMode() && !document.querySelector('meta[name="evergreen-api"]');
type Session = { user: User; token: string };
export function message(e: any) {
  return e?.error?.message || 'Unable to connect. Please try again.';
}
@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private router = inject(Router);
  readonly user = signal<User | null>(null);
  token = '';
  private timer?: ReturnType<typeof setTimeout>;
  private version = 0;
  async request(action: string, data: unknown = {}) {
    const version = ++this.version;
    const s = await firstValueFrom(
      this.http.request<Session | null>(
        ['profile', 'password'].includes(action) ? 'PATCH' : 'POST',
        '/api/' + action,
        { body: data },
      ),
    );
    if (version !== this.version) return;
    clearTimeout(this.timer);
    this.token = s?.token ?? '';
    const old = this.user();
    this.user.set(s?.user ?? null);
    if (action === 'refresh' && old && !s) void this.login();
    if (s && !demo) this.timer = setTimeout(() => this.restore(), 12 * 60 * 1000);
  }
  async restore() {
    try {
      await this.request('refresh');
    } catch {
      if (this.user()) this.timer = setTimeout(() => this.restore(), 30000);
    }
  }
  login() {
    return this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }
  async logout() {
    try {
      await this.request('logout');
      await this.router.navigateByUrl('/login');
    } catch {
      alert('Logout failed. Check your connection and try again.');
    }
  }
}
export const guard: CanActivateFn = (_, state) =>
  ['author', 'admin'].includes(inject(Auth).user()?.role ?? '')
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) return next(req);
  const auth = inject(Auth);
  if (demo)
    return from(import('./demo').then((m) => m.demoRequest(req.method, req.url, req.body))).pipe(
      map((body) => new HttpResponse({ body, status: 200, url: req.url })),
      catchError((e) =>
        throwError(
          () => new HttpErrorResponse({ status: e.status || 500, error: { message: e.message } }),
        ),
      ),
    );
  const token = auth.token;
  const headers: Record<string, string> = { 'X-Evergreen': '1' };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  return next(req.clone({ setHeaders: headers })).pipe(
    catchError((e) => {
      if (
        e.status === 401 &&
        token &&
        token === auth.token &&
        !['/api/login', '/api/refresh'].includes(req.url)
      ) {
        auth.token = '';
        auth.user.set(null);
        void auth.login();
      }
      return throwError(() => e);
    }),
  );
};

export const guestGuard: CanActivateFn = () =>
  inject(Auth).user() ? inject(Router).parseUrl('/profile') : true;

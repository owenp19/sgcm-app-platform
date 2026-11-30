import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
  HttpResponse,
} from '@angular/common/http';
import { Capacitor } from '@capacitor/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, finalize, shareReplay, switchMap, tap } from 'rxjs/operators';
import { AuthService, NATIVE_CLIENT_HEADER, NATIVE_CLIENT_VALUE } from '../services/auth.service';
import { ApiConfigService } from '../services/api-config.service';
import { assertSafeRedirect, evaluateDestination } from '../core/security/api-destination';

// Una sola renovación en curso: evita carreras cuando varias peticiones fallan a la vez.
let refreshInProgress: Observable<void> | null = null;

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private readonly native = Capacitor.isNativePlatform();

  constructor(
    private readonly authService: AuthService,
    private readonly apiConfig: ApiConfigService,
  ) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const policy = this.apiConfig.destinationPolicy;
    const destination = evaluateDestination(req.url, policy);

    if (!destination.allowed) {
      return throwError(() => new Error('Destino de API no autorizado'));
    }

    return next.handle(this.prepare(req, destination.isApi)).pipe(
      tap((event) => {
        if (event instanceof HttpResponse) {
          assertSafeRedirect(event.url, policy, destination.url.origin, destination.isApi);
          assertSafeRedirect(
            event.headers.get('Location'),
            policy,
            destination.url.origin,
            destination.isApi,
          );

          const csrf = event.headers.get('X-CSRF-Token');
          if (csrf) {
            sessionStorage.setItem('occre_csrf_token', csrf);
          }
        }
      }),
      catchError((error: HttpErrorResponse) => {
        assertSafeRedirect(error.url, policy, destination.url.origin, destination.isApi);

        if (error.status === 401 && !this.isAuthEndpoint(req.url)) {
          return this.refreshOnce().pipe(
            switchMap(() => next.handle(this.prepare(req, destination.isApi))),
            catchError((refreshError) => {
              void this.authService.clearLocalSession();
              return throwError(() => refreshError);
            }),
          );
        }

        if (error.status === 401) {
          void this.authService.clearLocalSession();
        }

        return throwError(() => error);
      }),
    );
  }

  private prepare(req: HttpRequest<unknown>, isApi: boolean): HttpRequest<unknown> {
    // Recursos ajenos a la API: sin credenciales, sin CSRF y sin withCredentials.
    if (!isApi) return req;

    let headers = req.headers;

    if (this.native) {
      headers = headers.set(NATIVE_CLIENT_HEADER, NATIVE_CLIENT_VALUE);
      const token = this.authService.getToken();
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
      return req.clone({ headers });
    }

    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const csrf = this.readCsrf();
      if (csrf) {
        headers = headers.set('X-CSRF-Token', csrf);
      }
    }

    return req.clone({ headers, withCredentials: true });
  }

  private refreshOnce(): Observable<void> {
    if (!refreshInProgress) {
      // Web: la cookie se rota en el navegador. Nativo: refreshSession guarda
      // el nuevo JWT en SecureStorage antes de reintentar la petición.
      refreshInProgress = this.authService.refreshSession().pipe(
        switchMap(() => of(void 0)),
        shareReplay(1),
        finalize(() => {
          refreshInProgress = null;
        }),
      );
    }

    return refreshInProgress;
  }

  private readCsrf(): string | null {
    if (typeof sessionStorage === 'undefined') return null;

    const stored = sessionStorage.getItem('occre_csrf_token');
    if (stored) return stored;

    if (typeof document === 'undefined') return null;
    const cookie = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith('occre_csrf='));

    return cookie ? decodeURIComponent(cookie.substring('occre_csrf='.length)) : null;
  }

  private isAuthEndpoint(url: string): boolean {
    return /\/auth\/(login|register|refresh|logout|forgot-password|reset-password)(\?|$)/.test(url);
  }
}

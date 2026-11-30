import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, from, of, throwError } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { OFFLINE_REPLAY_HEADER } from '../core/security/offline-policy';
import { OfflineService } from '../services/offline.service';
import { NetworkService } from '../services/network.service';

/**
 * Antes de NetworkInterceptor: gestiona la caché y la cola antes de que la
 * falta de conexión pueda bloquear la operación. Las respuestas de la cola se
 * marcan como replay para no volver a encolarse.
 */
@Injectable()
export class CacheInterceptor implements HttpInterceptor {
  constructor(
    private readonly offline: OfflineService,
    private readonly network: NetworkService,
  ) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!this.offline.isOfflineMode) {
      return next.handle(req);
    }

    const replay = req.headers.has(OFFLINE_REPLAY_HEADER);
    const isRead = req.method === 'GET' || req.method === 'HEAD';

    if (isRead) {
      return this.handleRead(req, next);
    }

    if (!this.network.isOnline() && !replay) {
      return from(this.offline.queueRequest(req.method, req.urlWithParams, req.body)).pipe(
        switchMap((queued) => throwError(() => new Error(
          queued
            ? 'Operación encolada. Se sincronizará automáticamente.'
            : 'Operación no disponible sin conexión.',
        ))),
      );
    }

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (!replay && (error.status === 0 || error.status === 503)) {
          return from(this.offline.queueRequest(req.method, req.urlWithParams, req.body)).pipe(
            switchMap(() => throwError(() => error)),
          );
        }
        return throwError(() => error);
      }),
    );
  }

  private handleRead(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const url = req.urlWithParams;

    if (!this.network.isOnline()) {
      return from(this.offline.getCachedResponse<unknown>(url)).pipe(
        switchMap((cached) => cached === null
          ? throwError(() => new Error('Sin conexión y sin datos en caché'))
          : of(new HttpResponse({ body: cached, status: 200, statusText: 'OK (offline cache)', url }))),
      );
    }

    return next.handle(req).pipe(
      tap((event) => {
        if (event instanceof HttpResponse && event.body !== null && event.body !== undefined) {
          void this.offline.cacheResponse(url, event.body);
        }
      }),
      catchError((error: HttpErrorResponse) => from(this.offline.getCachedResponse<unknown>(url)).pipe(
        switchMap((cached) => cached === null
          ? throwError(() => error)
          : of(new HttpResponse({ body: cached, status: 200, statusText: 'OK (offline cache)', url }))),
      )),
    );
  }
}

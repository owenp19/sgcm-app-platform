import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { OFFLINE_REPLAY_HEADER } from '../core/security/offline-policy';
import { NetworkService } from '../services/network.service';

/** Red de seguridad: impide enviar escrituras sin conexión si la caché no las gestionó. */
@Injectable()
export class NetworkInterceptor implements HttpInterceptor {
  constructor(private readonly networkService: NetworkService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (req.headers.has(OFFLINE_REPLAY_HEADER)) {
      return next.handle(req);
    }

    if (!this.networkService.isOnline() && req.method !== 'GET' && req.method !== 'HEAD') {
      return throwError(() => new Error('Sin conexión. La operación no fue enviada.'));
    }

    return next.handle(req);
  }
}

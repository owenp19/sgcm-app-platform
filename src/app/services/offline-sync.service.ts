import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { OFFLINE_REPLAY_HEADER } from '../core/security/offline-policy';
import { OfflineService } from './offline.service';

/**
 * Reprocesa la cola offline a través de HttpClient. Esto garantiza que se
 * apliquen los mismos interceptores de autenticación, autorización y CSRF que
 * a cualquier otra petición; nunca se usa fetch() directo.
 */
@Injectable({ providedIn: 'root' })
export class OfflineSyncService {
  private syncing = false;

  constructor(
    private readonly http: HttpClient,
    private readonly offline: OfflineService,
  ) {}

  async syncQueue(): Promise<void> {
    // Un único ciclo de sincronización: evita duplicar peticiones cuando
    // llegan varios eventos de reconexión o se reintenta manualmente.
    if (this.syncing) return;
    this.syncing = true;

    try {
      const queue = await this.offline.getQueue();
      const completed: string[] = [];

      for (const item of queue) {
        try {
          await firstValueFrom(
            this.http.request(item.method, item.url, {
              body: item.body,
              headers: new HttpHeaders({
                [OFFLINE_REPLAY_HEADER]: '1',
                'X-Skip-Error-Toast': 'true',
              }),
            }),
          );
          completed.push(item.id);
        } catch (error: unknown) {
          const status = (error as { status?: number })?.status ?? 0;
          // No se descarta nada: ante error de red, autenticación o servidor
          // se detiene el ciclo y la cola queda intacta para un reintento.
          if (status === 0 || status === 401 || status === 403 || status >= 500) {
            break;
          }
          break;
        }
      }

      await this.offline.removeQueueItems(completed);
    } finally {
      this.syncing = false;
    }
  }
}

import { Injectable } from '@angular/core';
import { Subscription } from 'rxjs';
import { NetworkService } from './network.service';
import { OfflineService } from './offline.service';
import { OfflineSyncService } from './offline-sync.service';

/**
 * Único punto que reacciona a cambios de conectividad. Mantiene separadas las
 * responsabilidades: NetworkService solo informa del estado, OfflineService
 * solo almacena y OfflineSyncService ejecuta la cola.
 */
@Injectable({ providedIn: 'root' })
export class ConnectivityWatcherService {
  private subscription: Subscription | null = null;

  constructor(
    private readonly network: NetworkService,
    private readonly offline: OfflineService,
    private readonly offlineSync: OfflineSyncService,
  ) {}

  start(): void {
    if (this.subscription) return;

    this.subscription = this.network.isConnected$.subscribe((connected) => {
      this.offline.setOnline(connected);
      if (connected) {
        void this.offlineSync.syncQueue();
      }
    });
  }
}

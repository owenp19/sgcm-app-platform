import { Injectable } from '@angular/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Únicamente informa del estado de la red. La sincronización de la cola la
 * gestiona ConnectivityWatcherService para evitar dependencias circulares con
 * los interceptores.
 */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  private isConnectedSubject = new BehaviorSubject<boolean>(false);
  public isConnected$: Observable<boolean> = this.isConnectedSubject.asObservable();
  private connectionType = 'unknown';
  private initialized = false;

  constructor() {
    void this.initializeNetworkListener();
  }

  private async initializeNetworkListener(): Promise<void> {
    try {
      const status = await Network.getStatus();
      this.isConnectedSubject.next(status.connected);
      this.connectionType = status.connectionType;
      this.initialized = true;

      await Network.addListener('networkStatusChange', (status) => {
        this.isConnectedSubject.next(status.connected);
        this.connectionType = status.connectionType;
      });
    } catch {
      this.isConnectedSubject.next(true);
      this.initialized = true;
    }
  }

  isOnline(): boolean {
    return this.isConnectedSubject.value;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getConnectionType(): string {
    return this.connectionType;
  }
}

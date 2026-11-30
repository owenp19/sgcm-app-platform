import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject, Observable } from 'rxjs';
import { SecureStorageService } from './secure-storage.service';
import {
  dedupeKey,
  identityOf,
  isPrivateCacheable,
  isPublicCacheable,
  isQueueable,
  privateCacheKey,
  privateCachePrefix,
  publicCacheKey,
  quarantineKey,
  queueKey,
} from '../core/security/offline-policy';

export interface QueuedRequest {
  id: string;
  method: string;
  url: string;
  body?: unknown;
  timestamp: number;
  dedupe: string;
}

const MODE_KEY = 'occre_offline_mode';
const CACHE_TTL = 10 * 60 * 1000;

/**
 * Almacenamiento offline aislado por identidad.
 *
 * - Las claves públicas son globales y solo admiten endpoints autorizados.
 * - Las claves privadas incluyen el identificador del usuario: dos cuentas en
 *   el mismo dispositivo nunca comparten datos.
 * - La cola nunca contiene credenciales ni operaciones sensibles; solo se
 *   replaya mediante HttpClient, nunca mediante fetch().
 */
@Injectable({ providedIn: 'root' })
export class OfflineService {
  private _isOfflineMode = false;
  private _queueCount = new BehaviorSubject<number>(0);
  private _quarantinedCount = new BehaviorSubject<number>(0);
  private _isOnline = true;

  readonly queueCount$: Observable<number> = this._queueCount.asObservable();
  readonly quarantinedCount$: Observable<number> = this._quarantinedCount.asObservable();

  constructor(private readonly secureStorage: SecureStorageService) {
    void this.loadOfflineMode();
    void this.refreshQueueCount();
  }

  private async loadOfflineMode(): Promise<void> {
    try {
      const { value } = await Preferences.get({ key: MODE_KEY });
      this._isOfflineMode = value === 'true';
    } catch {
      this._isOfflineMode = false;
    }
  }

  get isOfflineMode(): boolean {
    return this._isOfflineMode;
  }

  get isOnline(): boolean {
    return this._isOnline;
  }

  setOfflineMode(enabled: boolean): void {
    this._isOfflineMode = enabled;
    void Preferences.set({ key: MODE_KEY, value: String(enabled) });
  }

  setOnline(status: boolean): void {
    this._isOnline = status;
  }

  private async identity(): Promise<string | null> {
    await this.secureStorage.ready;
    const json = this.secureStorage.getUserJson();
    if (!json) return null;
    try {
      return identityOf(JSON.parse(json) as { id?: number | string });
    } catch {
      return null;
    }
  }

  async cacheResponse(url: string, data: unknown): Promise<void> {
    if (!this._isOfflineMode) return;

    const isPublic = isPublicCacheable(url);
    if (!isPublic && !isPrivateCacheable(url)) return;

    const key = isPublic
      ? publicCacheKey(url)
      : privateCacheKey(await this.identity(), url);
    if (!key) return;

    await Preferences.set({ key, value: JSON.stringify({ data, timestamp: Date.now() }) });
  }

  async getCachedResponse<T>(url: string): Promise<T | null> {
    if (!this._isOfflineMode) return null;

    const isPublic = isPublicCacheable(url);
    if (!isPublic && !isPrivateCacheable(url)) return null;

    const key = isPublic
      ? publicCacheKey(url)
      : privateCacheKey(await this.identity(), url);
    if (!key) return null;

    try {
      const { value } = await Preferences.get({ key });
      if (!value) return null;
      const entry = JSON.parse(value) as { data: T; timestamp: number };
      if (Date.now() - entry.timestamp > CACHE_TTL) {
        await Preferences.remove({ key });
        return null;
      }
      return entry.data;
    } catch {
      return null;
    }
  }

  /**
   * Encola únicamente operaciones idempotentes autorizadas. Devuelve false si
   * la operación no es apta o si ya estaba en cola (evita duplicados).
   */
  async queueRequest(method: string, url: string, body?: unknown): Promise<boolean> {
    if (!isQueueable(method, url)) return false;

    const identity = await this.identity();
    if (!identity) return false;

    const queue = await this.getQueue();
    const dedupe = dedupeKey(method, url, body);
    if (queue.some((item) => item.dedupe === dedupe)) return false;

    queue.push({
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 10)}`,
      method: method.toUpperCase(),
      url,
      body,
      timestamp: Date.now(),
      dedupe,
    });

    await Preferences.set({ key: queueKey(identity), value: JSON.stringify(queue) });
    this._queueCount.next(queue.length);
    return true;
  }

  async getQueue(): Promise<QueuedRequest[]> {
    const identity = await this.identity();
    if (!identity) return [];

    try {
      const { value } = await Preferences.get({ key: queueKey(identity) });
      const queue: QueuedRequest[] = value ? JSON.parse(value) : [];
      return queue.filter((item) => item && typeof item.url === 'string' && typeof item.method === 'string');
    } catch {
      return [];
    }
  }

  async removeQueueItems(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const identity = await this.identity();
    if (!identity) return;

    const queue = await this.getQueue();
    const pending = queue.filter((item) => !ids.includes(item.id));
    const key = queueKey(identity);

    if (pending.length > 0) {
      await Preferences.set({ key, value: JSON.stringify(pending) });
    } else {
      await Preferences.remove({ key });
    }
    this._queueCount.next(pending.length);
  }

  private async refreshQueueCount(): Promise<void> {
    this._queueCount.next((await this.getQueue()).length);
  }

  /**
   * Aísla los datos privados al cerrar sesión, expirar la sesión, detectar una
   * sesión inválida o cambiar de cuenta.
   *
   * La caché privada se elimina. La cola NO se borra: se traslada a una clave
   * de cuarentena asociada al usuario para no perder operaciones pendientes
   * ni replayarlas bajo otra identidad.
   */
  async quarantinePrivateData(identityOverride?: string | null): Promise<number> {
    await this.secureStorage.ready;
    const identity = identityOverride === undefined ? await this.identity() : identityOverride;
    if (!identity) return 0;

    const { keys } = await Preferences.keys();
    const prefix = privateCachePrefix(identity);
    for (const key of keys) {
      if (key.startsWith(prefix)) {
        await Preferences.remove({ key });
      }
    }

    const activeKey = queueKey(identity);
    const { value } = await Preferences.get({ key: activeKey });
    let quarantined = 0;
    if (value) {
      try {
        const queue: QueuedRequest[] = JSON.parse(value);
        quarantined = Array.isArray(queue) ? queue.length : 0;
      } catch {
        quarantined = 0;
      }
      await Preferences.set({ key: quarantineKey(identity), value });
      await Preferences.remove({ key: activeKey });
    }

    this._queueCount.next(0);
    this._quarantinedCount.next(quarantined);
    if (quarantined > 0) {
      console.warn(
        `Se conservaron ${quarantined} operación(es) pendiente(s) en cuarentena para ${identity}. ` +
        'Requiere autenticación con la misma cuenta para sincronizarlas.',
      );
    }

    return quarantined;
  }

  /** Alias conservado para llamadores existentes. */
  async clearCache(): Promise<void> {
    await this.quarantinePrivateData();
  }
}

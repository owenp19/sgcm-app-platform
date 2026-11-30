import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { environment } from '../../environments/environment';
import {
  ApiDestinationPolicy,
  validateConfiguredApiUrl,
} from '../core/security/api-destination';

export const SERVER_URL_KEY = 'occre_server_url';

/**
 * Permite cambiar la URL del backend en tiempo de ejecución sin recompilar.
 * La URL guardada (Ajustes > Servidor) tiene prioridad sobre la del environment.
 */
@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  private baseUrl = environment.apiUrl;

  get destinationPolicy(): ApiDestinationPolicy {
    return {
      production: environment.production,
      configuredApiUrl: environment.apiUrl,
      // En nativo el esquema puede ser capacitor://; se usa un origen HTTPS
      // ficticio solo para resolver rutas relativas, nunca para reescribirlas.
      appOrigin: this.appOrigin(),
      customApiUrl: this.baseUrl !== environment.apiUrl ? this.baseUrl : null,
    };
  }

  /** Carga la URL guardada antes del bootstrap de la app. */
  async load(): Promise<void> {
    if (environment.production) return;

    const { value } = await Preferences.get({ key: SERVER_URL_KEY });
    if (!value) return;

    try {
      this.baseUrl = validateConfiguredApiUrl(value, this.destinationPolicy);
    } catch {
      // Configuración inválida o externa: se ignora, nunca se usa.
    }
  }

  getApiUrl(): string {
    return this.baseUrl;
  }

  async setApiUrl(url: string): Promise<void> {
    const validated = validateConfiguredApiUrl(url, this.destinationPolicy);
    this.baseUrl = validated;
    await Preferences.set({ key: SERVER_URL_KEY, value: validated });
  }

  async resetToDefault(): Promise<void> {
    this.baseUrl = environment.apiUrl;
    await Preferences.remove({ key: SERVER_URL_KEY });
  }

  /** Apunta a la URL del environment sin borrar la preferencia guardada. */
  useDefault(): void {
    this.baseUrl = environment.apiUrl;
  }

  /** Vuelve a cargar la URL guardada en preferencias (si existe). */
  async reload(): Promise<void> {
    this.baseUrl = environment.apiUrl;
    await this.load();
  }

  get isCustom(): boolean {
    return this.baseUrl !== environment.apiUrl;
  }

  private appOrigin(): string | undefined {
    if (typeof location === 'undefined') return undefined;
    if (/^https?:\/\//i.test(location.origin)) return location.origin;
    return 'https://app.local';
  }
}

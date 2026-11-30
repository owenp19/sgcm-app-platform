import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

/**
 * Web/PWA: la sesión vive en una cookie HttpOnly; aquí solo se conserva un
 * marcador de tab no sensible y el perfil en memoria.
 * Nativo: el token y el perfil se guardan en Keychain/Keystore.
 */
@Injectable({ providedIn: 'root' })
export class SecureStorageService {
  private readonly TOKEN_KEY = 'occre_token';
  private readonly USER_KEY = 'occre_user';
  private readonly SESSION_MARKER = 'occre_session_active';
  private readonly BIOMETRIC_KEY = 'occre_biometric_enabled';
  private readonly native = Capacitor.isNativePlatform();

  private cachedToken: string | null = null;
  private cachedUserJson: string | null = null;

  readonly ready: Promise<void>;

  constructor() {
    this.ready = this.loadNativeSession();
  }

  private async loadNativeSession(): Promise<void> {
    if (!this.native) return;

    try {
      const [token, user] = await Promise.all([
        SecureStorage.getItem(this.TOKEN_KEY),
        SecureStorage.getItem(this.USER_KEY),
      ]);
      this.cachedToken = token;
      this.cachedUserJson = user;
    } catch {
      this.cachedToken = null;
      this.cachedUserJson = null;
    }
  }

  getToken(): string | null {
    return this.native ? this.cachedToken : null;
  }

  getUserJson(): string | null {
    return this.cachedUserJson;
  }

  isWebSessionActive(): boolean {
    return !this.native && sessionStorage.getItem(this.SESSION_MARKER) === '1';
  }

  async saveToken(token: string): Promise<void> {
    if (!this.native) return;
    this.cachedToken = token;
    await SecureStorage.setItem(this.TOKEN_KEY, token);
  }

  async saveUserJson(json: string): Promise<void> {
    this.cachedUserJson = json;
    if (this.native) {
      await SecureStorage.setItem(this.USER_KEY, json);
    }
  }

  markWebSessionActive(): void {
    if (!this.native) {
      sessionStorage.setItem(this.SESSION_MARKER, '1');
    }
  }

  async clearSession(): Promise<void> {
    this.cachedToken = null;
    this.cachedUserJson = null;
    sessionStorage.removeItem(this.SESSION_MARKER);
    sessionStorage.removeItem('occre_csrf_token');

    if (this.native) {
      await Promise.all([
        SecureStorage.removeItem(this.TOKEN_KEY),
        SecureStorage.removeItem(this.USER_KEY),
      ]);
    }
  }

  /** Migrate legacy plaintext values once, then remove them. */
  async purgeLegacyStorage(): Promise<void> {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    if (this.native) {
      await Preferences.remove({ key: this.TOKEN_KEY });
      await Preferences.remove({ key: this.USER_KEY });
    }
  }

  async isBiometricEnabled(): Promise<boolean> {
    const { value } = await Preferences.get({ key: this.BIOMETRIC_KEY });
    return value === 'true';
  }

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await Preferences.set({ key: this.BIOMETRIC_KEY, value: String(enabled) });
  }
}

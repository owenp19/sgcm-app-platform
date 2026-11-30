import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { SecureStorageService } from './secure-storage.service';
import { OfflineService } from './offline.service';
import { identityOf } from '../core/security/offline-policy';
import { ApiConfigService } from './api-config.service';
import { firstValueFrom } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

export const NATIVE_CLIENT_HEADER = 'X-OCCRE-Client';
export const NATIVE_CLIENT_VALUE = 'native';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  documentType?: string;
  documentNumber?: string;
  photoUrl?: string;
  roles?: string[];
}

interface AuthResponse {
  message: string;
  token?: string; // Solo cliente nativo; la web usa cookie HttpOnly.
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private get apiUrl(): string {
    return `${this.apiConfig.getApiUrl()}/auth`;
  }
  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly secureStorage: SecureStorageService,
    private readonly offline: OfflineService,
    private readonly apiConfig: ApiConfigService,
  ) {
    void this.secureStorage.purgeLegacyStorage();
  }

  getToken(): string | null {
    return this.secureStorage.getToken();
  }

  getUser(): User | null {
    const json = this.secureStorage.getUserJson();
    return json ? JSON.parse(json) : null;
  }

  getInitials(): string {
    const user = this.getUser();
    if (!user) return 'US';
    const first = user.firstName.trim().charAt(0) || '';
    const last = user.lastName.trim().charAt(0) || '';
    return `${first}${last}`.toUpperCase();
  }

  isAuthenticated(): boolean {
    if (!Capacitor.isNativePlatform()) {
      // La autoridad es la cookie HttpOnly; este marcador solo controla la UI.
      return this.secureStorage.isWebSessionActive();
    }

    const token = this.secureStorage.getToken();
    if (!token || this.isTokenExpired(token)) {
      void this.clearLocalSession();
      return false;
    }

    return true;
  }

  async restoreSession(): Promise<void> {
    await this.secureStorage.ready;

    if (Capacitor.isNativePlatform()) {
      if (!this.secureStorage.getToken()) return;
    } else if (!this.secureStorage.isWebSessionActive()) {
      return;
    }

    try {
      const profile = await firstValueFrom(this.getProfile());
      await this.secureStorage.saveUserJson(JSON.stringify(profile.user));
    } catch {
      await this.clearLocalSession();
    }
  }

  private isTokenExpired(token: string): boolean {
    const parts = token.split('.');
    if (parts.length < 2) return true;

    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
      const payload = JSON.parse(atob(padded)) as { exp?: number };

      return typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  hasRole(role: string): boolean {
    return this.getUser()?.roles?.includes(role) ?? false;
  }

  hasAnyRole(...roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }, {
      headers: { 'X-Skip-Error-Toast': 'true' },
    });
  }

  register(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    documentType?: string;
    documentNumber?: string;
    phone?: string;
  }) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data);
  }

  async saveSession(user: User, token?: string | null): Promise<void> {
    await this.secureStorage.ready;

    const previousUser = this.getUser();
    const previousIdentity = identityOf(previousUser);
    const nextIdentity = identityOf(user);
    if (previousIdentity && previousIdentity !== nextIdentity) {
      // Cambio de cuenta: los datos privados de la identidad anterior quedan
      // aislados antes de asociar cualquier caché al nuevo usuario.
      await this.offline.quarantinePrivateData(previousIdentity);
    }

    if (Capacitor.isNativePlatform()) {
      if (!token) {
        throw new Error('La sesión nativa requiere un token JWT');
      }
      await this.secureStorage.saveToken(token);
    } else {
      this.secureStorage.markWebSessionActive();
    }

    await this.secureStorage.saveUserJson(JSON.stringify(user));
  }

  refreshSession() {
    return this.http.post<{ token?: string }>(`${this.apiUrl}/refresh`, {}).pipe(
      switchMap(async (response) => {
        if (Capacitor.isNativePlatform()) {
          if (!response.token) {
            throw new Error('Renovación nativa sin token JWT');
          }
          await this.secureStorage.saveToken(response.token);
        }
        return response;
      }),
    );
  }

  async clearLocalSession(): Promise<void> {
    // Cierre de sesión, expiración, sesión inválida o revocación: se aísla la
    // caché privada y se pone en cuarentena la cola sin borrar operaciones.
    await this.offline.quarantinePrivateData();
    await this.secureStorage.clearSession();
  }

  getProfile() {
    return this.http.get<{ user: User }>(`${this.apiUrl}/profile`);
  }

  updateProfile(data: {
    firstName: string;
    lastName: string;
    documentType?: string;
    documentNumber?: string;
    phone?: string;
  }) {
    return this.http.put<{ message: string; user: User }>(`${this.apiUrl}/profile`, data);
  }

  updatePhoto(photoUrl: string) {
    return this.http.put<{ message: string; photoUrl: string }>(`${this.apiUrl}/photo`, { photoUrl });
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>(`${this.apiUrl}/forgot-password`, { email }, {
      headers: { 'X-Skip-Error-Toast': 'true' },
    });
  }

  resetPassword(token: string, password: string) {
    return this.http.post<{ message: string }>(`${this.apiUrl}/reset-password`, { token, password }, {
      headers: { 'X-Skip-Error-Toast': 'true' },
    }).pipe(tap(() => { void this.clearLocalSession(); }));
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.http.put<{ message: string }>(`${this.apiUrl}/change-password`, { currentPassword, newPassword })
      .pipe(tap(() => { void this.clearLocalSession(); }));
  }

  changeEmail(newEmail: string, currentPassword: string) {
    return this.http.put<{ message: string; email: string }>(`${this.apiUrl}/change-email`, { newEmail, currentPassword });
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${this.apiUrl}/logout`, {}));
    } catch {
      // La sesión ya estaba revocada: se cierra localmente de todos modos.
    }
    await this.clearLocalSession();
    await this.router.navigate(['/login']);
  }

  getBiometricPreference() {
    return this.http.get<{ biometricEnabled: boolean }>(`${this.apiUrl}/biometric-preference`);
  }

  setBiometricPreference(enabled: boolean) {
    return this.http.put<{ message: string; biometricEnabled: boolean }>(`${this.apiUrl}/biometric-preference`, { enabled });
  }
}

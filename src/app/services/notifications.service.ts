import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiConfigService } from './api-config.service';

export interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  date: string;
  read: boolean;
  type: 'success' | 'info' | 'alert';
}

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private get apiUrl(): string {
    return `${this.apiConfig.getApiUrl()}/notifications`;
  }

  constructor(
    private readonly http: HttpClient,
    private readonly apiConfig: ApiConfigService,
  ) {}

  getAll() {
    return this.http.get<{ notifications: NotificationItem[] }>(this.apiUrl, {
    });
  }

  getUnreadCount() {
    return this.http.get<{ count: number }>(`${this.apiUrl}/unread-count`, {
    });
  }

  markAsRead(id: string) {
    return this.http.patch<{ message: string }>(
      `${this.apiUrl}/${id}/read`,
      {},
      {},
    );
  }

  markAllAsRead() {
    return this.http.patch<{ message: string }>(
      `${this.apiUrl}/read-all`,
      {},
      {},
    );
  }

  clearAll() {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/clear-all`,
      {},
    );
  }

  seed() {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/seed`,
      {},
      {},
    );
  }
}

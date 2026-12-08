import { Injectable, signal } from '@angular/core';

/**
 * Tiny app-wide "flash message" service. A form sets a success message before
 * navigating away; the App shell displays it (see app.html).
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly message = signal<string | null>(null);

  success(text: string): void {
    this.message.set(text);
  }

  clear(): void {
    this.message.set(null);
  }
}

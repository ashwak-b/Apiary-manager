import { NgClass } from '@angular/common';
import {
  Component, EventEmitter, Input, OnChanges, OnDestroy, Output,
} from '@angular/core';

/**
 * Reusable message box (child component).
 *  - @Input  message / type / autoDismissMs : data passed by the parent
 *  - @Output dismissed                      : tells the parent the user closed the message
 */
@Component({
  selector: 'app-alert',
  imports: [NgClass],
  template: `
    @if (message) {
      <div class="alert" [ngClass]="'alert-' + type" role="alert">
        <span>{{ message }}</span>
        <button type="button" class="alert-close" (click)="close()" aria-label="Close">×</button>
      </div>
    }
  `,
})
export class Alert implements OnChanges, OnDestroy {
  @Input() message: string | null = null;
  @Input() type: 'error' | 'success' | 'info' = 'error';
  /** If > 0, the alert closes itself after this delay (used for success messages). */
  @Input() autoDismissMs = 0;
  @Output() dismissed = new EventEmitter<void>();

  private timer: ReturnType<typeof setTimeout> | null = null;

  /** ngOnChanges: every time the parent sends a NEW message, (re)start the auto-dismiss timer. */
  ngOnChanges(): void {
    this.clearTimer();
    if (this.message && this.autoDismissMs > 0) {
      this.timer = setTimeout(() => this.close(), this.autoDismissMs);
    }
  }

  close(): void {
    this.clearTimer();
    this.dismissed.emit();
  }

  /** ngOnDestroy: cancel a pending timer so it never fires on a destroyed component. */
  ngOnDestroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

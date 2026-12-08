import { NgClass } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';

/**
 * Coloured badge for HiveStatus and HealthLevel values.
 * @Input value comes from the parent; ngOnChanges recomputes the CSS class only
 * when that value changes (instead of recalculating it on every change-detection run).
 */
@Component({
  selector: 'app-status-badge',
  imports: [NgClass, EnumLabelPipe],
  template: `<span class="badge" [ngClass]="cssClass">{{ value | enumLabel }}</span>`,
})
export class StatusBadge implements OnChanges {
  @Input({ required: true }) value: string | null | undefined = null;

  cssClass = 'badge-neutral';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value']) {
      this.cssClass = this.toCssClass(this.value);
    }
  }

  private toCssClass(value: string | null | undefined): string {
    switch (value) {
      case 'ACTIVE':
      case 'GOOD':
        return 'badge-good';
      case 'WEAK':
      case 'FAIR':
        return 'badge-warn';
      case 'QUEENLESS':
        return 'badge-alert';
      case 'DEAD':
      case 'POOR':
        return 'badge-bad';
      default:
        return 'badge-neutral';
    }
  }
}

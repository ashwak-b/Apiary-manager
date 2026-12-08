import { DecimalPipe } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Harvest } from '../../../model/harvest';
import { WeightPipe } from '../../../pipe/weight.pipe';

/**
 * Child component: statistics about the harvests passed by the parent.
 * ngOnChanges recalculates the totals ONLY when the parent passes a new array
 * (after loading, filtering or deleting), not on every change-detection cycle.
 */
@Component({
  selector: 'app-harvest-summary',
  imports: [DecimalPipe, WeightPipe],
  template: `
    <div class="stats">
      <div class="stat"><span class="stat-value">{{ count }}</span><span class="stat-label">{{ title }}</span></div>
      <div class="stat"><span class="stat-value">{{ totalKg | weight }}</span><span class="stat-label">Total honey</span></div>
      <div class="stat"><span class="stat-value">{{ averageKg | number: '1.1-1' }} kg</span><span class="stat-label">Average / harvest</span></div>
      <div class="stat"><span class="stat-value">{{ topHoneyType }}</span><span class="stat-label">Main honey type</span></div>
    </div>
  `,
})
export class HarvestSummary implements OnChanges {
  @Input({ required: true }) harvests: Harvest[] = [];
  @Input() title = 'Harvests';

  count = 0;
  totalKg = 0;
  averageKg = 0;
  topHoneyType = '—';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['harvests']) {
      this.computeStats();
    }
  }

  private computeStats(): void {
    const list = this.harvests ?? [];
    this.count = list.length;
    this.totalKg = list.reduce((sum, h) => sum + (h.quantityKg ?? 0), 0);
    this.averageKg = this.count ? this.totalKg / this.count : 0;

    const byType = new Map<string, number>();
    for (const h of list) {
      if (h.honeyType) {
        byType.set(h.honeyType, (byType.get(h.honeyType) ?? 0) + h.quantityKg);
      }
    }
    let best = '—';
    let bestKg = -1;
    byType.forEach((kg, type) => {
      if (kg > bestKg) { best = type; bestKg = kg; }
    });
    this.topHoneyType = best;
  }
}

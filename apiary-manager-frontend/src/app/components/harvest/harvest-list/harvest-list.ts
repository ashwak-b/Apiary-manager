import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Harvest } from '../../../model/harvest';
import { WeightPipe } from '../../../pipe/weight.pipe';
import { ApiError } from '../../../service/api-error';
import { HarvestService } from '../../../service/harvest.service';
import { NotificationService } from '../../../service/notification.service';
import { todayIso } from '../../../validator/form-utils';
import { Alert } from '../../shared/alert/alert';
import { HarvestSummary } from '../harvest-summary/harvest-summary';

@Component({
  selector: 'app-harvest-list',
  imports: [FormsModule, RouterLink, DatePipe, WeightPipe, Alert, HarvestSummary],
  templateUrl: './harvest-list.html',
})
export class HarvestList implements OnInit {
  private readonly service = inject(HarvestService);
  private readonly notify = inject(NotificationService);

  readonly harvests = signal<Harvest[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);
  readonly periodActive = signal(false);

  /** two-way bound period filter -> custom backend query GET /api/harvests/between */
  start = `${new Date().getFullYear()}-01-01`;
  end = todayIso();

  /** ngOnInit: initial load (all harvests). */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.fetch(false);
  }

  applyPeriod(): void {
    if (!this.start || !this.end) {
      this.error.set('Please choose both a start and an end date.');
      return;
    }
    if (this.start > this.end) {
      this.error.set('The start date must be before the end date.');
      return;
    }
    this.fetch(true);
  }

  resetPeriod(): void {
    this.fetch(false);
  }

  private fetch(byPeriod: boolean): void {
    this.loading.set(true);
    this.error.set(null);
    const request$ = byPeriod ? this.service.getBetween(this.start, this.end) : this.service.getAll();
    request$.subscribe({
      next: (data) => {
        this.harvests.set([...data].sort((a, b) => b.harvestDate.localeCompare(a.harvestDate)));
        this.periodActive.set(byPeriod);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  remove(h: Harvest): void {
    if (!confirm(`Delete the harvest of ${h.quantityKg} kg (hive ${h.hive.code})?`)) {
      return;
    }
    this.deletingId.set(h.id!);
    this.error.set(null);
    this.service.delete(h.id!).subscribe({
      next: () => {
        // new array reference -> HarvestSummary.ngOnChanges recalculates the totals
        this.harvests.update((list) => list.filter((x) => x.id !== h.id));
        this.deletingId.set(null);
        this.notify.success('Harvest deleted.');
      },
      error: (e: ApiError) => {
        this.deletingId.set(null);
        this.error.set(e.message);
        if (e.notFound) {
          this.load();
        }
      },
    });
  }
}

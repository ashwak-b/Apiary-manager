import { DatePipe, NgStyle } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HEALTH_LEVELS, HealthLevel, Inspection } from '../../../model/inspection';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { InspectionService } from '../../../service/inspection.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';
import { StatusBadge } from '../../shared/status-badge/status-badge';

@Component({
  selector: 'app-inspection-list',
  imports: [FormsModule, RouterLink, DatePipe, NgStyle, EnumLabelPipe, Alert, StatusBadge],
  templateUrl: './inspection-list.html',
})
export class InspectionList implements OnInit {
  private readonly service = inject(InspectionService);
  private readonly notify = inject(NotificationService);

  readonly levels = HEALTH_LEVELS;
  readonly inspections = signal<Inspection[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);

  search = '';
  health: HealthLevel | '' = '';

  /** ngOnInit: initial load. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getAll().subscribe({
      next: (data) => {
        // most recent inspections first
        this.inspections.set([...data].sort((a, b) => b.inspectionDate.localeCompare(a.inspectionDate)));
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  filtered(): Inspection[] {
    const q = this.search.trim().toLowerCase();
    return this.inspections().filter(
      (i) =>
        (!q || i.hive?.code.toLowerCase().includes(q) || (i.notes ?? '').toLowerCase().includes(q)) &&
        (!this.health || i.healthLevel === this.health),
    );
  }

  remove(i: Inspection): void {
    if (!confirm(`Delete the inspection of ${i.inspectionDate} (hive ${i.hive.code})?`)) {
      return;
    }
    this.deletingId.set(i.id!);
    this.error.set(null);
    this.service.delete(i.id!).subscribe({
      next: () => {
        this.inspections.update((list) => list.filter((x) => x.id !== i.id));
        this.deletingId.set(null);
        this.notify.success('Inspection deleted.');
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

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HIVE_STATUSES, Hive, HiveStatus } from '../../../model/hive';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { HiveService } from '../../../service/hive.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';
import { HiveCard } from '../hive-card/hive-card';

/**
 * PARENT component: owns the list of hives and renders one <app-hive-card> CHILD per hive.
 *  - passes data down with property binding  [hive]="h" [selected]="..." [busy]="..."
 *  - receives events from the child          (selectedChange)="select($event)" (deleteRequested)="remove($event)"
 */
@Component({
  selector: 'app-hive-list',
  imports: [FormsModule, RouterLink, EnumLabelPipe, Alert, HiveCard],
  templateUrl: './hive-list.html',
})
export class HiveList implements OnInit {
  private readonly service = inject(HiveService);
  private readonly notify = inject(NotificationService);

  readonly statuses = HIVE_STATUSES;
  readonly hives = signal<Hive[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);
  readonly selected = signal<Hive | null>(null);

  search = '';
  /** status filter -> custom backend query GET /api/hives/status/{status} */
  status: HiveStatus | '' = '';

  /** ngOnInit: load the hives when the page opens. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const request$ = this.status ? this.service.getByStatus(this.status) : this.service.getAll();
    request$.subscribe({
      next: (data) => {
        this.hives.set(data);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.hives.set([]);
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  filtered(): Hive[] {
    const q = this.search.trim().toLowerCase();
    return q
      ? this.hives().filter(
          (h) => h.code.toLowerCase().includes(q) || h.apiary?.name.toLowerCase().includes(q),
        )
      : this.hives();
  }

  /** Handler of the child's (selectedChange) event: click again to unselect. */
  select(hive: Hive): void {
    this.selected.set(this.selected()?.id === hive.id ? null : hive);
  }

  /** Handler of the child's (deleteRequested) event. */
  remove(hive: Hive): void {
    if (!confirm(`Delete hive "${hive.code}"?`)) {
      return;
    }
    this.deletingId.set(hive.id!);
    this.error.set(null);
    this.service.delete(hive.id!).subscribe({
      next: () => {
        this.hives.update((list) => list.filter((h) => h.id !== hive.id));
        if (this.selected()?.id === hive.id) this.selected.set(null);
        this.deletingId.set(null);
        this.notify.success(`Hive "${hive.code}" deleted.`);
      },
      error: (e: ApiError) => {
        this.deletingId.set(null);
        this.error.set(
          e.status === 409
            ? `Cannot delete "${hive.code}": it still has inspections or harvests.`
            : e.message,
        );
        if (e.notFound) {
          this.load();
        }
      },
    });
  }
}

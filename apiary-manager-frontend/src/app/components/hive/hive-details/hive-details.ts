import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { Harvest } from '../../../model/harvest';
import { Hive } from '../../../model/hive';
import { Inspection } from '../../../model/inspection';
import { WeightPipe } from '../../../pipe/weight.pipe';
import { ApiError } from '../../../service/api-error';
import { HarvestService } from '../../../service/harvest.service';
import { HiveService } from '../../../service/hive.service';
import { InspectionService } from '../../../service/inspection.service';
import { NotificationService } from '../../../service/notification.service';
import { HarvestSummary } from '../../harvest/harvest-summary/harvest-summary';
import { Alert } from '../../shared/alert/alert';
import { StatusBadge } from '../../shared/status-badge/status-badge';

@Component({
  selector: 'app-hive-details',
  imports: [RouterLink, DatePipe, WeightPipe, Alert, StatusBadge, HarvestSummary],
  templateUrl: './hive-details.html',
})
export class HiveDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(HiveService);
  private readonly inspectionService = inject(InspectionService);
  private readonly harvestService = inject(HarvestService);
  private readonly notify = inject(NotificationService);

  readonly hive = signal<Hive | null>(null);
  readonly inspections = signal<Inspection[]>([]);
  readonly harvests = signal<Harvest[]>([]);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly error = signal<string | null>(null);
  readonly deleting = signal(false);

  private routeSub?: Subscription;

  /** ngOnInit: listen to :id and load the hive with its inspections and harvests. */
  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((p) => this.load(Number(p.get('id'))));
  }

  /** ngOnDestroy: unsubscribe from the route parameters. */
  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private load(id: number): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.error.set(null);
    forkJoin({
      hive: this.service.getById(id),
      inspections: this.inspectionService.getByHive(id), // custom query 4
      harvests: this.harvestService.getAll(),
    }).subscribe({
      next: ({ hive, inspections, harvests }) => {
        this.hive.set(hive);
        this.inspections.set(inspections);
        this.harvests.set(
          harvests
            .filter((h) => h.hive?.id === id)
            .sort((a, b) => b.harvestDate.localeCompare(a.harvestDate)),
        );
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.notFound.set(e.notFound);
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  remove(): void {
    const h = this.hive();
    if (!h || !confirm(`Delete hive "${h.code}"?`)) {
      return;
    }
    this.deleting.set(true);
    this.service.delete(h.id!).subscribe({
      next: () => {
        this.notify.success(`Hive "${h.code}" deleted.`);
        this.router.navigate(['/hives']);
      },
      error: (e: ApiError) => {
        this.deleting.set(false);
        this.error.set(
          e.status === 409 ? 'This hive still has inspections or harvests: delete them first.' : e.message,
        );
      },
    });
  }
}

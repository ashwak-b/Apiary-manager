import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Hive } from '../../model/hive';
import { ApiError } from '../../service/api-error';
import { ApiaryService } from '../../service/apiary.service';
import { BeekeeperService } from '../../service/beekeeper.service';
import { HarvestService } from '../../service/harvest.service';
import { HiveService } from '../../service/hive.service';
import { WeightPipe } from '../../pipe/weight.pipe';
import { daysAgoIso } from '../../validator/form-utils';
import { Alert } from '../shared/alert/alert';
import { StatusBadge } from '../shared/status-badge/status-badge';

/** Dashboard: global counters + hives that have not been inspected for 30 days. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, WeightPipe, Alert, StatusBadge],
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly beekeeperService = inject(BeekeeperService);
  private readonly apiaryService = inject(ApiaryService);
  private readonly hiveService = inject(HiveService);
  private readonly harvestService = inject(HarvestService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly counts = signal({ beekeepers: 0, apiaries: 0, hives: 0, totalKg: 0 });
  readonly toInspect = signal<Hive[]>([]);
  readonly sinceDays = 30;

  /** ngOnInit: load the dashboard data once the component is created. */
  ngOnInit(): void {
    forkJoin({
      beekeepers: this.beekeeperService.getAll(),
      apiaries: this.apiaryService.getAll(),
      hives: this.hiveService.getAll(),
      harvests: this.harvestService.getAll(),
      toInspect: this.hiveService.getNotInspectedSince(daysAgoIso(this.sinceDays)),
    }).subscribe({
      next: (r) => {
        this.counts.set({
          beekeepers: r.beekeepers.length,
          apiaries: r.apiaries.length,
          hives: r.hives.length,
          totalKg: r.harvests.reduce((s, h) => s + h.quantityKg, 0),
        });
        this.toInspect.set(r.toInspect.filter((h) => h.status !== 'DEAD'));
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }
}

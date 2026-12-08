import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { Apiary } from '../../../model/apiary';
import { Flora } from '../../../model/flora';
import { Hive } from '../../../model/hive';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { WeightPipe } from '../../../pipe/weight.pipe';
import { ApiError } from '../../../service/api-error';
import { ApiaryService } from '../../../service/apiary.service';
import { FloraService } from '../../../service/flora.service';
import { HarvestService } from '../../../service/harvest.service';
import { HiveService } from '../../../service/hive.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';
import { StatusBadge } from '../../shared/status-badge/status-badge';

@Component({
  selector: 'app-apiary-details',
  imports: [FormsModule, RouterLink, DatePipe, EnumLabelPipe, WeightPipe, Alert, StatusBadge],
  templateUrl: './apiary-details.html',
})
export class ApiaryDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ApiaryService);
  private readonly hiveService = inject(HiveService);
  private readonly harvestService = inject(HarvestService);
  private readonly floraService = inject(FloraService);
  private readonly notify = inject(NotificationService);

  readonly apiary = signal<Apiary | null>(null);
  readonly hives = signal<Hive[]>([]);
  readonly totalKg = signal(0);
  readonly allFlora = signal<Flora[]>([]);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly error = signal<string | null>(null);
  readonly deleting = signal(false);
  readonly linking = signal(false);

  /** two-way bound to the "link a flora" select */
  floraToLink: number | null = null;

  private routeSub?: Subscription;

  /** ngOnInit: listen to :id and load the apiary + its hives + its honey total. */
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
      apiary: this.service.getById(id),
      hives: this.hiveService.getAll(),
      total: this.harvestService.getTotalByApiary(id), // custom query 6
      flora: this.floraService.getAll(),
    }).subscribe({
      next: ({ apiary, hives, total, flora }) => {
        this.apiary.set(apiary);
        this.hives.set(hives.filter((h) => h.apiary?.id === id));
        this.totalKg.set(total.totalKg ?? 0);
        this.allFlora.set(flora);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.notFound.set(e.notFound);
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  /** Flora not yet linked to this apiary (options of the "link" select). */
  linkableFlora(): Flora[] {
    const linked = new Set((this.apiary()?.flora ?? []).map((f) => f.id));
    return this.allFlora().filter((f) => !linked.has(f.id));
  }

  /** PUT /api/apiaries/{id}/flora/{floraId} */
  linkFlora(): void {
    const a = this.apiary();
    if (!a || this.floraToLink === null) return;
    this.linking.set(true);
    this.service.addFlora(a.id!, this.floraToLink).subscribe({
      next: (updated) => {
        this.apiary.set(updated);
        this.floraToLink = null;
        this.linking.set(false);
        this.notify.success('Flora linked to the apiary.');
      },
      error: (e: ApiError) => {
        this.linking.set(false);
        this.error.set(e.message);
      },
    });
  }

  remove(): void {
    const a = this.apiary();
    if (!a || !confirm(`Delete apiary "${a.name}"?`)) {
      return;
    }
    this.deleting.set(true);
    this.service.delete(a.id!).subscribe({
      next: () => {
        this.notify.success(`Apiary "${a.name}" deleted.`);
        this.router.navigate(['/apiaries']);
      },
      error: (e: ApiError) => {
        this.deleting.set(false);
        this.error.set(e.status === 409 ? 'This apiary still contains hives: delete or move them first.' : e.message);
      },
    });
  }
}

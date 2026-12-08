import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Harvest } from '../../../model/harvest';
import { WeightPipe } from '../../../pipe/weight.pipe';
import { ApiError } from '../../../service/api-error';
import { HarvestService } from '../../../service/harvest.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';
import { StatusBadge } from '../../shared/status-badge/status-badge';

@Component({
  selector: 'app-harvest-details',
  imports: [RouterLink, DatePipe, DecimalPipe, WeightPipe, Alert, StatusBadge],
  templateUrl: './harvest-details.html',
})
export class HarvestDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(HarvestService);
  private readonly notify = inject(NotificationService);

  readonly harvest = signal<Harvest | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly error = signal<string | null>(null);
  readonly deleting = signal(false);

  private routeSub?: Subscription;

  /** ngOnInit: react to each :id value. */
  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((p) => this.load(Number(p.get('id'))));
  }

  /** ngOnDestroy: release the route subscription. */
  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private load(id: number): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.error.set(null);
    this.service.getById(id).subscribe({
      next: (h) => {
        this.harvest.set(h);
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
    const h = this.harvest();
    if (!h || !confirm('Delete this harvest?')) {
      return;
    }
    this.deleting.set(true);
    this.service.delete(h.id!).subscribe({
      next: () => {
        this.notify.success('Harvest deleted.');
        this.router.navigate(['/harvests']);
      },
      error: (e: ApiError) => {
        this.deleting.set(false);
        this.error.set(e.message);
      },
    });
  }
}

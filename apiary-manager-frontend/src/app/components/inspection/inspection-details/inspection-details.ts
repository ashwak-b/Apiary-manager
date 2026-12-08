import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Inspection } from '../../../model/inspection';
import { ApiError } from '../../../service/api-error';
import { InspectionService } from '../../../service/inspection.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';
import { StatusBadge } from '../../shared/status-badge/status-badge';

@Component({
  selector: 'app-inspection-details',
  imports: [RouterLink, DatePipe, Alert, StatusBadge],
  templateUrl: './inspection-details.html',
})
export class InspectionDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(InspectionService);
  private readonly notify = inject(NotificationService);

  readonly inspection = signal<Inspection | null>(null);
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
      next: (i) => {
        this.inspection.set(i);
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
    const i = this.inspection();
    if (!i || !confirm('Delete this inspection?')) {
      return;
    }
    this.deleting.set(true);
    this.service.delete(i.id!).subscribe({
      next: () => {
        this.notify.success('Inspection deleted.');
        this.router.navigate(['/inspections']);
      },
      error: (e: ApiError) => {
        this.deleting.set(false);
        this.error.set(e.message);
      },
    });
  }
}

import { UpperCasePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { Apiary } from '../../../model/apiary';
import { Beekeeper } from '../../../model/beekeeper';
import { ApiError } from '../../../service/api-error';
import { ApiaryService } from '../../../service/apiary.service';
import { BeekeeperService } from '../../../service/beekeeper.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-beekeeper-details',
  imports: [RouterLink, UpperCasePipe, Alert],
  templateUrl: './beekeeper-details.html',
})
export class BeekeeperDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(BeekeeperService);
  private readonly apiaryService = inject(ApiaryService);
  private readonly notify = inject(NotificationService);

  readonly beekeeper = signal<Beekeeper | null>(null);
  readonly apiaries = signal<Apiary[]>([]);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly error = signal<string | null>(null);
  readonly deleting = signal(false);

  private routeSub?: Subscription;

  /**
   * ngOnInit: subscribe to the :id parameter. Angular reuses this component when only
   * the id changes, so we must react to every new id, not just read it once.
   */
  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => this.load(Number(params.get('id'))));
  }

  /** ngOnDestroy: stop listening to the route when leaving the page (avoids memory leaks). */
  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private load(id: number): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.error.set(null);
    forkJoin({ beekeeper: this.service.getById(id), apiaries: this.apiaryService.getAll() }).subscribe({
      next: ({ beekeeper, apiaries }) => {
        this.beekeeper.set(beekeeper);
        this.apiaries.set(apiaries.filter((a) => a.beekeeper?.id === id));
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
    const b = this.beekeeper();
    if (!b || !confirm(`Delete beekeeper "${b.fullName}"?`)) {
      return;
    }
    this.deleting.set(true);
    this.service.delete(b.id!).subscribe({
      next: () => {
        this.notify.success(`Beekeeper "${b.fullName}" deleted.`);
        this.router.navigate(['/beekeepers']);
      },
      error: (e: ApiError) => {
        this.deleting.set(false);
        this.error.set(e.status === 409 ? 'This beekeeper still owns apiaries: delete or reassign them first.' : e.message);
      },
    });
  }
}

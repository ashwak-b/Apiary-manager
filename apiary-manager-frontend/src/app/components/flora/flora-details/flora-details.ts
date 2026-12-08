import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, switchMap, tap } from 'rxjs';
import { Apiary } from '../../../model/apiary';
import { Flora } from '../../../model/flora';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { ApiaryService } from '../../../service/apiary.service';
import { FloraService } from '../../../service/flora.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-flora-details',
  imports: [RouterLink, EnumLabelPipe, Alert],
  templateUrl: './flora-details.html',
})
export class FloraDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(FloraService);
  private readonly apiaryService = inject(ApiaryService);
  private readonly notify = inject(NotificationService);

  readonly flora = signal<Flora | null>(null);
  readonly apiaries = signal<Apiary[]>([]);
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
    this.service
      .getById(id)
      .pipe(
        tap((f) => this.flora.set(f)),
        // custom backend query: GET /api/apiaries/flora/{name}
        switchMap((f) => this.apiaryService.getByFloraName(f.name)),
      )
      .subscribe({
        next: (apiaries) => {
          this.apiaries.set(apiaries);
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
    const f = this.flora();
    if (!f || !confirm(`Delete flora "${f.name}"?`)) {
      return;
    }
    this.deleting.set(true);
    this.service.delete(f.id!).subscribe({
      next: () => {
        this.notify.success(`Flora "${f.name}" deleted.`);
        this.router.navigate(['/flora']);
      },
      error: (e: ApiError) => {
        this.deleting.set(false);
        this.error.set(e.status === 409 ? 'This flora is linked to apiaries and cannot be deleted.' : e.message);
      },
    });
  }
}

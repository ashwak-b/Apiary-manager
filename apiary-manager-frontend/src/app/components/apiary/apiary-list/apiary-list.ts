import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Apiary } from '../../../model/apiary';
import { Flora } from '../../../model/flora';
import { ApiError } from '../../../service/api-error';
import { ApiaryService } from '../../../service/apiary.service';
import { FloraService } from '../../../service/flora.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-apiary-list',
  imports: [FormsModule, RouterLink, Alert],
  templateUrl: './apiary-list.html',
})
export class ApiaryList implements OnInit {
  private readonly service = inject(ApiaryService);
  private readonly floraService = inject(FloraService);
  private readonly notify = inject(NotificationService);

  readonly apiaries = signal<Apiary[]>([]);
  readonly floraOptions = signal<Flora[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);

  search = '';
  /** flora filter -> uses the custom backend query GET /api/apiaries/flora/{name} */
  floraName = '';

  /** ngOnInit: load apiaries + the flora list used by the filter. */
  ngOnInit(): void {
    this.load();
    this.floraService.getAll().subscribe({
      next: (f) => this.floraOptions.set(f),
      error: () => this.floraOptions.set([]), // filter simply stays empty
    });
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const request$ = this.floraName
      ? this.service.getByFloraName(this.floraName)
      : this.service.getAll();
    request$.subscribe({
      next: (data) => {
        this.apiaries.set(data);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  filtered(): Apiary[] {
    const q = this.search.trim().toLowerCase();
    return q
      ? this.apiaries().filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.location.toLowerCase().includes(q) ||
            a.beekeeper?.fullName.toLowerCase().includes(q),
        )
      : this.apiaries();
  }

  floraNames(a: Apiary): string {
    return a.flora?.length ? a.flora.map((f) => f.name).join(', ') : '—';
  }

  remove(a: Apiary): void {
    if (!confirm(`Delete apiary "${a.name}"?`)) {
      return;
    }
    this.deletingId.set(a.id!);
    this.error.set(null);
    this.service.delete(a.id!).subscribe({
      next: () => {
        this.apiaries.update((list) => list.filter((x) => x.id !== a.id));
        this.deletingId.set(null);
        this.notify.success(`Apiary "${a.name}" deleted.`);
      },
      error: (e: ApiError) => {
        this.deletingId.set(null);
        this.error.set(e.status === 409 ? `Cannot delete "${a.name}": it still contains hives.` : e.message);
        if (e.notFound) {
          this.load();
        }
      },
    });
  }
}

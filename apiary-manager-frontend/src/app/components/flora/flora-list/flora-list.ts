import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Flora, SEASONS, Season } from '../../../model/flora';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { FloraService } from '../../../service/flora.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-flora-list',
  imports: [FormsModule, RouterLink, EnumLabelPipe, Alert],
  templateUrl: './flora-list.html',
})
export class FloraList implements OnInit {
  private readonly service = inject(FloraService);
  private readonly notify = inject(NotificationService);

  readonly seasons = SEASONS;
  readonly flora = signal<Flora[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);

  /** two-way bound filters */
  search = '';
  season: Season | '' = '';

  /** ngOnInit: initial data load. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getAll().subscribe({
      next: (data) => {
        this.flora.set(data);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  filtered(): Flora[] {
    const q = this.search.trim().toLowerCase();
    return this.flora().filter(
      (f) =>
        (!q || f.name.toLowerCase().includes(q)) &&
        (!this.season || f.bloomingSeason === this.season),
    );
  }

  /** Emoji per season, used with interpolation */
  seasonIcon(s: Season | null | undefined): string {
    return s === 'SPRING' ? '🌸' : s === 'SUMMER' ? '☀️' : s === 'AUTUMN' ? '🍂' : s === 'WINTER' ? '❄️' : '';
  }

  remove(f: Flora): void {
    if (!confirm(`Delete flora "${f.name}"?`)) {
      return;
    }
    this.deletingId.set(f.id!);
    this.error.set(null);
    this.service.delete(f.id!).subscribe({
      next: () => {
        this.flora.update((list) => list.filter((x) => x.id !== f.id));
        this.deletingId.set(null);
        this.notify.success(`Flora "${f.name}" deleted.`);
      },
      error: (e: ApiError) => {
        this.deletingId.set(null);
        this.error.set(
          e.status === 409 ? `Cannot delete "${f.name}": it is linked to at least one apiary.` : e.message,
        );
        if (e.notFound) {
          this.load();
        }
      },
    });
  }
}

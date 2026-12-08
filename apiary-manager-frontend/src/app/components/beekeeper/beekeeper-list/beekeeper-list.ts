import { LowerCasePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Beekeeper } from '../../../model/beekeeper';
import { ApiError } from '../../../service/api-error';
import { BeekeeperService } from '../../../service/beekeeper.service';
import { NotificationService } from '../../../service/notification.service';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-beekeeper-list',
  imports: [FormsModule, RouterLink, TitleCasePipe, LowerCasePipe, Alert],
  templateUrl: './beekeeper-list.html',
})
export class BeekeeperList implements OnInit {
  private readonly service = inject(BeekeeperService);
  private readonly notify = inject(NotificationService);

  readonly beekeepers = signal<Beekeeper[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);

  /** Bound with [(ngModel)] (two-way binding) to the search box. */
  search = '';

  /** ngOnInit: fetch the data as soon as the component is initialised (not in the constructor). */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getAll().subscribe({
      next: (data) => {
        this.beekeepers.set(data);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  filtered(): Beekeeper[] {
    const q = this.search.trim().toLowerCase();
    return q
      ? this.beekeepers().filter(
          (b) => b.fullName.toLowerCase().includes(q) || b.email.toLowerCase().includes(q),
        )
      : this.beekeepers();
  }

  remove(b: Beekeeper): void {
    if (!confirm(`Delete beekeeper "${b.fullName}"?`)) {
      return;
    }
    this.deletingId.set(b.id!);
    this.error.set(null);
    this.service.delete(b.id!).subscribe({
      next: () => {
        // remove locally ONLY after the backend confirmed the deletion
        this.beekeepers.update((list) => list.filter((x) => x.id !== b.id));
        this.deletingId.set(null);
        this.notify.success(`Beekeeper "${b.fullName}" deleted.`);
      },
      error: (e: ApiError) => {
        this.deletingId.set(null);
        this.error.set(
          e.status === 409 ? `Cannot delete "${b.fullName}": this beekeeper still owns apiaries.` : e.message,
        );
        if (e.notFound) {
          this.load(); // already deleted elsewhere: resynchronise the list
        }
      },
    });
  }
}

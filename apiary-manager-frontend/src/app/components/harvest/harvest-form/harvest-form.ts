import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Harvest } from '../../../model/harvest';
import { Hive } from '../../../model/hive';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { HarvestService } from '../../../service/harvest.service';
import { HiveService } from '../../../service/hive.service';
import { NotificationService } from '../../../service/notification.service';
import { applyServerErrors, pastOrPresent, todayIso } from '../../../validator/form-utils';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-harvest-form',
  imports: [ReactiveFormsModule, RouterLink, EnumLabelPipe, Alert],
  templateUrl: './harvest-form.html',
})
export class HarvestForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(HarvestService);
  private readonly hiveService = inject(HiveService);
  private readonly notify = inject(NotificationService);

  readonly today = todayIso();
  readonly honeyTypes = ['Thyme', 'Eucalyptus', 'Orange blossom', 'Rosemary', 'Multiflora', 'Carob'];
  readonly hives = signal<Hive[]>([]);
  readonly editId = signal<number | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadFailed = signal(false);
  readonly error = signal<string | null>(null);

  // Backend: @NotNull @PastOrPresent harvestDate, @Positive double quantityKg, HoneyType, @NotNull hive
  readonly form = this.fb.group({
    hiveId: this.fb.control<number | null>(null, Validators.required),
    harvestDate: [todayIso(), [Validators.required, pastOrPresent()]],
    quantityKg: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(1000)]),
    honeyType: ['', [Validators.maxLength(100)]],
  });

  /** ngOnInit: load hives; in edit mode load the harvest; support ?hiveId= pre-selection. */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;
    this.editId.set(id);
    const preselected = this.route.snapshot.queryParamMap.get('hiveId');

    forkJoin({
      hives: this.hiveService.getAll(),
      harvest: id !== null ? this.service.getById(id) : of(null),
    }).subscribe({
      next: ({ hives, harvest }) => {
        if (harvest) {
          this.hives.set(hives);
          this.form.patchValue({
            hiveId: harvest.hive.id ?? null,
            harvestDate: harvest.harvestDate,
            quantityKg: harvest.quantityKg,
            honeyType: harvest.honeyType ?? '',
          });
          // HarvestService.update() on the backend ignores the hive -> lock it in the UI.
          this.form.controls.hiveId.disable();
        } else {
          // The backend refuses harvests on DEAD hives.
          this.hives.set(hives.filter((h) => h.status !== 'DEAD'));
          if (preselected) {
            this.form.patchValue({ hiveId: Number(preselected) });
          }
        }
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.notFound && id !== null ? `Harvest #${id} does not exist.` : e.message);
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  showErrors(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const hive = this.hives().find((h) => h.id === v.hiveId);
    if (!hive || v.quantityKg === null) {
      this.error.set('Please select a valid hive and quantity.');
      return;
    }
    const payload: Harvest = {
      harvestDate: v.harvestDate,
      quantityKg: Number(v.quantityKg),
      honeyType: v.honeyType.trim() || null,
      hive,
    };

    this.saving.set(true);
    this.error.set(null);
    const id = this.editId();
    const request$ = id === null ? this.service.create(payload) : this.service.update(id, payload);
    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notify.success(`Harvest of ${saved.quantityKg} kg ${id === null ? 'recorded' : 'updated'}.`);
        this.router.navigate(['/harvests', saved.id]);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        this.error.set(e.message);
        applyServerErrors(this.form, e.fieldErrors);
      },
    });
  }
}

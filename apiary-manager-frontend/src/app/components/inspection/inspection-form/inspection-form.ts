import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Hive } from '../../../model/hive';
import { HEALTH_LEVELS, HealthLevel, Inspection } from '../../../model/inspection';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { HiveService } from '../../../service/hive.service';
import { InspectionService } from '../../../service/inspection.service';
import { NotificationService } from '../../../service/notification.service';
import { applyServerErrors, pastOrPresent, todayIso } from '../../../validator/form-utils';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-inspection-form',
  imports: [ReactiveFormsModule, RouterLink, EnumLabelPipe, Alert],
  templateUrl: './inspection-form.html',
})
export class InspectionForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(InspectionService);
  private readonly hiveService = inject(HiveService);
  private readonly notify = inject(NotificationService);

  readonly levels = HEALTH_LEVELS;
  readonly today = todayIso();
  readonly hives = signal<Hive[]>([]);
  readonly editId = signal<number | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadFailed = signal(false);
  readonly error = signal<string | null>(null);

  // Backend: @NotNull @PastOrPresent inspectionDate, @NotNull healthLevel, Notes (varchar 255), @NotNull hive
  readonly form = this.fb.group({
    hiveId: this.fb.control<number | null>(null, Validators.required),
    inspectionDate: [todayIso(), [Validators.required, pastOrPresent()]],
    healthLevel: this.fb.control<HealthLevel | null>(null, Validators.required),
    notes: ['', [Validators.maxLength(255)]],
  });

  /** ngOnInit: load the hives; in edit mode load the inspection; support ?hiveId= pre-selection. */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;
    this.editId.set(id);
    const preselected = this.route.snapshot.queryParamMap.get('hiveId');

    forkJoin({
      hives: this.hiveService.getAll(),
      inspection: id !== null ? this.service.getById(id) : of(null),
    }).subscribe({
      next: ({ hives, inspection }) => {
        if (inspection) {
          this.hives.set(hives);
          this.form.patchValue({
            hiveId: inspection.hive.id ?? null,
            inspectionDate: inspection.inspectionDate,
            healthLevel: inspection.healthLevel,
            notes: inspection.notes ?? '',
          });
          // The backend's update() ignores the hive: lock the field so the UI matches the server.
          this.form.controls.hiveId.disable();
        } else {
          // The backend refuses to inspect a DEAD hive: don't even offer them.
          this.hives.set(hives.filter((h) => h.status !== 'DEAD'));
          if (preselected) {
            this.form.patchValue({ hiveId: Number(preselected) });
          }
        }
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.notFound && id !== null ? `Inspection #${id} does not exist.` : e.message);
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  showErrors(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  /** true when the backend business rule "POOR on an ACTIVE hive -> hive becomes WEAK" will apply */
  willWeakenHive(): boolean {
    const v = this.form.getRawValue();
    const hive = this.hives().find((h) => h.id === v.hiveId);
    return this.editId() === null && v.healthLevel === 'POOR' && hive?.status === 'ACTIVE';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue(); // getRawValue() includes the disabled hiveId
    const hive = this.hives().find((h) => h.id === v.hiveId);
    if (!hive || !v.healthLevel) {
      this.error.set('Please select a valid hive and health level.');
      return;
    }
    const payload: Inspection = {
      inspectionDate: v.inspectionDate,
      healthLevel: v.healthLevel,
      notes: v.notes.trim() || null,
      hive,
    };

    this.saving.set(true);
    this.error.set(null);
    const id = this.editId();
    const request$ = id === null ? this.service.create(payload) : this.service.update(id, payload);
    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notify.success(`Inspection ${id === null ? 'recorded' : 'updated'}.`);
        this.router.navigate(['/inspections', saved.id]);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        this.error.set(e.message);
        applyServerErrors(this.form, e.fieldErrors);
      },
    });
  }
}

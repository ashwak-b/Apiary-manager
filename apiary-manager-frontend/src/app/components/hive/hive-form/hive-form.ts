import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Apiary } from '../../../model/apiary';
import { HIVE_STATUSES, Hive, HiveStatus } from '../../../model/hive';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { ApiaryService } from '../../../service/apiary.service';
import { HiveService } from '../../../service/hive.service';
import { NotificationService } from '../../../service/notification.service';
import { applyServerErrors, notBlank, pastOrPresent, todayIso } from '../../../validator/form-utils';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-hive-form',
  imports: [ReactiveFormsModule, RouterLink, EnumLabelPipe, Alert],
  templateUrl: './hive-form.html',
})
export class HiveForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(HiveService);
  private readonly apiaryService = inject(ApiaryService);
  private readonly notify = inject(NotificationService);

  readonly statuses = HIVE_STATUSES;
  readonly today = todayIso();
  readonly apiaries = signal<Apiary[]>([]);
  readonly editId = signal<number | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadFailed = signal(false);
  readonly error = signal<string | null>(null);

  // Backend: @NotBlank @unique code, enum status (default ACTIVE), @PastOrPresent installDate, @NotNull apiary
  readonly form = this.fb.group({
    code: ['', [Validators.required, notBlank(), Validators.maxLength(30), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
    status: this.fb.control<HiveStatus>('ACTIVE', Validators.required),
    installDate: ['', [pastOrPresent()]],
    apiaryId: this.fb.control<number | null>(null, Validators.required),
  });

  /** ngOnInit: load apiaries for the dropdown, the hive in edit mode, and an optional ?apiaryId= pre-selection. */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;
    this.editId.set(id);
    const preselected = this.route.snapshot.queryParamMap.get('apiaryId');

    forkJoin({
      apiaries: this.apiaryService.getAll(),
      hive: id !== null ? this.service.getById(id) : of(null),
    }).subscribe({
      next: ({ apiaries, hive }) => {
        this.apiaries.set(apiaries);
        if (hive) {
          this.form.patchValue({
            code: hive.code,
            status: hive.status,
            installDate: hive.installDate ?? '',
            apiaryId: hive.apiary?.id ?? null,
          });
        } else if (preselected) {
          this.form.patchValue({ apiaryId: Number(preselected) });
        }
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.notFound && id !== null ? `Hive #${id} does not exist.` : e.message);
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
    const apiary = this.apiaries().find((a) => a.id === v.apiaryId);
    if (!apiary) {
      this.error.set('Please select a valid apiary.');
      return;
    }
    const payload: Hive = {
      code: v.code.trim().toUpperCase(),
      status: v.status,
      installDate: v.installDate || null,
      apiary,
    };

    this.saving.set(true);
    this.error.set(null);
    const id = this.editId();
    const request$ = id === null ? this.service.create(payload) : this.service.update(id, payload);
    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notify.success(`Hive "${saved.code}" ${id === null ? 'created' : 'updated'}.`);
        this.router.navigate(['/hives', saved.id]);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        this.error.set(e.message);
        if (e.status === 409) {
          this.form.controls.code.setErrors({ server: e.message }); // duplicate code
        }
        applyServerErrors(this.form, e.fieldErrors);
      },
    });
  }
}

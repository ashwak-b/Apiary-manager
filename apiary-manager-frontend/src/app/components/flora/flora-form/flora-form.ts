import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Flora, SEASONS, Season } from '../../../model/flora';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { FloraService } from '../../../service/flora.service';
import { NotificationService } from '../../../service/notification.service';
import { applyServerErrors, notBlank } from '../../../validator/form-utils';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-flora-form',
  imports: [ReactiveFormsModule, RouterLink, EnumLabelPipe, Alert],
  templateUrl: './flora-form.html',
})
export class FloraForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(FloraService);
  private readonly notify = inject(NotificationService);

  readonly seasons = SEASONS;
  readonly editId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly loadFailed = signal(false);
  readonly error = signal<string | null>(null);

  // Backend: @NotBlank @Column(unique) name, optional enum bloomingSeason
  readonly form = this.fb.group({
    name: ['', [Validators.required, notBlank(), Validators.minLength(2), Validators.maxLength(100)]],
    bloomingSeason: this.fb.control<Season | null>(null),
  });

  /** ngOnInit: detect edit mode from the :id parameter and pre-fill the form. */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }
    const id = Number(idParam);
    this.editId.set(id);
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (f) => {
        this.form.patchValue({ name: f.name, bloomingSeason: f.bloomingSeason ?? null });
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.notFound ? `Flora #${id} does not exist.` : e.message);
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
    const payload: Flora = { name: v.name.trim(), bloomingSeason: v.bloomingSeason };

    this.saving.set(true);
    this.error.set(null);
    const id = this.editId();
    const request$ = id === null ? this.service.create(payload) : this.service.update(id, payload);
    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notify.success(`Flora "${saved.name}" ${id === null ? 'created' : 'updated'}.`);
        this.router.navigate(['/flora', saved.id]);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        this.error.set(e.message);
        if (e.status === 409) {
          this.form.controls.name.setErrors({ server: e.message });
        }
        applyServerErrors(this.form, e.fieldErrors);
      },
    });
  }
}

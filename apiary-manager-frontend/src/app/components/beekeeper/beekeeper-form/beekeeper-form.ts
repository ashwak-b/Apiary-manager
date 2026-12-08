import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Beekeeper } from '../../../model/beekeeper';
import { ApiError } from '../../../service/api-error';
import { BeekeeperService } from '../../../service/beekeeper.service';
import { NotificationService } from '../../../service/notification.service';
import { applyServerErrors, notBlank } from '../../../validator/form-utils';
import { Alert } from '../../shared/alert/alert';

/** Used for BOTH routes /beekeepers/new (add) and /beekeepers/:id/edit (edit). */
@Component({
  selector: 'app-beekeeper-form',
  imports: [ReactiveFormsModule, RouterLink, Alert],
  templateUrl: './beekeeper-form.html',
})
export class BeekeeperForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(BeekeeperService);
  private readonly notify = inject(NotificationService);

  readonly editId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly loadFailed = signal(false);
  readonly error = signal<string | null>(null);

  // Validation rules mirror the backend: @NotBlank fullName, @NotBlank @Email email, Integer phone
  readonly form = this.fb.group({
    fullName: ['', [Validators.required, notBlank(), Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    phone: ['', [Validators.pattern(/^[1-9]\d{7}$/)]], // 8-digit Tunisian number, optional
  });

  /** ngOnInit: read the :id route parameter; if present we are in EDIT mode and pre-fill the form. */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return; // add mode
    }
    const id = Number(idParam);
    this.editId.set(id);
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (b) => {
        this.form.patchValue({
          fullName: b.fullName,
          email: b.email,
          phone: b.phone != null ? String(b.phone) : '',
        });
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.notFound ? `Beekeeper #${id} does not exist.` : e.message);
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  /** true when the control must show its error messages */
  showErrors(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // reveal every error message
      return;
    }
    const v = this.form.getRawValue();
    const payload: Beekeeper = {
      fullName: v.fullName.trim(),
      email: v.email.trim(),
      phone: v.phone ? Number(v.phone) : null,
    };

    this.saving.set(true);
    this.error.set(null);
    const id = this.editId();
    const request$ = id === null ? this.service.create(payload) : this.service.update(id, payload);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notify.success(`Beekeeper "${saved.fullName}" ${id === null ? 'created' : 'updated'}.`);
        this.router.navigate(['/beekeepers', saved.id]);
      },
      error: (e: ApiError) => {
        // the form keeps the user's input so they can correct it and retry
        this.saving.set(false);
        this.error.set(e.message);
        applyServerErrors(this.form, e.fieldErrors);
      },
    });
  }
}

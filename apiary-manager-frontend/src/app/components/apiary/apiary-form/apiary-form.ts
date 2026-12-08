import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Apiary } from '../../../model/apiary';
import { Beekeeper } from '../../../model/beekeeper';
import { Flora } from '../../../model/flora';
import { EnumLabelPipe } from '../../../pipe/enum-label.pipe';
import { ApiError } from '../../../service/api-error';
import { ApiaryService } from '../../../service/apiary.service';
import { BeekeeperService } from '../../../service/beekeeper.service';
import { FloraService } from '../../../service/flora.service';
import { NotificationService } from '../../../service/notification.service';
import { applyServerErrors, notBlank } from '../../../validator/form-utils';
import { Alert } from '../../shared/alert/alert';

@Component({
  selector: 'app-apiary-form',
  imports: [ReactiveFormsModule, RouterLink, EnumLabelPipe, Alert],
  templateUrl: './apiary-form.html',
})
export class ApiaryForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ApiaryService);
  private readonly beekeeperService = inject(BeekeeperService);
  private readonly floraService = inject(FloraService);
  private readonly notify = inject(NotificationService);

  readonly beekeepers = signal<Beekeeper[]>([]);
  readonly floraOptions = signal<Flora[]>([]);
  readonly editId = signal<number | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadFailed = signal(false);
  readonly error = signal<string | null>(null);

  // Backend: @NotBlank name, @NotBlank location, @NotNull beekeeper, Set<Flora> flora
  readonly form = this.fb.group({
    name: ['', [Validators.required, notBlank(), Validators.minLength(3), Validators.maxLength(100)]],
    location: ['', [Validators.required, notBlank(), Validators.minLength(2), Validators.maxLength(150)]],
    beekeeperId: this.fb.control<number | null>(null, Validators.required),
    floraIds: this.fb.control<number[]>([]),
  });

  /** ngOnInit: load the dropdown data (beekeepers, flora) and, in edit mode, the apiary itself. */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;
    this.editId.set(id);

    forkJoin({
      beekeepers: this.beekeeperService.getAll(),
      flora: this.floraService.getAll(),
      apiary: id !== null ? this.service.getById(id) : of(null),
    }).subscribe({
      next: ({ beekeepers, flora, apiary }) => {
        this.beekeepers.set(beekeepers);
        this.floraOptions.set(flora);
        if (apiary) {
          this.form.patchValue({
            name: apiary.name,
            location: apiary.location,
            beekeeperId: apiary.beekeeper?.id ?? null,
            floraIds: (apiary.flora ?? []).map((f) => f.id!),
          });
        }
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.notFound && id !== null ? `Apiary #${id} does not exist.` : e.message);
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  showErrors(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  isFloraChecked(id: number | undefined): boolean {
    return id !== undefined && this.form.controls.floraIds.value.includes(id);
  }

  toggleFlora(id: number | undefined, checked: boolean): void {
    if (id === undefined) return;
    const current = this.form.controls.floraIds.value;
    this.form.controls.floraIds.setValue(checked ? [...current, id] : current.filter((x) => x !== id));
    this.form.controls.floraIds.markAsDirty();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const beekeeper = this.beekeepers().find((b) => b.id === v.beekeeperId);
    if (!beekeeper) {
      this.error.set('Please select a valid beekeeper.');
      return;
    }
    // Same JSON shape as the Java entity: { name, location, beekeeper: {...}, flora: [{...}] }
    const payload: Apiary = {
      name: v.name.trim(),
      location: v.location.trim(),
      beekeeper,
      flora: this.floraOptions().filter((f) => v.floraIds.includes(f.id!)),
    };

    this.saving.set(true);
    this.error.set(null);
    const id = this.editId();
    const request$ = id === null ? this.service.create(payload) : this.service.update(id, payload);
    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.notify.success(`Apiary "${saved.name}" ${id === null ? 'created' : 'updated'}.`);
        this.router.navigate(['/apiaries', saved.id]);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        this.error.set(e.message);
        applyServerErrors(this.form, e.fieldErrors);
      },
    });
  }
}

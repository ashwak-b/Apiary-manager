import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Today's date as "yyyy-MM-dd" in local time (the format of Java LocalDate). */
export function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Date n days before today as "yyyy-MM-dd". */
export function daysAgoIso(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/**
 * Custom validator mirroring the backend's @PastOrPresent:
 * the date must not be in the future. Empty values are accepted (use Validators.required for that).
 */
export function pastOrPresent(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string | null;
    if (!value) {
      return null;
    }
    return value > todayIso() ? { future: true } : null; // ISO strings compare correctly
  };
}

/** Custom validator: rejects values that are only whitespace (mirrors @NotBlank). */
export function notBlank(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    return typeof value === 'string' && value.length > 0 && value.trim().length === 0
      ? { blank: true }
      : null;
  };
}

/**
 * Copies field errors returned by the backend (@Valid) onto the matching form controls,
 * so they are displayed under the right input. Backend field "apiary" maps to "apiaryId", etc.
 */
export function applyServerErrors(form: FormGroup, fieldErrors: Record<string, string>): void {
  for (const [field, message] of Object.entries(fieldErrors)) {
    const control = form.get(field) ?? form.get(field + 'Id');
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), server: message });
      control.markAsTouched();
    }
  }
}

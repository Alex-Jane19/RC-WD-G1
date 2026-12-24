import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidatorFn } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, switchMap, timer } from 'rxjs';

export const matchingPasswords: ValidatorFn = (group) =>
  group.get('repeat')?.value && group.get('password')?.value !== group.get('repeat')?.value
    ? { mismatch: true }
    : null;

export function availableEmail(http: HttpClient): AsyncValidatorFn {
  return (control) => {
    const email = control.value;
    return timer(350).pipe(
      switchMap(() =>
        http.post<{ available: boolean }>('/api/email-availability', { email }, { timeout: 5000 }),
      ),
      map((result) => (result.available ? null : { taken: true })),
      // Signup itself still enforces uniqueness if the preliminary check fails.
      catchError(() => of(null)),
    );
  };
}

@Component({
  selector: 'app-field-error',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<span aria-live="polite">{{ message }}</span>`,
  styles: [
    ':host {display:block; color:#943e2c; font-size:.9rem} span:not(:empty){display:block;margin:.35rem 0 .6rem}',
  ],
})
export class FieldError {
  control = input.required<AbstractControl>();
  get message() {
    const c = this.control();
    if (c.pending) return 'Checking email…';
    if (!c.touched && !c.dirty) return '';
    if (c.hasError('required')) return 'This field is required.';
    if (c.hasError('taken')) return 'Email already registered. Try logging in.';
    if (c.hasError('email')) return 'Enter a valid email address.';
    if (c.hasError('shortName')) return 'Enter at least two characters.';
    if (c.hasError('minlength'))
      return 'Use at least ' + c.getError('minlength').requiredLength + ' characters.';
    if (c.hasError('maxlength'))
      return 'Use at most ' + c.getError('maxlength').requiredLength + ' characters.';
    if (c.hasError('pattern')) return 'Use at least one non-space character.';
    if (c.parent?.get('repeat') === c && c.parent?.hasError('mismatch'))
      return 'Passwords do not match.';
    return '';
  }
}

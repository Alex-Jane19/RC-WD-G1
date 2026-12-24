import { FormControl, FormGroup } from '@angular/forms';
import { matchingPasswords } from './validation';

it('clears mismatch when either password changes to match', () => {
  const form = new FormGroup(
    { password: new FormControl('one'), repeat: new FormControl('two') },
    { validators: matchingPasswords },
  );
  expect(form.hasError('mismatch')).toBe(true);
  form.controls.password.setValue('two');
  expect(form.valid).toBe(true);
});

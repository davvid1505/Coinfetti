import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { parseYear } from './catalog-filters';

export function yearRangeValidator(fromKey: string, toKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const from = parseYear(String(group.get(fromKey)?.value ?? ''));
    const to = parseYear(String(group.get(toKey)?.value ?? ''));
    return from !== undefined && to !== undefined && from > to ? { yearRange: true } : null;
  };
}

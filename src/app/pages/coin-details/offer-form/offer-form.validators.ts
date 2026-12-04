import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { formatPln, parseDecimal } from '../../../core/utils';

export const OFFER_MESSAGE_MAX_LENGTH = 500;

export function offerAmountValidator(maxPrice: () => number): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const raw = (control.value ?? '').trim();
    if (!raw) {
      return null;
    }
    const amount = parseDecimal(raw);
    if (amount === null) {
      return { amountFormat: true };
    }
    if (amount <= 0) {
      return { amountMin: true };
    }
    const max = maxPrice();
    return amount > max ? { amountMax: { max } } : null;
  };
}

export function amountErrorMessage(errors: ValidationErrors | null): string | null {
  if (!errors) {
    return null;
  }
  if (errors['server']) {
    return errors['server'] as string;
  }
  if (errors['required']) {
    return 'Podaj kwotę oferty.';
  }
  if (errors['amountFormat']) {
    return 'Wpisz kwotę liczbą, np. 1200 albo 1200,50.';
  }
  if (errors['amountMin']) {
    return 'Kwota musi być większa od 0.';
  }
  const max = (errors['amountMax'] as { max: number } | undefined)?.max;
  return max === undefined
    ? 'Nieprawidłowa kwota.'
    : `Oferta nie może przekraczać ceny wystawienia (${formatPln(max)}).`;
}

export function messageErrorMessage(errors: ValidationErrors | null): string | null {
  if (!errors) {
    return null;
  }
  if (errors['server']) {
    return errors['server'] as string;
  }
  return `Wiadomość może mieć maksymalnie ${OFFER_MESSAGE_MAX_LENGTH} znaków.`;
}

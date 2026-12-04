import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { formatPln, parseDecimal } from '../../core/utils';

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 80;
export const DENOMINATION_MAX_LENGTH = 40;
export const DESCRIPTION_MAX_LENGTH = 1000;
export const MIN_YEAR = 1000;
export const MAX_PURITY = 1000;
export const MAX_MASS_G = 1000;
export const MAX_PRICE = 1_000_000;

export function yearValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const raw = (control.value ?? '').trim();
    if (!raw) {
      return null;
    }
    if (!/^\d{4}$/.test(raw)) {
      return { yearFormat: true };
    }
    const year = Number(raw);
    if (year < MIN_YEAR) {
      return { yearMin: { min: MIN_YEAR } };
    }
    const maxYear = new Date().getFullYear();
    return year > maxYear ? { yearFuture: { max: maxYear } } : null;
  };
}

export function positiveDecimalValidator(max: number, fractionDigits = 2): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const raw = (control.value ?? '').trim();
    if (!raw) {
      return null;
    }
    const value = parseDecimal(raw, fractionDigits);
    if (value === null) {
      return { decimalFormat: { fractionDigits } };
    }
    if (value <= 0) {
      return { decimalMin: true };
    }
    return value > max ? { decimalMax: { max } } : null;
  };
}

export const distinctImagesValidator: ValidatorFn = (
  group: AbstractControl,
): ValidationErrors | null => {
  const { obverse, reverse } = group.value as { obverse?: string; reverse?: string };
  return obverse && reverse && obverse === reverse ? { sameImage: true } : null;
};

export type ListingField =
  | 'title'
  | 'country'
  | 'year'
  | 'denomination'
  | 'metal'
  | 'purity'
  | 'mass'
  | 'grade'
  | 'photos'
  | 'price'
  | 'description';

const REQUIRED_MESSAGES: Record<ListingField, string> = {
  title: 'Podaj nazwę monety.',
  country: 'Wybierz kraj.',
  year: 'Podaj rok emisji.',
  denomination: 'Podaj nominał.',
  metal: 'Wybierz metal.',
  purity: 'Podaj próbę.',
  mass: 'Podaj masę.',
  grade: 'Wybierz stan zachowania.',
  photos: 'Dodaj zdjęcia awersu i rewersu.',
  price: 'Podaj cenę.',
  description: '',
};

export function listingFieldError(
  field: ListingField,
  errors: ValidationErrors | null,
): string | null {
  if (!errors) {
    return null;
  }
  if (typeof errors['server'] === 'string') {
    return errors['server'];
  }
  if (errors['required']) {
    return REQUIRED_MESSAGES[field];
  }
  if (errors['minlength'] || errors['maxlength']) {
    return lengthMessage(field);
  }
  if (errors['yearFormat']) {
    return 'Wpisz rok czterema cyframi, np. 1925.';
  }
  if (errors['yearMin']) {
    return `Rok nie może być wcześniejszy niż ${MIN_YEAR}.`;
  }
  if (errors['yearFuture']) {
    return 'Rok nie może być z przyszłości.';
  }
  if (errors['decimalFormat']) {
    return field === 'price'
      ? 'Wpisz cenę liczbą, np. 1290 albo 1290,50.'
      : 'Wpisz liczbę, np. 3,49.';
  }
  if (errors['decimalMin']) {
    return 'Wartość musi być większa od 0.';
  }
  if (errors['decimalMax']) {
    return decimalMaxMessage(field);
  }
  if (errors['sameImage']) {
    return 'Awers i rewers muszą być różnymi zdjęciami. Wylosuj ponownie.';
  }
  return 'Nieprawidłowa wartość.';
}

function lengthMessage(field: ListingField) {
  if (field === 'title') {
    return `Nazwa musi mieć od ${TITLE_MIN_LENGTH} do ${TITLE_MAX_LENGTH} znaków.`;
  }
  if (field === 'denomination') {
    return `Nominał może mieć maksymalnie ${DENOMINATION_MAX_LENGTH} znaków.`;
  }
  return `Opis może mieć maksymalnie ${DESCRIPTION_MAX_LENGTH} znaków.`;
}

function decimalMaxMessage(field: ListingField) {
  if (field === 'purity') {
    return `Próba nie może przekraczać ${MAX_PURITY}‰.`;
  }
  if (field === 'mass') {
    return `Masa nie może przekraczać ${MAX_MASS_G} g.`;
  }
  return `Cena nie może przekraczać ${formatPln(MAX_PRICE)}.`;
}

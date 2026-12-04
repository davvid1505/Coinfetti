import { HttpErrorResponse } from '@angular/common/http';
import { ValidationErrors } from '../../../core/models';
import { serverMessage } from '../../../core/api.service';

export function offerFailure(error: HttpErrorResponse | null) {
  const status = error?.status;
  let message = 'Nie udało się wysłać oferty. Spróbuj ponownie.';
  let fieldErrors: ValidationErrors = {};

  if (status === 400) {
    message = 'Popraw zaznaczone pola.';
    fieldErrors = error?.error ?? {};
  } else if (status === 401) {
    message = 'Zaloguj się, żeby złożyć ofertę kupna.';
  } else if (status === 403) {
    message = 'Twoje konto nie może składać ofert kupna.';
  } else if (error && (status === 404 || status === 409)) {
    message = serverMessage(error) ?? 'Nie można złożyć oferty na tę monetę.';
  } else if (status) {
    message = `Nie udało się wysłać oferty (${status}). Spróbuj ponownie.`;
  }

  return { message: message, fieldErrors: fieldErrors };
}

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ApiService, httpErrorOf } from '../../../core/api.service';
import { formatPln, parseDecimal } from '../../../core/utils';
import { offerFailure } from './offer-errors';
import {
  amountErrorMessage,
  messageErrorMessage,
  OFFER_MESSAGE_MAX_LENGTH,
  offerAmountValidator,
} from './offer-form.validators';

@Component({
  selector: 'app-offer-form',
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './offer-form.component.html',
  styleUrl: './offer-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferFormComponent {
  listingId = input.required<string>();
  price = input.required<number>();

  private api = inject(ApiService);
  private amountInput = viewChild.required<ElementRef<HTMLInputElement>>('amountInput');

  protected messageMaxLength = OFFER_MESSAGE_MAX_LENGTH;
  protected formatPln = formatPln;
  protected form = new FormGroup({
    amount: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, offerAmountValidator(() => this.price())],
    }),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(OFFER_MESSAGE_MAX_LENGTH)],
    }),
  });
  protected state = signal<{ kind: 'idle' | 'sending' | 'sent' | 'failed' }>({ kind: 'idle' });
  protected failureMessage = signal<string | null>(null);

  focusAmount() {
    const input = this.amountInput().nativeElement;
    input.scrollIntoView({ block: 'center' });
    input.focus({ preventScroll: true });
  }

  protected amountError() {
    return amountErrorMessage(this.form.controls.amount.errors);
  }

  protected messageError() {
    return messageErrorMessage(this.form.controls.message.errors);
  }

  protected async submit() {
    if (this.state().kind === 'sending') {
      return;
    }
    this.failureMessage.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.state.set({ kind: 'idle' });
      if (this.form.controls.amount.invalid) {
        this.amountInput().nativeElement.focus();
      }
      return;
    }

    const value = this.form.getRawValue();
    const offer = { amount: parseDecimal(value.amount) ?? 0, message: value.message.trim() };
    this.state.set({ kind: 'sending' });

    try {
      await this.api.sendOffer(this.listingId(), offer);
      this.form.reset();
      this.state.set({ kind: 'sent' });
    } catch (error) {
      const failure = offerFailure(httpErrorOf(error));
      if (failure.fieldErrors['amount']) {
        this.form.controls.amount.setErrors({ server: failure.fieldErrors['amount'] });
      }
      if (failure.fieldErrors['message']) {
        this.form.controls.message.setErrors({ server: failure.fieldErrors['message'] });
      }
      this.failureMessage.set(failure.message);
      this.state.set({ kind: 'failed' });
    }
  }
}

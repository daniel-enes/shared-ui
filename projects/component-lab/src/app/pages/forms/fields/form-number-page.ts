import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form, max, min, required } from '@angular/forms/signals';
import { FormNumber } from '@daniel-enes/shared-ui';

interface FormNumberModel {
  quantity: number;
}

@Component({
  selector: 'app-form-number-page',
  imports: [FormNumber, JsonPipe],
  templateUrl: './form-number-page.html',
})
export class FormNumberPage {
  protected readonly model = signal<FormNumberModel>({ quantity: 3 });
  protected readonly isDisabled = signal(false);

  protected readonly quantityForm = form(this.model, path => {
    required(path.quantity);
    min(path.quantity, 1);
    max(path.quantity, 10);
    disabled(path.quantity, { when: () => this.isDisabled() });
  });
}

import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form, required, validate } from '@angular/forms/signals';
import { FormDate, type ValidationMessageConfig } from '@daniel-enes/shared-ui';

interface FormDateModel {
  date: string;
}

const MIN_DATE = '2000-01-01';
const MAX_DATE = '2026-12-31';

@Component({
  selector: 'app-form-date-page',
  imports: [FormDate, JsonPipe],
  templateUrl: './form-date-page.html',
})
export class FormDatePage {
  protected readonly model = signal<FormDateModel>({ date: '2024-06-15' });
  protected readonly isDisabled = signal(false);
  protected readonly messages: ValidationMessageConfig = {
    fields: {
      date: {
        minDate: `A data deve ser igual ou posterior a ${MIN_DATE}.`,
        maxDate: `A data deve ser igual ou anterior a ${MAX_DATE}.`,
      },
    },
  };

  protected readonly dateForm = form(this.model, path => {
    required(path.date);
    validate(path.date, ({ value }) => {
      const date = value();

      if (!date) return null;
      if (date < MIN_DATE) return { kind: 'minDate' };
      if (date > MAX_DATE) return { kind: 'maxDate' };
      return null;
    });
    disabled(path.date, { when: () => this.isDisabled() });
  });
}

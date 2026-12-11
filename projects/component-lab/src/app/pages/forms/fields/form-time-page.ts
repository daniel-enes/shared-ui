import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form, required, validate } from '@angular/forms/signals';
import { FormTime, type ValidationMessageConfig } from '@daniel-enes/shared-ui';

interface FormTimeModel {
  time: string;
}

const MIN_TIME = '09:00';
const MAX_TIME = '17:00';

@Component({
  selector: 'app-form-time-page',
  imports: [FormTime, JsonPipe],
  templateUrl: './form-time-page.html',
})
export class FormTimePage {
  protected readonly model = signal<FormTimeModel>({ time: '10:30' });
  protected readonly isDisabled = signal(false);
  protected readonly messages: ValidationMessageConfig = {
    fields: {
      time: {
        minTime: `Escolha um horário a partir de ${MIN_TIME}.`,
        maxTime: `Escolha um horário até ${MAX_TIME}.`,
      },
    },
  };

  protected readonly timeForm = form(this.model, path => {
    required(path.time);
    validate(path.time, ({ value }) => {
      const time = value();

      if (!time) return null;
      if (time < MIN_TIME) return { kind: 'minTime' };
      if (time > MAX_TIME) return { kind: 'maxTime' };
      return null;
    });
    disabled(path.time, { when: () => this.isDisabled() });
  });
}

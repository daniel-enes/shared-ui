import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form, required, validate } from '@angular/forms/signals';
import { FormDateTime, type ValidationMessageConfig } from '@daniel-enes/shared-ui';

interface FormDateTimeModel {
  appointment: string;
}

const MIN_APPOINTMENT = '2026-01-01T08:00';
const MAX_APPOINTMENT = '2027-12-31T18:00';

@Component({
  selector: 'app-form-date-time-page',
  imports: [FormDateTime, JsonPipe],
  templateUrl: './form-date-time-page.html',
})
export class FormDateTimePage {
  protected readonly model = signal<FormDateTimeModel>({
    appointment: '2026-06-15T10:30',
  });
  protected readonly isDisabled = signal(false);
  protected readonly messages: ValidationMessageConfig = {
    fields: {
      appointment: {
        minAppointment: 'Escolha uma data a partir de 01/01/2026 às 08:00.',
        maxAppointment: 'Escolha uma data até 31/12/2027 às 18:00.',
      },
    },
  };

  protected readonly appointmentForm = form(this.model, path => {
    required(path.appointment);
    validate(path.appointment, ({ value }) => {
      const appointment = value();

      if (!appointment) return null;
      if (appointment < MIN_APPOINTMENT) return { kind: 'minAppointment' };
      if (appointment > MAX_APPOINTMENT) return { kind: 'maxAppointment' };
      return null;
    });
    disabled(path.appointment, { when: () => this.isDisabled() });
  });
}

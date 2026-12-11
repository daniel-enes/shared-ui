import { Component, signal } from '@angular/core';
import {
  email,
  FormField,
  form,
  max,
  maxLength,
  min,
  minLength,
  pattern,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import {
  FormAlert,
  FormCheckbox,
  FormContextDirective,
  FormDate,
  FormDateTime,
  FormFieldGroup,
  FormFile,
  FormInput,
  FormNumber,
  FormRadioGroup,
  FormSelect,
  FormSwitch,
  FormTextarea,
  FormTime,
  type FormRadioGroupOption,
  type FormSelectOption,
} from '@daniel-enes/shared-ui';
import { REGISTRATION_FORM_MESSAGES } from './registration-form-messages';

interface RegistrationModel {
  name: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  description: string;
  country: string;
  age: number;
  birthdate: string;
  preferredTime: string;
  appointment: string;
  acceptTerms: boolean;
  gender: string;
  notificationsEnabled: boolean;
  attachment: File | null;
}

@Component({
  selector: 'app-registration-form-page',
  imports: [
    FormAlert,
    FormCheckbox,
    FormContextDirective,
    FormDate,
    FormDateTime,
    FormField,
    FormFieldGroup,
    FormFile,
    FormInput,
    FormNumber,
    FormRadioGroup,
    FormSelect,
    FormSwitch,
    FormTextarea,
    FormTime,
  ],
  templateUrl: './registration-form-page.html',
})
export class RegistrationFormPage {
  protected readonly messages = REGISTRATION_FORM_MESSAGES;
  protected readonly registered = signal(false);
  protected readonly formatCharacterCount = (currentLength: number, maxLength: number) =>
    `${currentLength} de ${maxLength} caracteres`;

  protected readonly model = signal<RegistrationModel>({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    description: '',
    country: '',
    age: 0,
    birthdate: '',
    preferredTime: '',
    appointment: '',
    acceptTerms: false,
    gender: '',
    notificationsEnabled: true,
    attachment: null,
  });

  protected readonly registerForm = form(this.model, path => {
    required(path.name);
    minLength(path.name, 2);
    maxLength(path.name, 150);

    required(path.username);
    pattern(path.username, /^[a-z0-9-]+$/);
    validate(path.username, ({ value }) =>
      value() === 'usuario-existente' ? { kind: 'USERNAME_EXISTS' } : null,
    );

    required(path.email);
    email(path.email);
    validate(path.email, ({ value }) =>
      value() === 'existente@exemplo.com' ? { kind: 'EMAIL_EXISTS' } : null,
    );

    required(path.password);
    minLength(path.password, 8);
    maxLength(path.password, 30);
    pattern(path.password, /^(?=.*[a-zA-Z])(?=.*\d).+$/);
    required(path.confirmPassword);
    validate(path, ({ value }) => {
      const { password, confirmPassword } = value();
      return !confirmPassword || password === confirmPassword
        ? null
        : { kind: 'passwordMismatch' };
    });

    required(path.description);
    minLength(path.description, 10);
    maxLength(path.description, 300);
    required(path.country);

    required(path.age);
    min(path.age, 18);
    max(path.age, 120);

    const now = new Date();
    const todayIso = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
    )
      .toISOString()
      .slice(0, 10);

    required(path.birthdate);
    validate(path.birthdate, ({ value }) => {
      const date = value();
      if (!date) return null;
      if (date > todayIso) return { kind: 'maxDate' };
      if (date < '1900-01-01') return { kind: 'minDate' };
      return null;
    });

    required(path.preferredTime);
    required(path.appointment);
    required(path.gender);

    required(path.attachment);
    validate(path.attachment, ({ value }) => {
      const file = value();
      if (!file) return null;
      if (file.size > 5 * 1024 * 1024) return { kind: 'fileTooLarge' };
      if (file.type !== 'application/pdf') return { kind: 'invalidFileType' };
      return null;
    });

    validate(path.acceptTerms, ({ value }) =>
      value() ? null : { kind: 'termsNotAccepted' },
    );
  });

  protected readonly countries: FormSelectOption[] = [
    { label: 'Brasil', value: 'BR', disabled: true },
    { label: 'Finlândia', value: 'FI' },
    { label: 'Indonésia', value: 'ID' },
    { label: 'Portugal', value: 'PT' },
  ];

  protected readonly genderOptions: FormRadioGroupOption[] = [
    { label: 'Masculino', value: 'MALE' },
    { label: 'Feminino', value: 'FEMALE' },
    { label: 'Outro', value: 'OTHER' },
    { label: 'Prefiro não informar', value: 'NOT_INFORMED' },
  ];

  protected async onSubmit(event: Event, context: FormContextDirective): Promise<void> {
    event.preventDefault();
    this.registered.set(false);

    await submit(this.registerForm, {
      action: async () => this.registered.set(true),
      onInvalid: () => context.requestAlertFocus(),
    });
  }
}

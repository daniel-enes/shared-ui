import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { form, maxLength, minLength, required } from '@angular/forms/signals';
import { FormInput } from '@daniel-enes/shared-ui';

interface FormInputModel {
  username: string;
}

@Component({
  selector: 'app-form-input-page',
  imports: [FormInput, JsonPipe],
  templateUrl: './form-input-page.html',
})
export class FormInputPage {
  protected readonly model = signal<FormInputModel>({ username: '' });
  protected readonly formatCharacterCount = (currentLength: number, maxLength: number) =>
    `${currentLength} de ${maxLength} caracteres`;

  protected readonly usernameForm = form(this.model, path => {
    required(path.username);
    minLength(path.username, 8);
    maxLength(path.username, 24);
  });
}

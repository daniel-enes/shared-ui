import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { form, maxLength, minLength, required } from '@angular/forms/signals';
import { FormTextarea } from '@daniel-enes/shared-ui';

interface FormTextareaModel {
  description: string;
}

@Component({
  selector: 'app-form-textarea-page',
  imports: [FormTextarea, JsonPipe],
  templateUrl: './form-textarea-page.html',
})
export class FormTextareaPage {
  protected readonly model = signal<FormTextareaModel>({ description: '' });
  protected readonly formatCharacterCount = (currentLength: number, maxLength: number) =>
    `${currentLength} de ${maxLength} caracteres`;

  protected readonly descriptionForm = form(this.model, path => {
    required(path.description);
    minLength(path.description, 10);
    maxLength(path.description, 300);
  });
}

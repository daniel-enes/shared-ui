import { Component, signal } from '@angular/core';
import { disabled, FormField, form, required } from '@angular/forms/signals';
import { FormFile } from '@daniel-enes/shared-ui';

interface FormFileModel {
  attachment: File | null;
}

@Component({
  selector: 'app-form-file-page',
  imports: [FormField, FormFile],
  templateUrl: './form-file-page.html',
})
export class FormFilePage {
  protected readonly model = signal<FormFileModel>({ attachment: null });
  protected readonly isDisabled = signal(false);

  protected readonly attachmentForm = form(this.model, path => {
    required(path.attachment);
    disabled(path.attachment, { when: () => this.isDisabled() });
  });
}

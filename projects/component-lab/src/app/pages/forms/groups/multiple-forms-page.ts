import { JsonPipe } from '@angular/common';
import { Component, signal, type WritableSignal } from '@angular/core';
import {
  email,
  form,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import type { FieldTree } from '@angular/forms/signals';
import { FormAlert, FormContextDirective, FormInput } from '@daniel-enes/shared-ui';

interface AccountModel {
  username: string;
  email: string;
}

@Component({
  selector: 'app-multiple-forms-page',
  imports: [FormAlert, FormContextDirective, FormInput, JsonPipe],
  templateUrl: './multiple-forms-page.html',
})
export class MultipleFormsPage {
  protected readonly firstModel = signal<AccountModel>({ username: '', email: '' });
  protected readonly secondModel = signal<AccountModel>({ username: '', email: '' });
  protected readonly firstSubmitted = signal(false);
  protected readonly secondSubmitted = signal(false);

  protected readonly firstForm = form(this.firstModel, path => {
    required(path.username);
    minLength(path.username, 8);
    required(path.email);
    email(path.email);
  });

  protected readonly secondForm = form(this.secondModel, path => {
    required(path.username);
    minLength(path.username, 8);
    required(path.email);
    email(path.email);
  });

  protected async onSubmit(
    event: Event,
    formTree: FieldTree<AccountModel>,
    submitted: WritableSignal<boolean>,
    context: FormContextDirective,
  ): Promise<void> {
    event.preventDefault();
    submitted.set(false);

    await submit(formTree, {
      action: async () => submitted.set(true),
      onInvalid: () => context.requestAlertFocus(),
    });
  }
}

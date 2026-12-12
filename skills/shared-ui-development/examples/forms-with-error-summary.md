# Explicit Signal Forms submission with an error summary

This consumer-owned form uses the native submit event and Angular Signal Forms'
`submit()` function. `uiFormContext` scopes Shared-UI alert focus coordination;
it does not perform validation or submission.

```ts
import { Component, signal } from '@angular/core';
import {
  form,
  required,
  submit,
} from '@angular/forms/signals';
import {
  FormAlert,
  FormContextDirective,
  FormInput,
} from '@daniel-enes/shared-ui';
import type { ValidationMessageConfig } from '@daniel-enes/shared-ui';

interface Profile {
  name: string;
}

@Component({
  standalone: true,
  imports: [FormAlert, FormContextDirective, FormInput],
  template: `
    <form
      uiFormContext
      #formContext="uiFormContext"
      novalidate
      (submit)="save($event, formContext)"
    >
      <ui-form-alert
        [form]="profileForm"
        [messages]="messages"
        title="The profile could not be saved."
        instructions="Review the issues below."
      />
      <ui-form-input
        [field]="profileForm.name"
        label="Name"
        fieldName="name"
        [messages]="messages"
        returnToAlertLabel="Return to error summary"
      />
      <button type="submit">Save profile</button>
    </form>
  `,
})
export class ProfileForm {
  readonly model = signal<Profile>({ name: '' });
  readonly messages: ValidationMessageConfig = {
    defaults: { required: 'Enter a name.' },
    fallback: 'Review the form.',
  };
  readonly profileForm = form(this.model, path => {
    required(path.name);
  });

  async save(event: Event, context: FormContextDirective): Promise<void> {
    event.preventDefault();
    await submit(this.profileForm, {
      action: async () => {
        await this.saveProfile(this.model());
      },
      onInvalid: () => context.requestAlertFocus(),
    });
  }

  private async saveProfile(profile: Profile): Promise<void> {
    // Call the consumer application's data service here.
    void profile;
  }
}
```

Keep `FormAlert` inside the same form as `uiFormContext`. The `fieldName`
matches the validation-message map key when field-specific messages are used.
`requestAlertFocus()` is invoked only for invalid submission.

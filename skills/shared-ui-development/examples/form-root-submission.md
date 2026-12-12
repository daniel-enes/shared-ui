# FormRoot submission

`FormRoot` belongs to Angular Signal Forms, not Shared-UI. Use it when the
consumer configures submission behavior in `form()`. In that flow, do not also
handle `(submit)` by calling `submit()` again.

```ts
import { Component, signal, viewChild } from '@angular/core';
import {
  FormRoot,
  form,
  required,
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
  imports: [FormRoot, FormAlert, FormContextDirective, FormInput],
  template: `
    <form [formRoot]="profileForm" uiFormContext>
      <ui-form-alert
        [form]="profileForm"
        [messages]="messages"
        title="The profile could not be saved."
        instructions="Review the issues below."
      />
      <ui-form-input
        [field]="profileForm.name"
        label="Name"
        [messages]="messages"
      />
      <button type="submit">Save profile</button>
    </form>
  `,
})
export class ProfileForm {
  private readonly context = viewChild(FormContextDirective);
  readonly model = signal<Profile>({ name: '' });
  readonly messages: ValidationMessageConfig = {
    defaults: { required: 'Enter a name.' },
    fallback: 'Review the form.',
  };
  readonly profileForm = form(this.model, path => {
    required(path.name);
  }, {
    submission: {
      action: async () => {
        await this.saveProfile(this.model());
      },
      onInvalid: () => this.context()?.requestAlertFocus(),
    },
  });

  private async saveProfile(profile: Profile): Promise<void> {
    // Call the consumer application's data service here.
    void profile;
  }
}
```

`FormRoot` connects the native form submission to the configured action.
`uiFormContext` provides per-form coordination for `FormAlert`; `onInvalid`
requests that alert's focus. Use one submission mechanism, not both this
pattern and an explicit submit handler.

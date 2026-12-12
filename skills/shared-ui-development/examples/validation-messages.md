# Global and local validation messages

Define messages in consumer application code. The library has no built-in
localized catalog; an unconfigured error with no matching fallback throws.

```ts
// validation-messages.ts
import type { ValidationError } from '@angular/forms/signals';
import type { ValidationMessageConfig } from '@daniel-enes/shared-ui';

export const validationMessages: ValidationMessageConfig = {
  fields: {
    email: {
      required: 'Enter an email address.',
      email: 'Enter a valid email address.',
    },
  },
  form: {
    credentialsMismatch: 'The credentials do not match.',
  },
  defaults: {
    required: 'This field is required.',
  },
  fallback: (error: ValidationError) =>
    `Review this value. Validation rule: ${error.kind}.`,
};
```

```ts
// app.config.ts
import type { ApplicationConfig } from '@angular/core';
import { UI_VALIDATION_MESSAGES } from '@daniel-enes/shared-ui';
import { validationMessages } from './validation-messages';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: UI_VALIDATION_MESSAGES, useValue: validationMessages },
  ],
};
```

A component can provide a partial local override:

```ts
import type { ValidationMessageConfig } from '@daniel-enes/shared-ui';

readonly localMessages: ValidationMessageConfig = {
  fields: {
    email: { required: 'A work email is required.' },
  },
};
```

Pass `[messages]="localMessages"` to the relevant field and `FormAlert` when
both should use that override. The local matching field/form entry wins, then
global field/form, local defaults, global defaults, local fallback, and global
fallback. Missing local entries still fall through to global configuration.
The function receives Angular's `ValidationError`; use only properties
supported by the installed Angular type and localize the resulting text.

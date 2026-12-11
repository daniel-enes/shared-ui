import type { ValueProvider } from '@angular/core';
import { UI_VALIDATION_MESSAGES } from '@daniel-enes/shared-ui';
import type { ValidationMessageConfig } from '@daniel-enes/shared-ui';

const validationMessages: ValidationMessageConfig = {
  defaults: {
    required: 'This field is required.',
    minLength: 'The value is too short.',
  },
  fallback: 'The value is invalid.',
};

export const validationMessageTestProvider: ValueProvider = {
  provide: UI_VALIDATION_MESSAGES,
  useValue: validationMessages,
};

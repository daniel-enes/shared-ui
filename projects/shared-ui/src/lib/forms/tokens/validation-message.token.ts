import { InjectionToken } from '@angular/core';

import {
  ValidationMessageConfig
} from '../models/validation-message.model';

/**
 * Provides application-localized validation messages to the library.
 */
export const UI_VALIDATION_MESSAGES =
  new InjectionToken<ValidationMessageConfig>(
    'UI_VALIDATION_MESSAGES'
  );
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  provideTheme,
  UI_VALIDATION_MESSAGES,
} from '@daniel-enes/shared-ui';
import type { ValidationMessageConfig } from '@daniel-enes/shared-ui';
import { routes } from './app.routes';

const validationMessages: ValidationMessageConfig = {
  defaults: {
    required: 'Este campo é obrigatório.',
    email: 'Informe um endereço de email válido.',
    minLength: 'O valor informado é muito curto.',
    maxLength: 'O valor informado é muito longo.',
    min: 'O valor informado é inferior ao permitido.',
    max: 'O valor informado é superior ao permitido.',
    pattern: 'O formato informado é inválido.',
  },
  fallback: 'O valor informado é inválido.',
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideTheme(),
    { provide: UI_VALIDATION_MESSAGES, useValue: validationMessages },
  ],
};

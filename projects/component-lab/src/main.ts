import { bootstrapApplication } from '@angular/platform-browser';
import { initializeTheme } from '@daniel-enes/shared-ui';
import { appConfig } from './app/app.config';
import { App } from './app/app';

initializeTheme();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));

import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { map } from 'rxjs';

const translatedTitle = (key: string): ResolveFn<string> => (route) => {
  const transloco = inject(TranslocoService);
  const requestedLang = route.pathFromRoot
    .map(snapshot => snapshot.paramMap.get('lang'))
    .find((lang): lang is string => lang !== null);
  const lang = requestedLang === 'en' || requestedLang === 'pt-BR'
    ? requestedLang
    : transloco.getActiveLang() ?? 'en';

  return transloco.load(lang).pipe(
    map(() => `${transloco.translate(key, {}, lang)} - shared-ui`)
  );
};

export const routes: Routes = [

  {
    path: '',
    redirectTo: '/en/docs/getting-started/introduction',
    pathMatch: 'full',
  },

  {
    path: ':lang',
    children: [

      {
        path: 'docs/getting-started/introduction',
        title: translatedTitle('getting-started.introduction.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/getting-started/introduction/introduction-page')
          .then(m => m.IntroductionPage),
      },

      {
        path: 'docs/getting-started/installation',
        title: translatedTitle('getting-started.installation.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/getting-started/installation/installation-page')
          .then(m => m.InstallationPage),
      },

      {
        path: 'docs/getting-started/configuration',
        title: translatedTitle('getting-started.configuration.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/getting-started/configuration/configuration-page')
          .then(m => m.ConfigurationPage),
      },

      {
        path: 'docs/getting-started/accessibility',
        title: translatedTitle('getting-started.accessibility.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/getting-started/accessibility/accessibility-page')
          .then(m => m.AccessibilityPage),
      },

      {
        path: 'docs/components/alerts/uialert',
        title: translatedTitle('components.uiAlert.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/components/alerts/uialert/uialert-page')
          .then(m => m.UiAlertPage),
      },

      {
        path: 'docs/components/buttons/uibutton',
        title: translatedTitle('components.uiButton.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/components/buttons/uibutton/uibutton-page')
          .then(m => m.UiButtonPage),
      },

      {
        path: 'docs/components/buttons/uibutton-link',
        title: translatedTitle('components.uiButtonLink.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/components/buttons/uibutton-link/uibutton-link-page')
          .then(m => m.UiButtonLinkPage),
      },

      {
        path: 'docs/components/forms/form-input',
        title: translatedTitle('components.formInput.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/components/forms/form-input/form-input-page')
          .then(m => m.FormInputPage),
      },

      {
        path: 'docs/components/forms/form-textarea',
        title: translatedTitle('components.formTextarea.title'),
        data: { availableLangs: ['en', 'pt-BR'] },
        loadComponent: () => import('./features/docs/components/forms/form-textarea/form-textarea-page')
          .then(m => m.FormTextareaPage),
      },

    ],
  },

  {
    path: '**',
    redirectTo: '/en/docs/getting-started/introduction',
  },

];

# shared-ui

`shared-ui` is a reusable Angular component library for application interfaces. It provides standalone components, directives, services, and supporting types with composable APIs and accessible interactions, without coupling components to a particular consumer application or business domain.

## Technology

Versions below are those declared by the workspace and resolved in its lockfile at the time these documents were written.

| Technology | Version |
| --- | --- |
| Angular and Angular CLI | 22.3.0 resolved |
| TypeScript | 6.0.3 resolved (`~6.0.2` declared) |
| RxJS | 7.8.2 resolved |
| Bootstrap | 5.3.9 resolved |
| Bootstrap Icons | 1.13.2 resolved |
| Vitest | 5.1.1 resolved |
| npm | 11.19.1 (`packageManager`) |

Angular package versions are managed through the root manifests and lockfile. A Node.js engine version is not pinned in the root package metadata.

## Compatibility and installation

The published package declares these peer dependency ranges:

- Angular packages (`@angular/common`, `core`, `forms`, `platform-browser`, and
  `router`): `^22.3.0`.
- Angular CDK: `^22.3.0`.
- Bootstrap: `^5.3.9`.
- RxJS: `^7.4.0`.

Install the package in an Angular application:

```sh
npm install @daniel-enes/shared-ui
```

The library declares peer dependencies on `@angular/common`, `@angular/core`,
`@angular/forms`, `@angular/platform-browser`, `@angular/router`, Angular CDK,
Bootstrap, and RxJS. The Angular packages and RxJS are normally already present
in an Angular application; ensure their versions satisfy the ranges above.
Angular CDK is used by `UiTooltip` and `UiPopover`, Bootstrap is used for the
library's visual styles and by `UiModal`, and RxJS is used by overlay behavior.
Install any missing peer dependencies with:

```sh
npm install @angular/cdk@^22.3.0 bootstrap@^5.3.9
```

Bootstrap Icons are used by the library interface but are not declared as a
dependency or peer dependency. Install the icon package separately:

```sh
npm install bootstrap-icons@^1.13.2
```

In the consuming application's `src/styles.scss`, load Bootstrap's styles and
the icon font:

```scss
@import 'bootstrap/dist/css/bootstrap.min.css';
@import 'bootstrap-icons/font/bootstrap-icons.css';
```

Bootstrap CSS supplies the styles, grid, utilities, and visual classes used by
the components. Bootstrap Icons supplies the icons used in the interface.

Bootstrap JavaScript is not needed for components that use CSS or implement
their own behavior. `UiModal` is the exception: it imports Bootstrap's Modal
JavaScript module directly from the `bootstrap` peer dependency. Do not add a
global Bootstrap JavaScript bundle for this library.

## Repository structure

- `projects/shared-ui/` — reusable library source, public exports, component styles, and unit tests.
- `projects/component-lab/` — internal, interactive catalogue for trying the actual library components and their public APIs.
- `projects/showcase/` — public-facing documentation application. It remains in the workspace but is currently paused; preserve it unless a task explicitly requests changes.
- `temporary/demos/` — designated temporary demo area to preserve. This directory was not present in the checkout inspected for this README.

The root `angular.json` defines the Angular CLI projects and their build and unit-test targets. The library's public entry point is `projects/shared-ui/src/public-api.ts`.

## Library catalogue

The following symbols are exported from the library's public API.

### Forms

Components: `FormInput`, `FormAlert`, `FormTextarea`, `FormSelect`, `FormNumber`, `FormDate`, `FormTime`, `FormDateTime`, `FormCheckbox`, `FormRadioGroup`, `FormSwitch`, `FormFieldGroup`, and `FormFile`.

Supporting exports: `FormContextDirective`, `ValidationMessageService`, `UI_VALIDATION_MESSAGES`, `ValidationMessageConfig`, `ValidationMessageMap`, `ValidationMessageValue`, `FormSelectOption`, and `FormRadioGroupOption`.

### Buttons and links

Components: `UiButton` and `UiButtonLink`.

Types: `UiButtonSize`, `UiButtonVariant`, and `RouterLinkTarget`.

### Feedback

Component: `UiAlert`.

Type: `UiAlertVariant`.

### Data and results

Components: `UiFilterPanel`, `UiResultsRegion`, `UiPagination`,
`UiPageSizeSelector`, `UiPaginationSummary`, `UiPageJump`, and `UiPaginator`.

Types: `UiPageJumpLabels`, `UiPageSizeSelectorLabels`, `UiPaginationAction`,
`UiPaginationActionLabel`, `UiPaginationControlPresentation`,
`UiPaginationControlTemplates`, `UiPaginationLabels`, `UiPaginationRange`,
`UiPaginationSummaryFormatter`, `UiPaginationSummaryLabels`, and
`UiPaginatorLabels`.

Directive: `UiFilterPanelActions`.

### Overlays

Components and service: `UiModal`, `UiConfirmDialogHost`,
`UiConfirmDialogService`, `UiTooltip`, and `UiPopover`.

Types: `UiModalBackdrop`, `UiModalFullscreen`, `UiModalSize`, `UiConfirmDialogOptions`, and `UiConfirmDialogData`.

### Navigation

Components: `UiSidebar`, `UiSidebarGroup`, and `UiSidebarLink`.

Projection directives: `UiSidebarHeader`, `UiSidebarNavigation`, `UiSidebarFooter`, and `UiSidebarGroupIcon`.

### Theme

Service: `ThemeService`.

Provider and initializer: `provideTheme()` and `initializeTheme()`.

Types: `ThemeConfig`, `ThemePreference`, and `EffectiveTheme`.

`UiBreadcrumbs` and `BreadcrumbItem` are also public navigation exports.

## Usage examples

Import standalone components from the `@daniel-enes/shared-ui` package entry
point and add them to the consuming standalone component's `imports`.

### Button

```ts
import { UiButton } from '@daniel-enes/shared-ui';
```

```html
<ui-button text="Save changes" variant="primary" (clicked)="save()" />
```

### Signal Forms input

`FormInput` integrates with Angular Signal Forms through its `field` input:

```ts
import { signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { FormInput } from '@daniel-enes/shared-ui';

readonly model = signal({ username: '' });
readonly userForm = form(this.model, (path) => required(path.username));
```

```html
<ui-form-input [field]="userForm.username" label="Username" />
```

### Sidebar composition

`UiSidebar` exposes projection slots and two-way state for collapse and the mobile drawer. Define `collapsed` and `mobileOpen` as signals in the consuming component:

```ts
import { signal } from '@angular/core';
import {
  UiSidebar,
  UiSidebarFooter,
  UiSidebarGroup,
  UiSidebarHeader,
  UiSidebarLink,
  UiSidebarNavigation,
} from '@daniel-enes/shared-ui';

readonly collapsed = signal(false);
readonly mobileOpen = signal(false);
```

```html
<ui-sidebar
  [collapsed]="collapsed()"
  (collapsedChange)="collapsed.set($event)"
  [mobileOpen]="mobileOpen()"
  (mobileOpenChange)="mobileOpen.set($event)"
  ariaLabel="Main navigation"
>
  <div uiSidebarHeader>Application</div>
  <nav uiSidebarNavigation aria-label="Main navigation">
    <ui-sidebar-group label="Projects">
      <a uiSidebarLink href="/projects">All projects</a>
      <a uiSidebarLink href="/projects/recent">Recent</a>
    </ui-sidebar-group>
  </nav>
  <div uiSidebarFooter>Signed in</div>
</ui-sidebar>
```

### Confirmation dialog

Render `UiConfirmDialogHost` once in the application shell, then inject `UiConfirmDialogService` and call `confirm()` with the message and any supported options. The method resolves to `Promise<boolean>`.

```ts
const confirmed = await this.confirmDialog.confirm({
  title: 'Delete project',
  message: 'Delete this project?',
  confirmText: 'Delete',
  cancelText: 'Cancel',
  confirmVariant: 'danger',
});
```

## Theme management

The shared theme mechanism separates the selected preference from the theme that is actually applied:

- `ThemePreference` is `'light' | 'dark' | 'system'`.
- `EffectiveTheme` is `'light' | 'dark'`.
- When `system` is selected, `ThemeService` resolves the effective theme from `prefers-color-scheme` and reacts to later system changes.
- The effective value, never `system`, is written to the configured attribute on `document.documentElement`.

Register `provideTheme()` in the application's environment providers and call `initializeTheme()` synchronously before `bootstrapApplication()`:

```ts
// app.config.ts
import { provideTheme } from '@daniel-enes/shared-ui';

export const appConfig = {
  providers: [provideTheme()],
};
```

```ts
// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { initializeTheme } from '@daniel-enes/shared-ui';
import { appConfig } from './app/app.config';
import { App } from './app/app';

initializeTheme();
bootstrapApplication(App, appConfig);
```

`initializeTheme()` applies the stored or system-derived effective theme before Angular bootstraps. The service then manages ongoing preference changes:

```ts
import { inject } from '@angular/core';
import { ThemeService } from '@daniel-enes/shared-ui';
import type { ThemePreference } from '@daniel-enes/shared-ui';

export class ThemeControls {
  private readonly themeService = inject(ThemeService);

  readonly selectedTheme = this.themeService.selectedTheme;
  readonly effectiveTheme = this.themeService.effectiveTheme;

  setTheme(theme: ThemePreference): void {
    this.themeService.setTheme(theme);
  }
}
```

`selectedTheme` is a read-only signal of the user's preference; `effectiveTheme` is a read-only computed signal of the applied `light` or `dark` result. A consumer's interface should use `selectedTheme` to mark the selected option and can display `effectiveTheme` separately. The library intentionally does not prescribe a theme-toggle component or labels.

### Configuration and persistence

`ThemeConfig` currently supports only `storageKey` and `documentAttribute`. Defaults are `shared-ui-theme` and `data-theme`. If an application customizes either value, define one config object and pass it to both APIs:

```ts
import type { ThemeConfig } from '@daniel-enes/shared-ui';

export const themeConfig: ThemeConfig = {
  storageKey: 'portal-theme',
  documentAttribute: 'data-theme',
};
```

```ts
initializeTheme(themeConfig);
```

```ts
provideTheme(themeConfig);
```

Only `light`, `dark`, and `system` are accepted. Missing or invalid stored values resolve to `system`; selecting `system` removes the storage key, while explicit `light` and `dark` preferences are persisted. The service listens for storage events for the configured key and updates its in-memory state when another tab changes or removes that preference.

The service guards browser-only APIs. If `localStorage` is unavailable or throws, the in-memory preference still changes but cannot be persisted; storage failures are reported with a warning. Without `matchMedia`, `system` resolves to `light` and cannot react to OS changes. The initializer falls back to `light` when the system preference cannot be read, and does nothing if there is no document to update.

`initializeTheme()` runs before Angular bootstrap, but it runs only after the application JavaScript has loaded and does not guarantee application before the browser's first paint. To prevent a first-paint flash, an application may also need a synchronous script in its HTML `<head>`; keep that script aligned with the same storage key, accepted values, and document attribute. The library does not generate or inject this script. Browser API guards are not a claim of complete SSR or hydration support.

## Internationalization

The library has no translation service or i18n-framework dependency. The
consumer supplies localized visible text, accessible names, validation messages,
and formatted counters through component inputs or projected content. In
particular, provide required labels such as `UiResultsRegion.label`,
`UiBreadcrumbs.ariaLabel`, `UiModal.closeLabel`, and `UiSidebar` control labels.
`UiFilterPanel.activeFilterCountLabel` and pagination formatters receive
consumer-formatted text; the library does not apply pluralization rules.

Configure validation messages explicitly, including a localized fallback:

```ts
import { UI_VALIDATION_MESSAGES } from '@daniel-enes/shared-ui';
import type { ValidationMessageConfig } from '@daniel-enes/shared-ui';

const validationMessages: ValidationMessageConfig = {
  defaults: {
    required: 'This field is required.',
  },
  fallback: 'The value is invalid.',
};

providers: [
  { provide: UI_VALIDATION_MESSAGES, useValue: validationMessages },
];
```

The library intentionally has no language fallback. Missing validation messages
for displayed errors produce an explicit configuration error rather than an
implicit-language message.

## Component Lab

The Component Lab is the executable catalogue for the library. It demonstrates real exported components rather than substitutes, and its pages are useful references for composition, configuration, and interactive behavior. Consult the corresponding page when changing a component, and keep a demo aligned with the public API when updating that demo is within task scope.

The public hosted URL has not been established yet and is **pending**. To run
the catalogue locally, use `npm start -- component-lab` after installing the
workspace dependencies and building `shared-ui`.

### Theme integration

The Component Lab is a consumer example of the shared theme API. Its [app configuration](projects/component-lab/src/app/app.config.ts) registers `provideTheme()`, and [main.ts](projects/component-lab/src/main.ts) calls `initializeTheme()` before bootstrapping Angular. The root [App component](projects/component-lab/src/app/app.ts) injects `ThemeService`; its header controls in [app.html](projects/component-lab/src/app/app.html) offer Light, Dark, and System.

The radio selection follows `selectedTheme()`, so System remains selected when the OS changes. The adjacent applied-theme label and the app's `data-bs-theme` binding follow `effectiveTheme()`. `ThemeService` applies `data-theme` on the document root; the Component Lab keeps its own light/dark color tokens in [styles.scss](projects/component-lab/src/styles.scss).

The Lab calls `initializeTheme()` before Angular bootstrap, but does not thereby guarantee pre-paint initialization. Its theme selector is application UI; the shared library remains responsible for preference persistence, system resolution, and cross-tab synchronization.

The workspace maps `@daniel-enes/shared-ui` to `dist/shared-ui`; build the
Angular project before building or testing an application that imports the
library. The legacy `shared-ui` TypeScript alias remains for the unchanged
Showcase project. In build and test commands below, `shared-ui` is the Angular
workspace project name, not the npm package name.

## Development

Install dependencies from the lockfile:

```sh
npm ci
```

Build and test the library:

```sh
npm run build -- shared-ui
npm run test -- shared-ui
```

Build and test the Component Lab (after building the library):

```sh
npm run build -- component-lab
npm run test -- component-lab
```

These commands use the existing root `build` and `test` scripts with Angular CLI project names. Tests use Angular `TestBed` and Vitest. There is no root lint script declared in `package.json`.

## Styling and accessibility

The consuming application must load Bootstrap CSS as described above. Components
also use component styles and, where appropriate, CSS custom properties with
fallbacks. Preserve theme contrast and visible focus when overriding those styles.

The implementation uses native controls and semantic markup, accessible labels and ARIA where needed, keyboard interactions, and focus management in interactive components such as the modal and sidebar drawer. `UiAlert` uses a polite status announcement. These are component-level behaviors, not a claim of blanket WCAG certification; verify the consumer's composition and content as well.

## License

This project is distributed under the MIT License. See [LICENSE](LICENSE).

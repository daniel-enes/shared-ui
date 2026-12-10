# shared-ui

`shared-ui` is an Angular workspace for building reusable UI components and demonstrating their real use. Its primary deliverable is the `shared-ui` library: standalone components, directives, services, and supporting types for Angular applications. The library aims to provide composable APIs, consistent behavior, and accessible interactions without coupling its components to a particular consumer application.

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

### Overlays

Components and service: `UiModal`, `UiConfirmDialogHost`, and `UiConfirmDialogService`.

Types: `UiModalBackdrop`, `UiModalFullscreen`, `UiModalSize`, `UiConfirmDialogOptions`, and `UiConfirmDialogData`.

### Navigation

Components: `UiSidebar`, `UiSidebarGroup`, and `UiSidebarLink`.

Projection directives: `UiSidebarHeader`, `UiSidebarNavigation`, `UiSidebarFooter`, and `UiSidebarGroupIcon`.

### Starter scaffold

`SharedUi` is also exported from the generated library starter file. It is scaffolding, not a component feature catalogue.

## Usage examples

Import standalone components from the `shared-ui` package entry point and add them to the consuming standalone component's `imports`.

### Button

```ts
import { UiButton } from 'shared-ui';
```

```html
<ui-button text="Save changes" variant="primary" (clicked)="save()" />
```

### Signal Forms input

`FormInput` integrates with Angular Signal Forms through its `field` input:

```ts
import { signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { FormInput } from 'shared-ui';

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
} from 'shared-ui';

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
  message: 'Delete this project?',
  confirmVariant: 'danger',
});
```

## Component Lab

The Component Lab is the executable catalogue for the library. It demonstrates real exported components rather than substitutes, and its pages are useful references for composition, configuration, and interactive behavior. Consult the corresponding page when changing a component, and keep a demo aligned with the public API when updating that demo is within task scope.

The workspace maps the `shared-ui` import to `dist/shared-ui`; build the library before building or testing an application that imports it.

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

Bootstrap CSS is a library peer dependency and the workspace applications load Bootstrap CSS and Bootstrap Icons through their Angular build configuration. Components also use component styles and, where appropriate, CSS custom properties with fallbacks. `UiModal` imports Bootstrap's Modal JavaScript module directly; do not assume the library has no Bootstrap JavaScript integration.

The implementation uses native controls and semantic markup, accessible labels and ARIA where needed, keyboard interactions, and focus management in interactive components such as the modal and sidebar drawer. `UiAlert` uses a polite status announcement. These are component-level behaviors, not a claim of blanket WCAG certification; verify the consumer's composition and content as well.

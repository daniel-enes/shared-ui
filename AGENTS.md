# Instructions for AI agents

Treat direct prohibitions and required workflow steps below as mandatory.
Recommendations such as "prefer" or "when appropriate" allow justified
exceptions; explain any material deviation.

## 1. Repository architecture

- `projects/shared-ui` is the reusable Angular infrastructure: components, directives, services, styles, and public exports.
- `projects/component-lab` is the internal, executable catalogue. It should demonstrate the actual library components and their public APIs.
- `projects/showcase` is the public documentation application. It is currently paused; do not modify it without an explicit request.
- `temporary/demos/` is a preservation area. Do not remove or reorganize it if present. It was not present in the checkout inspected when these instructions were written.

Treat the current source and `projects/shared-ui/src/public-api.ts` as authoritative. Keep documentation and examples clear about what is implemented; do not present proposals or planned work as existing functionality.
- Keep business rules, application data, HTTP requests, and route configuration in consumer applications. Shared UI components provide reusable presentation and interaction behavior without assuming a consumer's domain.
- Import published library APIs from the package root. Do not make consumer code depend on internal source paths.

## Theme system

- Theme preference resolution and persistence belong to `projects/shared-ui`. Consumer applications should use its public `provideTheme()`, `initializeTheme()`, and `ThemeService` APIs.
- Do not duplicate validation, persistence, system-preference resolution, or `matchMedia` observation in consumer applications.
- Theme color tokens, palettes, and visual identity belong to each consuming application, not to the shared service.
- Theme-toggle controls remain application-specific unless a future architecture decision explicitly moves them into the library.
- Calling `initializeTheme()` in `main.ts` before `bootstrapApplication()` is not a guarantee of application before the browser's first paint. Treat any synchronous `<head>` initializer as a separate requirement and keep its settings aligned with the shared API.
- Test `ThemeService` behavior in `shared-ui`. Consumer applications should focus tests on provider wiring, service consumption, UI state, and integration with their own translations and styles.

## 2. Angular and TypeScript conventions

- Follow the Angular and TypeScript versions configured by the workspace. The current lockfile resolves Angular 22.3.0 and TypeScript 6.0.3; do not update dependencies as incidental cleanup.
- Components are generally standalone. Follow the existing component metadata and import patterns.
- Angular Signals are common. Use `input()`, `model()`, `output()`, and `computed()` when they suit the component's reactive API; existing code has justified variations, so do not impose a signal conversion unrelated to the task.
- Use Angular Signal Forms for form state and validation when following the library's established form patterns. Form controls consume their `FieldTree`; keep validation messages configurable and do not duplicate form state inside presentation components.
- `FormRoot` belongs to Angular Signal Forms (`@angular/forms/signals`), not Shared UI. It is an optional integration for native form submission, not a requirement for every form. Use it when `form()` configures submission behavior; when a consumer handles `(submit)` and calls `submit()` explicitly, keep that single submission path rather than invoking it a second time through `FormRoot`.
- `FormContextDirective` and `FormAlert` have complementary responsibilities: the directive provides per-form alert/focus coordination, while the alert presents the form's error summary. For invalid submission, connect `onInvalid` to `requestAlertFocus()` when the consumer wants the summary focused. Neither replaces Signal Forms validation or message configuration.
- Most components keep TypeScript, HTML template, SCSS, and spec files together in a feature directory. Follow nearby examples; simple scaffolding or existing exceptions may use a different form.
- Organize code by component or feature, with descriptive kebab-case file and directory names. Keep templates, styles, and logic consistent with the patterns in the relevant feature.
- Add or change public exports only when required by the task and after checking whether existing exports already provide the needed API.
- `FormInputType` and `FormSwitchLabelPosition` are approved public types. Keep their exports in `projects/shared-ui/src/public-api.ts` and use the package-root entry point in consumer examples.

## 3. Developing reusable components

- Build components for reuse across Angular applications. Avoid coupling library code to Component Lab, Showcase, a particular route, or consumer-specific state.
- Keep public APIs small, coherent, and consistent with existing inputs, models, outputs, and types. Do not expose implementation details without a demonstrated need.
- Prefer composition and content projection where consumers need to provide content.
- Avoid direct Angular Router dependencies unless the feature requires router integration and the API boundary is justified. `UiButtonLink` is an existing router-integrated component; do not infer that every navigation component should depend on the router.
- Search for comparable components, services, directives, and utility types before adding a new abstraction. Reuse shared behavior rather than duplicating it.
- Preserve existing consumers and behavior. Analyze call sites before replacing an implementation or changing a public API.

## 4. Styling

- Bootstrap CSS is a peer dependency and is used by workspace applications. Reuse established Bootstrap conventions where appropriate, while keeping component-specific selectors scoped and styles encapsulated.
- Use CSS custom properties when they provide a useful theming surface, and retain sensible fallbacks where established by the component.
- Respect existing responsive behavior, theme-related styles, visible focus states, and `prefers-reduced-motion` handling. Check related component styles before introducing new global rules.
- `UiModal` imports Bootstrap's Modal JavaScript module directly. Do not describe the library as entirely free of Bootstrap JavaScript integration or add a global Bootstrap JS bundle without a concrete requirement.
- Bootstrap Icons are configured by the applications; do not turn an application-level icon choice into an unnecessary library dependency.
- Do not add dependencies or global styling requirements without a clear, task-related justification.

## 5. Accessibility

- Prefer native semantic HTML and platform behavior. Provide labels and accessible names for interactive controls; use ARIA only when native semantics do not convey the required meaning.
- Support keyboard interaction and visible focus. Preserve focus management, focus restoration, Escape behavior, and modal/drawer semantics when changing interactive components.
- Consider screen-reader announcements and avoid redundant live regions. Check existing ARIA and announcement behavior before adding another mechanism.
- Maintain readable contrast and respect reduced-motion preferences. Do not claim complete WCAG conformance based only on component unit tests.
- Test accessibility-relevant behavior where practical, including accessible names, keyboard interactions, focus movement, and important state announcements.

## 6. Tests

- Tests use Angular `TestBed`, Vitest, and colocated `*.spec.ts` files. Follow the nearest existing tests and the workspace test configuration.
- Add or update focused tests for behavior changed by the task: rendering, inputs/outputs, interactions, state transitions, accessibility behavior, and relevant edge cases.
- Prefer observable outcomes over implementation details. Avoid fragile tests that rely on arbitrary timeouts or incidental markup.
- The root scripts accept Angular project names: `npm run test -- shared-ui` and `npm run test -- component-lab`. Build `shared-ui` first for application targets that resolve it from `dist/shared-ui`.

## 7. Component Lab

- Consult the relevant Component Lab page before changing an existing library component; it shows real integration patterns and may expose consumer-visible behavior.
- Use actual exported library components in demonstrations. Do not replace them with mocks or simplified lookalikes.
- Keep examples consistent with the supported public API and show useful variations without creating new public API solely for visual experimentation.
- When a component change includes a demo update in the task scope, update its Component Lab page and relevant tests. Do not expand an unrelated library task into a general catalogue refactor.
- Treat the Component Lab as a practical reference, not as a reason to couple library code to application implementation details.
- The integrated Filtered List (filters, results, and pagination) and Sidebar + Angular Router demonstrations already exist. Preserve them as implemented examples; do not describe them as pending work or move their application-owned data, search, or route responsibilities into Shared UI.

## 8. Change boundaries

- Do not modify `projects/showcase` unless explicitly requested.
- Preserve `temporary/demos/` if it exists. Do not remove or reorganize it.
- Make only changes needed for the requested task. Avoid unrelated refactors, configuration changes, and dependency additions.
- Do not change public APIs without a task-related reason. Keep dependent call sites and tests consistent when a public change is necessary.
- Preserve pre-existing work, source behavior, and tests. Do not replace existing implementations without examining their consumers.
- Do not commit or push unless explicitly requested.

## 9. Required workflow

1. Inspect the current implementation, relevant tests, public exports, and repository status before editing.
2. Identify the requested behavior, scope, affected files, and existing changes that must be preserved.
3. Implement only the requested change, following local patterns.
4. Create or update focused tests for the changed behavior.
5. During the initial implementation phase, do not run tests, builds, or serve commands. First inspect the changes and generate a patch for static review.
6. Inspect `git status` before and after the implementation. Review the patch for accidental scope expansion, and provide it for review.
7. Wait for static review approval before running targeted tests or builds. If validation finds an issue, fix it and repeat the review before further validation.
8. Follow explicit task-specific validation restrictions; approval to validate a patch does not authorize unrelated projects or commands.

Generate the complete patch using:

```sh
mkdir -p temp
rm -f temp/changes.patch
git add -N .
git diff HEAD > temp/changes.patch
```

Never discard pre-existing changes. Do not use `git reset`, `git checkout`, or destructive cleanup commands to restore or clean the workspace. The patch-generation command's `git add -N .` is for including untracked files in the diff; do not stage or commit changes unless requested.

## 10. Documentation boundaries

- Keep this file focused on mandatory repository-wide agent guidance and durable architectural decisions. Do not turn it into a full API reference or duplicate task-specific Agent Skills.
- Keep the root README focused on project orientation, installation, and basic usage. The library README is the package-facing guide.
- When future documentation is requested, use `llms.txt` as a documentation index, `references/` for detailed technical material, and `examples/` for runnable or otherwise verifiable examples based on public APIs. Keep Skills specialized to a task and link to references instead of copying extensive technical guidance.
- Do not create or update these future documentation resources unless the task explicitly asks for them.

# Actions and Router links

Use `UiButton` for actions and `UiButtonLink` for internal Router navigation.
The application must register its routes with Angular Router.

```ts
import { Component } from '@angular/core';
import { UiButton, UiButtonLink } from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [UiButton, UiButtonLink],
  template: `
    <ui-button
      type="button"
      text="Refresh"
      variant="outline-primary"
      (clicked)="refresh()"
    />

    <ui-button-link
      routerLink="/reports"
      text="Open reports"
      variant="secondary"
    />
  `,
})
export class Actions {
  refresh(): void {
    // Run the consumer application's action.
  }
}
```

`clicked` is the action component's output; `UiButtonLink` requires a concrete
`routerLink` destination. Provide an accessible text label or `ariaLabel` for
icon-only controls. Configure Router with the consumer's route table; the
library does not define routes.

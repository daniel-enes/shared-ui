# Popover interativo com abertura controlada

Este exemplo usa um `TemplateRef` para incluir uma ação no painel. O model
`uiPopoverOpen` acompanha a abertura pelo acionador e permite que a aplicação
também feche o popover externamente.

```ts
import { Component, signal } from '@angular/core';
import { UiPopover } from '@daniel-enes/shared-ui';
import type { UiPopoverPosition } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-popover-example',
  imports: [UiPopover],
  templateUrl: './popover-example.html',
})
export class PopoverExample {
  readonly open = signal(false);
  readonly position = signal<UiPopoverPosition>('bottom');
  readonly actionCount = signal(0);
}
```

```html
<ng-template #details>
  <p>O registro será incluído na próxima exportação.</p>
  <button
    type="button"
    (click)="actionCount.update(count => count + 1)"
  >
    Marcar para exportação
  </button>
</ng-template>

<button
  type="button"
  [uiPopover]="details"
  [uiPopoverPosition]="position()"
  [(uiPopoverOpen)]="open"
>
  Opções do registro
</button>

<button type="button" (click)="open.set(false)" [disabled]="!open()">
  Fechar pelo consumidor
</button>

<p role="status">Ações escolhidas: {{ actionCount() }}</p>
```

O popover foca o primeiro controle tabbable ao abrir, mas não prende Tab. Escape
fecha e devolve o foco ao acionador; um clique fora fecha sem deslocar o foco da
ação externa escolhida.

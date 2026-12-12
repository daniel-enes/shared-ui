# Tooltip informativo

Este exemplo associa uma descrição já existente ao tooltip e permite ajustar a
posição preferida e os atrasos. Passe o ponteiro ou use Tab para focar o botão;
o tooltip não substitui seu nome acessível.

```ts
import { Component, signal } from '@angular/core';
import { UiTooltip } from '@daniel-enes/shared-ui';
import type { UiTooltipPosition } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-tooltip-example',
  imports: [UiTooltip],
  templateUrl: './tooltip-example.html',
})
export class TooltipExample {
  readonly position = signal<UiTooltipPosition>('top');
  readonly showDelay = signal(300);
  readonly hideDelay = signal(100);
}
```

```html
<p id="record-help">Identificador atribuído ao registro após salvar.</p>

<button
  type="button"
  aria-describedby="record-help"
  [uiTooltip]="'O identificador não pode ser editado.'"
  [uiTooltipPosition]="position()"
  [uiTooltipShowDelay]="showDelay()"
  [uiTooltipHideDelay]="hideDelay()"
>
  Identificador do registro
</button>
```

`UiTooltip` acrescenta o ID do painel ao `aria-describedby` enquanto está
visível e preserva `record-help`. A posição configurada é preferencial; próximo
às bordas, o CDK pode escolher uma alternativa para manter o painel na viewport.

O conteúdo pode ser um `TemplateRef` informativo:

```html
<ng-template #shortHint>
  <span>O horário é exibido no fuso local.</span>
</ng-template>

<button type="button" [uiTooltip]="shortHint">Horário</button>
```

Não inclua controles interativos nesse template. Para conteúdo com ações,
considere `UiPopover`.

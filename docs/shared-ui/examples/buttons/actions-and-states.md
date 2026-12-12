# Exemplo: variantes, tamanhos e estados de ação

Este exemplo usa `UiButton` para representar ações, tratar o output `clicked`
e mostrar estados desabilitado e carregando. As variantes e os tamanhos são
tipados pelos exports públicos.

## Componente

```ts
import { Component, signal } from '@angular/core';
import {
  UiButton,
  type UiButtonSize,
  type UiButtonVariant,
} from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [UiButton],
  templateUrl: './button-actions.html',
})
export class ButtonActions {
  readonly variants: UiButtonVariant[] = [
    'primary',
    'secondary',
    'success',
    'danger',
    'outline-primary',
    'outline-secondary',
  ];
  readonly sizes: UiButtonSize[] = ['sm', 'lg'];
  readonly clicks = signal(0);
  readonly saving = signal(false);

  recordClick(): void {
    this.clicks.update(count => count + 1);
  }

  simulateSave(): void {
    if (this.saving()) {
      return;
    }

    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 800);
  }
}
```

## Template

```html
<section aria-labelledby="variant-heading">
  <h2 id="variant-heading">Variantes</h2>
  @for (variant of variants; track variant) {
    <ui-button
      [text]="variant"
      [variant]="variant"
      (clicked)="recordClick()"
    />
  }
</section>

<section aria-labelledby="size-heading">
  <h2 id="size-heading">Tamanhos</h2>
  <ui-button text="Padrão" variant="primary" (clicked)="recordClick()" />
  @for (size of sizes; track size) {
    <ui-button
      [text]="size"
      [size]="size"
      variant="outline-primary"
      (clicked)="recordClick()"
    />
  }
</section>

<section aria-labelledby="state-heading">
  <h2 id="state-heading">Estados</h2>
  <ui-button
    text="Desabilitado"
    variant="secondary"
    [disabled]="true"
  />
  <ui-button
    text="Salvar"
    icon="bi bi-save"
    variant="success"
    [loading]="saving()"
    loadingMessage="Salvando..."
    (clicked)="simulateSave()"
  />
  <ui-button
    icon="bi bi-trash"
    ariaLabel="Excluir registro"
    variant="outline-danger"
    (clicked)="recordClick()"
  />
  <p role="status">Ações ativadas: {{ clicks() }}</p>
</section>
```

O tamanho padrão não adiciona `btn-sm` nem `btn-lg`. Durante o exemplo de
salvamento, `loading` desabilita o botão e impede novos eventos até o estado
voltar a `false`. O botão apenas com ícone recebe um `ariaLabel`; a aplicação
também precisa carregar o stylesheet dos ícones usados.

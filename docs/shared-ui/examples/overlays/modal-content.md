# Modal com conteúdo projetado e ações

Este exemplo mantém `open` no consumidor e projeta conteúdo no corpo e ações no
slot `modal-footer`. O título fornece o nome acessível do diálogo; `closeLabel`
nomeia o botão de fechamento.

```ts
import { Component, signal } from '@angular/core';
import { UiModal } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-edit-item',
  imports: [UiModal],
  templateUrl: './edit-item.html',
})
export class EditItem {
  readonly modalOpen = signal(false);
  readonly status = signal('');

  save(): void {
    this.status.set('Item salvo.');
    this.modalOpen.set(false);
  }
}
```

```html
<button type="button" (click)="modalOpen.set(true)">Editar item</button>
<p role="status">{{ status() }}</p>

<ui-modal
  [open]="modalOpen()"
  (openChange)="modalOpen.set($event)"
  title="Editar item"
  closeLabel="Fechar diálogo"
  size="lg"
  [centered]="true"
  [backdrop]="'static'"
>
  <p>Edite os dados do item neste conteúdo fornecido pela aplicação.</p>
  <label for="item-name">Nome</label>
  <input id="item-name" />

  <div modal-footer>
    <button type="button" (click)="modalOpen.set(false)">Cancelar</button>
    <button type="button" (click)="save()">Salvar</button>
  </div>
</ui-modal>
```

O botão de cabeçalho do componente também fecha o modal e sincroniza
`openChange`. O backdrop estático impede que um clique fora feche o diálogo; os
botões continuam disponíveis como ações explícitas.

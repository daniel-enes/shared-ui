# Overlays e diálogos

Este guia documenta as APIs públicas de `UiModal` e do fluxo de confirmação
composto por `UiConfirmDialogService` e `UiConfirmDialogHost`. A aplicação
consumidora controla quando abrir um modal, fornece seu conteúdo e decide o que
fazer com o resultado de uma confirmação.

## Importações públicas

```ts
import {
  UiConfirmDialogHost,
  UiConfirmDialogService,
  UiModal,
} from '@daniel-enes/shared-ui';
import type {
  UiButtonVariant,
  UiConfirmDialogData,
  UiConfirmDialogOptions,
  UiModalBackdrop,
  UiModalFullscreen,
  UiModalSize,
} from '@daniel-enes/shared-ui';
```

`UiModal` é o modal de conteúdo projetado. Para uma confirmação padronizada com
resultado booleano, use o serviço e o host próprios; não é necessário instanciar
`UiModal` para cada confirmação.

## `UiModal`

### Responsabilidade e composição

`UiModal` fornece a estrutura de diálogo, o cabeçalho com botão de fechamento, a
área de conteúdo e uma área de rodapé opcional. A aplicação projeta seu conteúdo:

- filhos sem seletor de projeção aparecem no corpo do modal;
- elementos com o atributo `modal-footer` aparecem no rodapé;
- sem conteúdo projetado no rodapé, a área fica oculta.

O componente controla o ciclo de vida visual do modal e sincroniza sua abertura
com o estado do consumidor. Ele não fornece conteúdo, botões de ação de negócio
ou uma estratégia de formulários.

### API pública

| API | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `open` / `openChange` | model / output `boolean` | Model de abertura; começa `false`. |
| `title` | input `string` | `''`; título visível opcional. |
| `ariaLabel` | input `string` | `''`; nome acessível alternativo quando não há título. |
| `closeLabel` | input `string` | Obrigatória; nome acessível do botão de fechamento. |
| `size` | input `UiModalSize \| undefined` | Sem tamanho adicional; opções `'sm'`, `'lg'` e `'xl'`. |
| `centered` | input `boolean` | `false`; centraliza verticalmente o diálogo. |
| `scrollable` | input `boolean` | `false`; permite rolagem na área de conteúdo do modal. |
| `fullscreen` | input `UiModalFullscreen` | `false`; tela cheia sempre ou abaixo de um breakpoint. |
| `backdrop` | input `UiModalBackdrop` | `true`; aceita `true`, `false` ou `'static'`. |
| `keyboard` | input `boolean` | `true`; permite fechar com Escape. |
| `animation` | input `boolean` | `true`; habilita a classe de animação `fade`. |

`open` é um model Angular, então a API pública também fornece `openChange`.
O estado pode ser controlado com um signal e os bindings explícitos:

```html
<ui-modal
  [open]="modalOpen()"
  (openChange)="modalOpen.set($event)"
  title="Detalhes"
  closeLabel="Fechar diálogo"
>
  <p>Conteúdo fornecido pela aplicação.</p>

  <div modal-footer>
    <button type="button" (click)="modalOpen.set(false)">Fechar</button>
  </div>
</ui-modal>
```

### Nome acessível

O elemento do diálogo tem `role="dialog"` e `tabindex="-1"`. Quando há um título
não vazio, ele é renderizado como cabeçalho e associado ao diálogo com
`aria-labelledby`. Sem título, `ariaLabel` nomeia o diálogo por `aria-label`.
Antes de abrir, o componente exige pelo menos um nome acessível não vazio; se
ambos estiverem vazios, a tentativa de abertura lança um erro.

`closeLabel` nomeia o botão de fechamento do cabeçalho. O conteúdo e as ações
projetadas continuam sendo responsabilidade da aplicação e devem usar estrutura
semântica apropriada.

### Abertura, fechamento e Bootstrap

`UiModal` importa diretamente o módulo JavaScript `bootstrap/js/dist/modal`,
cria uma instância do Bootstrap Modal e sincroniza o `model` `open` com os
métodos de abertura e fechamento do plugin. Não depende de um bundle global de
JavaScript do Bootstrap. A aplicação ainda precisa das dependências peer e dos
estilos Bootstrap documentados no [guia de instalação da biblioteca](../../../projects/shared-ui/README.md).

- `open=true` solicita a abertura; `open=false` solicita o fechamento.
- O botão do cabeçalho fecha o modal. Fechamentos concluídos pelo plugin também
  sincronizam `open` para `false`.
- `backdrop=true` permite fechar ao clicar fora; `false` remove o backdrop;
  `'static'` mantém o modal aberto ao clicar no backdrop.
- `keyboard=true` permite fechar com Escape; com `false`, Escape não fecha.
- `animation` controla a classe `fade`.
- Mudanças em `backdrop`, `keyboard` ou `animation` enquanto o modal está aberto
  são aplicadas depois que ele fecha, para a próxima abertura. O tamanho, a
  centralização, a rolagem e o modo fullscreen são apresentados pelas classes
  Bootstrap correspondentes.

`UiModalSize` aceita `'sm'`, `'lg'` e `'xl'`. `UiModalFullscreen` aceita `true`,
`false`, `'sm-down'`, `'md-down'`, `'lg-down'`, `'xl-down'` e `'xxl-down'`.
`UiModalBackdrop` aceita `boolean | 'static'`.

O componente fecha e descarta sua instância Bootstrap durante a destruição. Não
instancie outro modal JavaScript no mesmo elemento.

### Foco

O elemento do diálogo pode receber foco por ter `tabindex="-1"`. O ciclo de foco
durante a abertura é delegado ao Bootstrap Modal JavaScript, que também mantém o
foco dentro do modal enquanto está aberto. `UiModal` não armazena o elemento que
acionou a abertura nem implementa restauração própria do foco para esse elemento.
Se o fluxo exigir retorno de foco específico, a aplicação deve coordená-lo com
seu acionador e verificar o comportamento no navegador.

Os testes da biblioteca substituem o módulo JavaScript do Bootstrap por um mock;
eles verificam a integração, as opções e a sincronização do estado, mas não
validam o ciclo real de foco ou a restauração do acionador.

## Diálogos de confirmação

O fluxo público usa:

- `UiConfirmDialogService`, serviço singleton (`providedIn: 'root'`) que apresenta
  uma solicitação e retorna `Promise<boolean>`;
- `UiConfirmDialogHost`, componente que deve ser montado uma vez no shell ou
  componente raiz da aplicação e que apresenta a solicitação;
- `UiConfirmDialogOptions` e `UiConfirmDialogData`, tipos públicos dos parâmetros
  e dos dados da solicitação ativa.

Monte o host uma vez, fora do conteúdo de páginas que podem ser destruídas:

```ts
import { Component } from '@angular/core';
import { UiConfirmDialogHost } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-root',
  imports: [UiConfirmDialogHost],
  template: `
    <main><!-- conteúdo da aplicação --></main>
    <ui-confirm-dialog-host />
  `,
})
export class App {}
```

O serviço é disponibilizado pela biblioteca; não há um provider adicional a
configurar. Uma segunda instância do host no mesmo injector lança erro. Se
`confirm()` for chamado antes de um host estar registrado, a Promise resolve
imediatamente para `false`; por isso, mantenha o host montado para o fluxo normal.

### Opções e resultado

`UiConfirmDialogOptions` contém:

| Propriedade | Tipo | Obrigatória / padrão |
| --- | --- | --- |
| `title` | `string` | Obrigatória |
| `message` | `string` | Obrigatória |
| `confirmText` | `string` | Obrigatória |
| `cancelText` | `string` | Obrigatória |
| `confirmVariant` | `UiButtonVariant` | Opcional; `'primary'` por padrão |

`UiConfirmDialogData` contém os mesmos campos, com `confirmVariant` obrigatório
após a aplicação do padrão. O serviço expõe `dialog`, um signal somente leitura
com os dados da solicitação ativa ou `null`, e `open`, um signal somente leitura
que indica se o modal está aberto. A aplicação normalmente inicia o fluxo com
`confirm()` e usa o valor resolvido, sem alterar esses signals.

```ts
const confirmed = await confirmDialog.confirm({
  title: 'Remover item',
  message: 'Esta ação não pode ser desfeita.',
  confirmText: 'Remover',
  cancelText: 'Manter item',
  confirmVariant: 'outline-danger',
});

if (confirmed) {
  removeItem();
}
```

O resultado é `true` quando a ação de confirmação é ativada. É `false` quando a
pessoa cancela, usa o botão de fechar, fecha pelo backdrop ou por Escape, ou
quando o host é destruído enquanto há solicitações pendentes. Sem host, também
resolve `false`; esse valor não distingue a ausência do host de um cancelamento.
O resultado só é resolvido depois que o evento de modal oculto conclui o
fechamento.

O serviço mantém uma fila FIFO: exibe uma confirmação por vez e só apresenta a
próxima quando a atual termina de fechar. Se o host for destruído, solicitações
ativa e enfileiradas resolvem como `false`.

O host compõe `UiModal` e `UiButton`. O texto e a variante do botão de confirmação
vêm das opções; o botão de cancelamento usa a variante `secondary`. O modal usa
os padrões de `UiModal`, incluindo backdrop, Escape e animação habilitados. Não
há opções públicas do serviço para alterar esses comportamentos.

### Relação com `UiModal`

Use `UiModal` diretamente quando a aplicação precisa compor seu próprio diálogo
com conteúdo e ações projetados. Use `UiConfirmDialogService` quando precisa de
uma confirmação comum com Promise booleana e fila. `UiConfirmDialogHost` integra
o serviço à implementação de `UiModal`; consumidores não precisam acessar
métodos internos do host nem criar uma segunda instância para cada chamada.

## Responsabilidades da aplicação

A aplicação consumidora continua responsável por:

- decidir quando abrir o modal e como interpretar o resultado;
- fornecer conteúdo projetado, textos localizados e labels acessíveis;
- garantir um nome acessível para cada modal antes de abri-lo;
- gerenciar o foco do elemento acionador quando precisa de restauração específica;
- não abrir várias cópias do host de confirmação;
- carregar os estilos CSS do Bootstrap e testar o fluxo de foco no contexto real.

## Exemplos relacionados

- [Modal com conteúdo projetado e ações](../examples/overlays/modal-content.md)
- [Confirmação com resultado booleano](../examples/overlays/confirmation-result.md)

## Referências da implementação

- [Exportações públicas](../../../projects/shared-ui/src/public-api.ts)
- [Implementação de `UiModal`](../../../projects/shared-ui/src/lib/components/modal/modal.ts)
- [Tipos de configuração de `UiModal`](../../../projects/shared-ui/src/lib/components/modal/modal-options.model.ts)
- [Testes de `UiModal`](../../../projects/shared-ui/src/lib/components/modal/modal.spec.ts)
- [Serviço de confirmação](../../../projects/shared-ui/src/lib/components/confirm-dialog/confirm-dialog.service.ts)
- [Host de confirmação](../../../projects/shared-ui/src/lib/components/confirm-dialog/confirm-dialog-host.ts)
- [Testes do serviço](../../../projects/shared-ui/src/lib/components/confirm-dialog/confirm-dialog.service.spec.ts)
- [Testes do host](../../../projects/shared-ui/src/lib/components/confirm-dialog/confirm-dialog-host.spec.ts)
- [Demonstração de `UiModal`](../../../projects/component-lab/src/app/pages/overlays/ui-modal-page.html)
- [Demonstração de confirmação](../../../projects/component-lab/src/app/pages/overlays/ui-confirm-dialog-page.html)
- [Host no shell do Component Lab](../../../projects/component-lab/src/app/app.html)

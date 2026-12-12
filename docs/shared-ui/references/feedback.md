# Feedback

Este guia documenta o componente público `UiAlert`, usado para apresentar uma
mensagem de feedback dentro do conteúdo da aplicação. O componente cuida da
apresentação e da interação de fechamento; a aplicação consumidora controla a
visibilidade, escolhe a variante e fornece os textos.

`UiAlert` é adequado para comunicar o resultado de uma ação iniciada pela pessoa,
como uma gravação concluída ou uma operação que falhou. Não é uma notificação
global, fila de mensagens ou mecanismo temporizado: não implementa Toast,
Snackbar, posicionamento flutuante, expiração ou gestão de várias mensagens.

## Importação pública

Importe o componente e seu tipo pela entrada pública da biblioteca:

```ts
import { UiAlert } from '@daniel-enes/shared-ui';
import type { UiAlertVariant } from '@daniel-enes/shared-ui';
```

`UiAlertVariant` é o único tipo público específico deste componente.

## API

| Input / output | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `title` | input `string` | `''`; opcional. Um título não vazio é apresentado como cabeçalho e associado ao alerta. |
| `message` | input `string` | Obrigatória; texto principal do alerta. |
| `variant` | input `UiAlertVariant` | `'success'`; seleciona a apresentação visual e o ícone. |
| `visible` | input `boolean` | `false`; controla se o alerta existe no DOM. |
| `dismissible` | input `boolean` | `false`; controla a exibição do botão de fechamento. |
| `dismissLabel` | input `string` | Obrigatória, inclusive quando `dismissible` é falso; nome acessível do botão quando ele é apresentado. |
| `dismissed` | output `void` | Emitido quando a pessoa ativa o botão de fechamento. |

O componente não possui `model`. `visible` é controlado pela aplicação e o evento
`dismissed` não altera esse input nem remove o alerta por conta própria.

`UiAlertVariant` aceita:

| Valor | Apresentação |
| --- | --- |
| `'success'` | Sucesso, com ícone de confirmação. |
| `'info'` | Informação, com ícone informativo. |
| `'warning'` | Aviso, com ícone de atenção. |
| `'danger'` | Erro ou falha, com ícone de erro. |

As variantes aplicam as classes correspondentes de alerta do Bootstrap e os ícones
do Bootstrap Icons. Elas alteram a apresentação, não a urgência semântica: todas
as variantes mantêm `role="status"` e `aria-live="polite"`.

## Exemplo básico

O consumidor fornece os textos e decide quando a mensagem deve ser mostrada:

```ts
import { Component, signal } from '@angular/core';
import { UiAlert } from '@daniel-enes/shared-ui';
import type { UiAlertVariant } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-save-feedback',
  imports: [UiAlert],
  template: `
    <button type="button" (click)="showSavedMessage()">Salvar alterações</button>

    <ui-alert
      [title]="title()"
      [message]="message()"
      [variant]="variant()"
      [visible]="visible()"
      [dismissible]="false"
      dismissLabel="Fechar mensagem"
    />
  `,
})
export class SaveFeedback {
  readonly title = signal('Alterações salvas');
  readonly message = signal('O perfil foi atualizado.');
  readonly variant = signal<UiAlertVariant>('success');
  readonly visible = signal(false);

  showSavedMessage(): void {
    this.visible.set(true);
  }
}
```

Mesmo sem botão de fechamento, `dismissLabel` continua sendo um input obrigatório.
Para ocultar a mensagem, a aplicação atualiza `visible` para `false`.

## Fechamento controlado

Quando `dismissible` é verdadeiro, o componente apresenta um botão nativo com o
`aria-label` fornecido em `dismissLabel`. Ao ativá-lo, emite `dismissed`; cabe à
aplicação responder e mudar `visible`:

```html
<ui-alert
  [message]="message()"
  variant="info"
  [visible]="visible()"
  [dismissible]="true"
  dismissLabel="Fechar aviso"
  (dismissed)="visible.set(false)"
/>
```

Não há fechamento automático. Se o consumidor não atualizar `visible`, o alerta
continua apresentado após o evento.

## Acessibilidade e anúncios

- O elemento raiz usa `role="status"` e `aria-live="polite"` em todas as variantes.
  Portanto, `danger` não equivale a uma região assertiva `role="alert"` e não deve
  ser usado para presumir anúncio urgente.
- O elemento recebe `tabindex="-1"` e foco programático quando se torna visível.
  Também volta a receber foco se `title` ou `message` mudar enquanto permanece
  visível.
- Quando há título, `aria-labelledby` associa o elemento ao título. Sem título,
  essa associação não é emitida; a mensagem continua presente como texto do status.
- O botão de fechamento tem nome acessível definido por `dismissLabel`. O ícone da
  variante é decorativo (`aria-hidden="true"`); não use apenas ícone ou cor para
  transmitir o significado.
- O componente combina o foco programático com a região viva. Leitores de tela
  podem anunciar o conteúdo mais de uma vez. Além disso, uma mudança de texto
  enquanto o alerta está visível move o foco para ele novamente, inclusive se a
  pessoa já tiver navegado para outro controle.

Por esses comportamentos, use `UiAlert` para feedback significativo após uma ação
explícita, e evite atualizá-lo repetidamente durante mudanças automáticas ou
frequentes. Ao integrá-lo a operações assíncronas, controle `visible` e o conteúdo
no momento adequado para não roubar foco sem intenção nem produzir anúncios
duplicados desnecessários.

## Estilos e responsabilidades do consumidor

O componente usa as classes `.alert`, `.alert-*` e `.btn-close` do Bootstrap. Os
ícones usam classes do Bootstrap Icons, que devem estar disponíveis na aplicação
consumidora. A biblioteca não instala nem configura essas folhas de estilo para
cada aplicação.

A aplicação também é responsável por:

- decidir que operação gera o feedback e transformar seu resultado em mensagem;
- localizar título, mensagem e `dismissLabel`;
- controlar a exibição e, se aplicável, o fechamento;
- escolher uma variante sem depender somente da cor;
- apresentar estados de carregamento ou outros anúncios necessários ao fluxo.

O conteúdo de `title` e `message` é texto; o componente não projeta conteúdo HTML
arbitrário. Não há API pública para substituir ícones, mudar o papel ARIA ou
configurar um tempo de expiração.

## Exemplos relacionados

- [Feedback de uma operação](../examples/feedback/operation-result.md)
- [Alerta dispensável com estado controlado](../examples/feedback/controlled-dismissal.md)

O Component Lab demonstra as variantes, a alteração do conteúdo, a visibilidade e
o evento de fechamento em
[UiAlert](../../../projects/component-lab/src/app/pages/feedback/ui-alert-page.html).

## Referências da implementação

- [Exportações públicas](../../../projects/shared-ui/src/public-api.ts)
- [Implementação de `UiAlert`](../../../projects/shared-ui/src/lib/components/alert/alert/alert.ts)
- [Template de `UiAlert`](../../../projects/shared-ui/src/lib/components/alert/alert/alert.html)
- [Tipo `UiAlertVariant`](../../../projects/shared-ui/src/lib/components/alert/alert/alert-variant.model.ts)
- [Testes de `UiAlert`](../../../projects/shared-ui/src/lib/components/alert/alert/alert.spec.ts)

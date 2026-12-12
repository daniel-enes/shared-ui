# Formulários da Shared UI

Este guia descreve a integração existente entre os componentes de formulário de
`@daniel-enes/shared-ui` e o Angular Signal Forms 22. A biblioteca fornece
controles de apresentação e integração de acessibilidade; a aplicação
consumidora continua responsável pelo modelo, pelas regras de validação, pelas
mensagens, pela submissão e pelos efeitos de negócio.

Todos os componentes e tipos da Shared UI devem ser importados pela entrada
pública:

```ts
import {
  FormInput,
  FormContextDirective,
  FormAlert,
} from '@daniel-enes/shared-ui';
import type {
  FormInputType,
  ValidationMessageConfig,
} from '@daniel-enes/shared-ui';
```

O `FormRoot` citado neste guia é uma diretiva do Angular, não da Shared UI.

## Arquitetura e responsabilidades

| Responsabilidade | Responsável |
| --- | --- |
| Modelo e estado reativo do formulário | Angular Signal Forms e o `WritableSignal` do consumidor passado a `form()` |
| Validação síncrona ou assíncrona | Esquema e validadores Signal Forms configurados pelo consumidor |
| Campos e interação visual | Componentes da Shared UI, ligados ao `FieldTree` |
| Resolução das mensagens de validação | `ValidationMessageService`, com mensagens locais e/ou a configuração global |
| Coordenação do resumo e do foco por formulário | `FormContextDirective` e o contexto interno que ela fornece |
| Apresentação do resumo | `FormAlert` |
| Submissão, chamadas de serviço, tratamento de sucesso e erro | Aplicação consumidora |

O modelo fornecido a `form()` é a fonte de verdade. Os controles recebem o
`FieldTree` correspondente pela input `[field]`; não mantenha outro estado para
espelhar os valores dos mesmos campos. A exceção de integração é `FormFile`,
que implementa o contrato `FormValueControl<File | null>` do Angular e é
conectado com a diretiva `[formField]`.

A Shared UI não decide quando enviar, não faz requisições HTTP, não possui
regras de domínio e não escolhe o idioma das mensagens. Os textos visíveis,
labels, descrições e mensagens devem ser fornecidos pelo consumidor.

## Configuração básica

Crie um modelo, construa um `FieldTree` com `form()` e configure validadores do
Angular Signal Forms. Os exemplos abaixo usam `required` e `email`; os
validadores pertencem a `@angular/forms/signals`, não aos componentes de
apresentação.

```ts
import { signal } from '@angular/core';
import { email, form, required, submit } from '@angular/forms/signals';

interface ContactModel {
  name: string;
  email: string;
}

readonly model = signal<ContactModel>({ name: '', email: '' });

readonly contactForm = form(this.model, path => {
  required(path.name);
  required(path.email);
  email(path.email);
});
```

Importe os componentes standalone usados no consumidor e associe cada campo ao
seu `FieldTree`:

```html
<form novalidate (submit)="onSubmit($event)">
  <ui-form-input [field]="contactForm.name" label="Nome" />
  <ui-form-input
    [field]="contactForm.email"
    label="Email"
    type="email"
  />
  <button type="submit">Enviar</button>
</form>
```

Um fluxo explícito de submissão chama `submit()` uma vez, impede o envio HTML
nativo e define a ação válida no próprio consumidor:

```ts
async onSubmit(event: Event): Promise<void> {
  event.preventDefault();

  await submit(this.contactForm, {
    action: async () => {
      const payload = this.model();
      await this.contactService.save(payload);
    },
  });
}
```

`novalidate` deixa a validação do fluxo sob controle do Signal Forms. A ação
recebe um `FieldTree` submetido; se for mais conveniente, o consumidor também
pode ler o modelo que é fonte de verdade. A integração completa com resumo de
erros está em [validação e resumo](../examples/forms/validation-error-summary.md).

## Estado, validação e mensagens

Signal Forms representa cada formulário como uma árvore de campos (`FieldTree`)
associada ao modelo. Validadores configurados pelo consumidor produzem erros no
estado do campo ou da raiz. Os componentes Shared UI leem esse estado através
do campo recebido; eles não definem validadores.

Os controles baseados em `FormFieldBase` exibem o primeiro erro quando o campo
está inválido e foi tocado. Erros pendentes são apresentados somente se o campo
estiver pendente e receber um `pendingMessage` não vazio. `FormInput` e
`FormTextarea` também podem apresentar um contador, se o esquema configurar
`maxLength` e o consumidor fornecer `formatCharacterCount`.

### Formato das mensagens

`ValidationMessageConfig` permite configurar:

- `fields`: mapas por nome de campo e por `error.kind`;
- `form`: mensagens para erros associados à raiz do formulário;
- `defaults`: mensagens padrão por `error.kind`;
- `fallback`: mensagem final, estática ou produzida por função.

`ValidationMessageMap` reúne entradas indexadas por `error.kind`. Seus valores
são `ValidationMessageValue`: uma string ou uma função que recebe o
`ValidationError` do Angular Signal Forms e retorna uma string.
`ValidationMessageConfig` usa esses mapas para configurar campos, formulário,
defaults e fallback. O consumidor pode configurar um provedor global com
`UI_VALIDATION_MESSAGES`:

```ts
import { ApplicationConfig } from '@angular/core';
import {
  UI_VALIDATION_MESSAGES,
  type ValidationMessageConfig,
} from '@daniel-enes/shared-ui';

const validationMessages: ValidationMessageConfig = {
  defaults: {
    required: 'Este campo é obrigatório.',
    email: 'Informe um endereço de email válido.',
    minLength: 'O valor informado é muito curto.',
  },
  fallback: 'O valor informado é inválido.',
};

export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: UI_VALIDATION_MESSAGES,
      useValue: validationMessages,
    },
  ],
};
```

Também é possível fornecer `[messages]` em cada componente de campo ou em
`FormAlert`. A resolução segue esta ordem:

1. mensagem local específica para o campo (ou para o formulário);
2. mensagem global específica para o campo (ou para o formulário);
3. defaults locais;
4. defaults globais;
5. fallback local;
6. fallback global.

Para erros de campo, a chave é `fieldName` quando informada; caso contrário, o
componente usa o último segmento do caminho do campo. Para erros de formulário,
o serviço usa `scope: 'form'` e a seção `form`. Se não houver mensagem
correspondente nem fallback, `ValidationMessageService` lança um erro de
configuração explícito. A biblioteca não inventa uma mensagem nem escolhe um
idioma implicitamente.

Para um exemplo completo de arquivo tipado, configuração global, overrides
locais e mensagens dinâmicas, consulte
[configuração de mensagens de validação](../examples/forms/validation-messages-configuration.md).

`ValidationMessageService.resolve(error, options?)` recebe um
`ValidationError` e retorna uma `string`. `options` tem o formato
`{ field?: string; scope?: 'field' | 'form'; config?: ValidationMessageConfig }`.
`scope` assume `'field'` e `config` assume `{}` quando omitidos; o próprio
objeto `options` também é opcional.

Em chamadas diretas, `field` seleciona a entrada correspondente em
`config.fields` e na configuração global `fields`, quando `scope` é
`'field'`. Com `scope: 'form'`, o serviço consulta as seções `form` locais e
globais, sem usar `field`. Em ambos os casos, mantém a ordem de precedência
acima: `config` é a configuração local da chamada e `UI_VALIDATION_MESSAGES`
continua sendo consultado como configuração global. Omitir `config` não
desativa a configuração global; se nenhuma mensagem ou fallback local ou
global corresponder, o serviço lança uma exceção.

```ts
const message = validationMessageService.resolve(
  { kind: 'required' },
  {
    field: 'username',
    config: {
      fields: {
        username: { required: 'Informe o nome de usuário.' },
      },
    },
  },
);
```

Normalmente, os consumidores configuram o token ou a input `messages` e deixam
os componentes resolverem as mensagens. Não replique o estado de validação nem
armazene uma segunda cópia das mensagens nos campos.

## Componentes e APIs de formulário

Os componentes abaixo são standalone e estão exportados pelo
`projects/shared-ui/src/public-api.ts`. Inputs marcadas como **obrigatórias**
devem ser fornecidas. Salvo `FormFile`, os controles não declaram models ou
outputs próprios: recebem um `FieldTree` pela input `field`, e Signal Forms
coordena o valor e a validação.

### Inputs comuns dos controles baseados em `FieldTree`

`FormInput`, `FormTextarea`, `FormSelect`, `FormNumber`, `FormDate`, `FormTime`,
`FormDateTime`, `FormRadioGroup`, `FormCheckbox` e `FormSwitch` herdam estas
inputs:

| Input | Tipo / padrão | Uso |
| --- | --- | --- |
| `field` | `FieldTree<T>`; obrigatória | Campo Signal Forms associado ao controle |
| `description` | `string`; `''` | Texto descritivo |
| `descriptionItems` | `readonly string[]`; `[]` | Lista adicional de instruções |
| `inputId` | `string \| undefined`; gerado se omitido | ID do controle e associação com o label |
| `fieldName` | `string \| undefined` | Nome usado na resolução de mensagens; por padrão deriva do caminho |
| `messages` | `ValidationMessageConfig`; `{}` | Configuração local de mensagens |
| `pendingMessage` | `string`; `''` | Texto opcional para estado pendente |
| `returnToAlertLabel` | `string`; `''` | Nome do controle opcional de retorno ao resumo |

Os controles criam um label associado ao input nativo e ligam a descrição, o
erro e, quando aplicável, o estado pendente por `aria-describedby`. `labelHidden`
oculta visualmente o label, sem removê-lo da árvore de acessibilidade; não use
essa opção para deixar um controle sem nome acessível.

### Catálogo

| Componente | Responsabilidade e tipo do campo | Inputs próprias | Model / outputs | Exemplo |
| --- | --- | --- | --- | --- |
| `FormInput` | Campo de texto nativo; `FieldTree<string>` | `label` (obrigatória), `placeholder` (`''`), `type` (`'text'`), `labelHidden` (`false`) | Nenhum | `<ui-form-input [field]="form.email" label="Email" type="email" />` |
| `FormTextarea` | Texto multilinha; `FieldTree<string>` | `label` (obrigatória), `placeholder` (`''`), `rows` (`3`), `labelHidden` (`false`) | Nenhum | `<ui-form-textarea [field]="form.description" label="Descrição" [rows]="5" />` |
| `FormSelect` | Seleção nativa; `FieldTree<string>` | `label`, `options` (ambas obrigatórias), `placeholder` (`''`), `labelHidden` (`false`) | Nenhum; `FormSelectOption` é `{ label, value, disabled? }` | `<ui-form-select [field]="form.country" label="País" [options]="countries" />` |
| `FormNumber` | Número nativo; `FieldTree<number>` | `label` (obrigatória), `placeholder` (`''`), `step` (opcional), `labelHidden` (`false`), `hideSpinner` (`false`) | Nenhum | `<ui-form-number [field]="form.age" label="Idade" [step]="1" />` |
| `FormDate` | Data nativa; `FieldTree<string>` | `label` (obrigatória), `labelHidden` (`false`) | Nenhum | `<ui-form-date [field]="form.birthdate" label="Data de nascimento" />` |
| `FormTime` | Hora nativa; `FieldTree<string>` | `label` (obrigatória), `step` (opcional), `labelHidden` (`false`) | Nenhum | `<ui-form-time [field]="form.time" label="Horário" [step]="300" />` |
| `FormDateTime` | Data/hora local nativa; `FieldTree<string>` | `label` (obrigatória), `step` (opcional), `labelHidden` (`false`) | Nenhum | `<ui-form-datetime [field]="form.appointment" label="Agendamento" />` |
| `FormRadioGroup` | Grupo de opções exclusivas; `FieldTree<string>` | `label` e `options` (obrigatórias), `labelHidden` (`false`), `inline` (`false`) | Nenhum; `FormRadioGroupOption` é `{ label, value }` | `<ui-form-radio-group [field]="form.plan" label="Plano" [options]="plans" />` |
| `FormCheckbox` | Caixa de seleção booleana; `FieldTree<boolean>` | `label` (obrigatória), `labelHidden` (`false`) | Nenhum | `<ui-form-checkbox [field]="form.accepted" label="Aceito os termos" />` |
| `FormSwitch` | Controle booleano com semântica `switch`; `FieldTree<boolean>` | `label` (obrigatória), `labelHidden` (`false`), `labelPosition` (`'end'`) | Nenhum | `<ui-form-switch [field]="form.notifications" label="Receber notificações" />` |
| `FormFile` | Um arquivo local; `File \| null`; integra `FormValueControl` do Angular | Ver detalhes abaixo | `value` é model; `valueChange` é o output correspondente; `touch` é output | `<ui-form-file [formField]="form.attachment" label="Anexo" clearLabel="Remover" />` |
| `FormFieldGroup` | Agrupa controles relacionados com `fieldset` e `legend`; não possui estado de formulário | `label` (obrigatória), `description` (`''`), `labelHidden` (`false`) | Projeta conteúdo; sem model/output | `<ui-form-field-group label="Contato"><ui-form-input ... /></ui-form-field-group>` |
| `FormAlert` | Apresenta o resumo de erros solicitado para um formulário | `title`, `instructions` e `form` (obrigatórias); `messages` (`{}`) | Sem model/output | `<ui-form-alert [form]="form" title="..." instructions="..." />` |
| `FormContextDirective` | Fornece coordenação de foco isolada por formulário | Seletor `[uiFormContext]`; referência exportada como `uiFormContext` | Método público `requestAlertFocus()` | `<form uiFormContext #context="uiFormContext">...</form>` |

### Comportamentos específicos

- **`FormInputType`** é o tipo público de `FormInput.type`: `'text'`,
  `'email'`, `'password'`, `'tel'`, `'url'` ou `'search'`.
- **Contador de texto:** `FormInput` e `FormTextarea` aceitam
  `formatCharacterCount`, uma função `(currentLength, maxLength) => string`.
  O contador só aparece quando o `FieldTree` tem uma regra `maxLength` e essa
  função é fornecida; não há uma input `maxLength` nos componentes.
- **Select e rádio:** as opções são dados da aplicação. Opções de select podem
  ter `disabled`; opções de rádio têm apenas `label` e `value`.
- **Número, hora e data/hora:** `step` é encaminhado ao atributo HTML nativo.
  Limites de valor devem ser configurados por validadores Signal Forms, não
  presumidos como inputs da Shared UI.
- **Arquivo:** importar também `FormField` de `@angular/forms/signals` no
  consumidor e ligar o controle com `[formField]`. `accept` configura o filtro
  do seletor do navegador; não substitui validação de tipo ou tamanho no
  consumidor. A API atual representa um único arquivo e não expõe seleção
  múltipla. `clearLabel` é obrigatório para nomear a ação de remoção.
- **Agrupamento:** `FormFieldGroup` projeta conteúdo dentro de `fieldset` e
  usa `label` como `legend`. A descrição é renderizada como texto, mas a
  implementação atual não a associa ao `fieldset` por `aria-describedby`;
  não presuma essa associação automática.

`FormFieldGroup` é apenas uma estrutura semântica/visual: não cria um
`FieldTree`, não adiciona validações e não altera o modelo.

### API de `FormFile`

`FormFile` é o único controle que implementa diretamente
`FormValueControl<File | null>`. Ele não herda as inputs dos outros campos.
Quando estiver ligado por `[formField]`, deixe o Angular sincronizar o estado
do controle; não replique manualmente seus valores ou estados:

| API | Tipo / padrão | Descrição |
| --- | --- | --- |
| `value` | `File \| null`; model | Arquivo atual; o model disponibiliza `valueChange` |
| `touch` | output `void` | Notifica a interação de blur ao contrato de controle |
| `touched` | `false` | Estado consumido pelo contrato `FormValueControl` |
| `disabled`, `required`, `invalid`, `pending` | `false` | Estado consumido pelo contrato `FormValueControl` |
| `errors` | `readonly WithOptionalFieldTree<ValidationError>[]`; `[]` | Erros fornecidos pelo contrato do Angular |
| `name` | `string`; `''` | Nome do campo, normalmente definido pela diretiva `[formField]` |
| `label` | obrigatória | Nome visível/acessível do seletor de arquivo |
| `labelHidden` | `false` | Oculta visualmente o label |
| `description` | `''` | Descrição textual, associada ao input |
| `accept` | `''` | Filtro de tipos no seletor nativo |
| `inputId` | `string \| undefined` | ID explícito; se omitido, é derivado do nome |
| `fieldName` | `string \| undefined` | Nome usado na resolução de mensagens |
| `messages` | `ValidationMessageConfig`; `{}` | Configuração local de mensagens |
| `pendingMessage` | `''` | Texto opcional para estado pendente |
| `clearLabel` | obrigatória | Nome acessível da ação para remover a seleção |
| `returnToAlertLabel` | `''` | Nome do controle opcional de retorno ao resumo |

O componente também expõe `focus(options?)` para focar o input nativo. A
mensagem de erro usa `touched`, `invalid` e `errors` fornecidos pelo contrato
Signal Forms e segue a configuração de `ValidationMessageService`.

## Resumo de erros e gerenciamento de foco

`FormContextDirective` é aplicada ao elemento `<form>` e fornece um contexto
independente para aquele formulário. `FormAlert` deve estar dentro do mesmo
formulário, pois injeta esse contexto. Ao submeter dados inválidos, o consumidor
chama `requestAlertFocus()` no callback `onInvalid`. O resumo então:

- aparece quando foi solicitado e há erros no `errorSummary()` do Signal Forms;
- usa `role="region"`, `tabindex="-1"` e um título associado por
  `aria-labelledby`;
- move o foco para a região após sua renderização;
- apresenta erros de campo como botões que levam o foco ao controle;
- apresenta erros da raiz do formulário como texto;
- não adiciona `aria-live`.

Os controles aceitam `returnToAlertLabel`; quando o resumo está visível e o
controle recebe foco, essa ação opcional permite voltar ao resumo. Não é
necessário usá-la em todos os campos. Cada formulário independente precisa de
sua própria diretiva `uiFormContext`.

## `FormRoot` do Angular Signal Forms

`FormRoot` é uma diretiva standalone do Angular, importada de
`@angular/forms/signals`. Não é exportada pela Shared UI e não deve ser
interpretada como um requisito para todos os formulários.

Use-a quando a aplicação configurar `FormOptions.submission` na chamada
`form()`. A diretiva associa a submissão nativa à ação configurada e impede a
validação HTML nativa. Se a aplicação já usa `(submit)` para chamar
`submit(fieldTree, options)`, esse fluxo explícito também é válido e não precisa
ser migrado.

**Escolha um único mecanismo de submissão.** Não combine `FormRoot` com um
handler do mesmo evento que chame `submit()` novamente quando as opções de
submissão já estiverem configuradas em `form()`.

`FormRoot` e os recursos de resumo têm responsabilidades complementares. O
consumidor pode obter a diretiva de contexto com `viewChild()` e chamá-la no
`onInvalid` das opções de submissão:

```ts
import { Component, signal, viewChild } from '@angular/core';
import { FormRoot, form, required } from '@angular/forms/signals';
import {
  FormAlert,
  FormContextDirective,
  FormInput,
} from '@daniel-enes/shared-ui';

@Component({
  imports: [FormRoot, FormAlert, FormContextDirective, FormInput],
  templateUrl: './profile-form.html',
})
export class ProfileForm {
  private readonly context = viewChild(FormContextDirective);
  readonly model = signal({ name: '' });
  readonly saved = signal(false);

  readonly profileForm = form(this.model, path => {
    required(path.name);
  }, {
    submission: {
      action: async () => {
        await this.save(this.model());
        this.saved.set(true);
      },
      onInvalid: () => this.context()?.requestAlertFocus(),
    },
  });

  private async save(data: { name: string }): Promise<void> {
    // Chame aqui o serviço da aplicação consumidora.
  }
}
```

```html
<form [formRoot]="profileForm" uiFormContext>
  <ui-form-alert
    [form]="profileForm"
    title="Não foi possível salvar."
    instructions="Revise os problemas abaixo."
  />
  <ui-form-input [field]="profileForm.name" label="Nome" />
  <button type="submit">Salvar</button>
</form>
```

O método `save` acima é responsabilidade do consumidor e deve ser substituído
pelo serviço real da aplicação. O exemplo não usa `(submit)` nem chama
`submit()` diretamente.

## Tipos públicos de campos

Os tipos aprovados são importados como tipos pela entrada pública, sem
dependência de caminhos internos:

```ts
import { FormInput, FormSwitch } from '@daniel-enes/shared-ui';
import type {
  FormInputType,
  FormSwitchLabelPosition,
} from '@daniel-enes/shared-ui';

const emailInputType: FormInputType = 'email';
const switchLabelPosition: FormSwitchLabelPosition = 'end';
```

`FormInputType` limita a input `type`; `FormSwitchLabelPosition` aceita
`'start'` ou `'end'`. Ambos podem ser usados em configurações tipadas do
consumidor.

## Boas práticas

- Mantenha uma única fonte de verdade para os valores: o modelo Signal Forms.
- Configure regras e mensagens no consumidor; o componente de campo apresenta
  o estado, mas não decide a regra de negócio.
- Forneça labels claros e associados aos controles. Use `labelHidden` somente
  quando o contexto tornar o nome acessível suficiente.
- Use `description` e `descriptionItems` para instruções adicionais. Não use
  placeholder como substituto de label.
- Configure mensagens para todos os `error.kind` que possam ser exibidos e
  defina um fallback localizado. Mensagens e plurais são responsabilidade do
  consumidor.
- Use `FormContextDirective` e `FormAlert` quando um resumo de erros for
  desejado; solicite o foco a partir da submissão inválida, não no início do
  formulário.
- Preserve a ordem e a semântica nativas dos controles, o foco visível e a
  navegação por teclado. Não dependa apenas de cor para indicar erro.
- Para formulários complexos, agrupe campos relacionados com `FormFieldGroup`,
  mas mantenha o modelo e as regras no consumidor. Verifique a relação
  programática da descrição do grupo antes de depender dela para leitores de
  tela.
- Use os componentes e tipos exportados da entrada `@daniel-enes/shared-ui`;
  não importe implementações internas.

## Exemplos e demonstrações

Os exemplos consumidores desta área estão em [`../examples/forms/`](../examples/forms/):

- [Formulário simples](../examples/forms/simple-form.md)
- [Validações e resumo de erros](../examples/forms/validation-error-summary.md)
- [Agrupamento de campos](../examples/forms/grouped-fields.md)
- [Submissão assíncrona](../examples/forms/async-submission.md)
- [Submissão com FormRoot](../examples/forms/form-root.md)

O Component Lab também contém uma página de cadastro que exercita os campos e
validações, uma demonstração de formulários independentes e páginas específicas
para os controles. Consulte essas páginas como exemplos executáveis; elas
continuam sendo aplicações consumidoras e não API da biblioteca.

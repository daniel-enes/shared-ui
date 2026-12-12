# Gerenciamento de temas

A categoria pública de tema da Shared UI gerencia a preferência selecionada,
resolve o tema efetivo, persiste preferências explícitas e aplica o resultado
em um atributo do elemento raiz do documento. A biblioteca não fornece paletas
de cores, tokens CSS, estilos completos nem um controle visual de alternância:
essas decisões pertencem à aplicação consumidora.

Importe as APIs pelo ponto de entrada público:

```ts
import {
  initializeTheme,
  provideTheme,
  ThemeService,
} from '@daniel-enes/shared-ui';
import type {
  EffectiveTheme,
  ThemeConfig,
  ThemePreference,
} from '@daniel-enes/shared-ui';
```

## Preferência e tema efetivo

`ThemePreference` representa a escolha do usuário:

```ts
type ThemePreference = 'system' | 'light' | 'dark';
```

`EffectiveTheme` representa o valor aplicado ao documento:

```ts
type EffectiveTheme = 'light' | 'dark';
```

Quando a preferência é `'system'`, o serviço consulta
`prefers-color-scheme`. Se o sistema prefere escuro, o tema efetivo é
`'dark'`; caso contrário, é `'light'`. O atributo do documento recebe sempre
um tema efetivo, nunca o valor `'system'`.

Uma preferência persistida ausente ou inválida é interpretada como
`'system'`. Se `matchMedia` não estiver disponível, essa preferência efetiva
se resolve para `'light'` e não pode acompanhar alterações do sistema.

## Configuração

`ThemeConfig` possui somente estas propriedades opcionais:

| Propriedade | Tipo | Padrão | Finalidade |
| --- | --- | --- | --- |
| `storageKey` | `string` | `'shared-ui-theme'` | Chave usada para armazenar a preferência no `localStorage` |
| `documentAttribute` | `string` | `'data-theme'` | Atributo definido em `document.documentElement` com o tema efetivo |

`provideTheme(config?: ThemeConfig)` registra a configuração para o
`ThemeService`. Sem opções, os valores padrão são utilizados. Se a aplicação
personalizar a configuração, use o mesmo objeto em `provideTheme()` e
`initializeTheme()`.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideTheme } from '@daniel-enes/shared-ui';

export const appConfig: ApplicationConfig = {
  providers: [provideTheme()],
};
```

## `ThemeService`

O serviço é disponibilizado pela biblioteca com `providedIn: 'root'`.
`provideTheme()` configura o serviço, mas não cria um componente de seletor.

| API | Tipo | Comportamento |
| --- | --- | --- |
| `selectedTheme` | `Signal<ThemePreference>` | Signal somente leitura da preferência selecionada |
| `effectiveTheme` | `Signal<EffectiveTheme>` | Signal computado somente leitura do tema efetivo |
| `setTheme(theme)` | `(theme: ThemePreference) => void` | Atualiza a preferência, aplica o tema efetivo e tenta persistir a escolha |

`setTheme('light')` e `setTheme('dark')` armazenam o valor em `localStorage`.
`setTheme('system')` remove a chave configurada para que a preferência do
sistema volte a determinar o tema efetivo.

Enquanto a preferência for `'system'`, alterações em
`prefers-color-scheme` atualizam `effectiveTheme` e o atributo do documento.
Preferências explícitas `'light'` e `'dark'` não são substituídas por mudanças
do sistema. O serviço também acompanha eventos `storage` da chave configurada:
uma preferência válida vinda de outra aba atualiza o estado; a remoção da
chave volta para `'system'`.

Se o acesso ou a escrita em `localStorage` falhar, o serviço mantém a alteração
em memória e registra um aviso; não pode garantir persistência nesse caso. Os
listeners de mídia e armazenamento são removidos quando o injector do serviço
é destruído.

## `initializeTheme()`

`initializeTheme(config?: ThemeConfig): void` é uma função síncrona para
resolver a preferência persistida ou do sistema e aplicar o atributo do
documento antes do bootstrap do Angular. Chame-a em `main.ts`, antes de
`bootstrapApplication()`, e passe a mesma configuração a `provideTheme()`:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import {
  initializeTheme,
  provideTheme,
} from '@daniel-enes/shared-ui';
import { App } from './app/app';

initializeTheme();

bootstrapApplication(App, {
  providers: [provideTheme()],
});
```

A chamada acontece depois que o JavaScript da aplicação foi carregado. Ela
executa antes do bootstrap Angular, mas **não garante** que o atributo seja
aplicado antes da primeira pintura do navegador, nem garante ausência de flash
visual. Se a aplicação exigir uma inicialização anterior à pintura, precisará
avaliar separadamente um script síncrono no `<head>` e mantê-lo alinhado com
as mesmas chaves e valores. A função não gera esse script.

A implementação protege o acesso ao DOM e às APIs de navegador quando
indisponíveis, mas isso não é uma promessa de suporte completo a SSR ou
hydration.

## Atributo e estilos da aplicação

O serviço apenas escreve `'light'` ou `'dark'` no atributo configurado de
`document.documentElement`. É responsabilidade do consumidor definir como esse
atributo altera a apresentação:

```scss
:root {
  --app-surface: #ffffff;
  --app-text: #212529;
}

:root[data-theme='dark'] {
  --app-surface: #1c1f23;
  --app-text: #e9ecef;
}

body {
  background: var(--app-surface);
  color: var(--app-text);
}
```

Confira contraste, estados interativos e estilos de componentes para cada tema
na própria aplicação. O serviço não define cores nem seleciona uma paleta.

## Exemplos relacionados

- [Configuração básica](../examples/theme/basic-configuration.md)
- [Seletor de tema com Signals](../examples/theme/theme-selector.md)
- [Configuração personalizada e estilos](../examples/theme/custom-configuration-and-styles.md)
- [Inicialização antes do bootstrap](../examples/theme/initialization-before-bootstrap.md)

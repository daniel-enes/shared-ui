# Validation messages

Angular Signal Forms owns validation and produces `ValidationError` values.
Shared-UI resolves a message for an error and presents it; it does not define
validation rules or provide an internal catalog of localized messages.

## Public configuration

Import these from `@daniel-enes/shared-ui`:

- `ValidationMessageConfig`: optional `fields`, `form`, `defaults`, and
  `fallback` sections.
- `ValidationMessageMap`: messages indexed by `error.kind`.
- `ValidationMessageValue`: a string or a function receiving Angular's
  `ValidationError` and returning a string.
- `UI_VALIDATION_MESSAGES`: injection token for application-wide messages.
- `ValidationMessageService`: resolves a configured message.

Register global messages with the token in application providers. A component
may also pass `[messages]` to a supported field control or `FormAlert`; this
local config can add entries or override an individual global entry without
replacing the global object.

## Resolution order

For a field error, the selected field key is `fieldName` when supplied;
otherwise field controls derive a name from the field path. For form-level
errors, `FormAlert` resolves against the `form` map. Resolution order is:

1. Local field/form message for `error.kind`.
2. Global field/form message for `error.kind`.
3. Local `defaults[error.kind]`.
4. Global `defaults[error.kind]`.
5. Local fallback.
6. Global fallback.

The first configured entry wins. If none exists, `ValidationMessageService`
throws an explicit configuration error. The library does not silently choose
a language or return an undocumented built-in message. Configure all error
kinds the UI can present and a localized fallback.

## Direct service calls

The public method is:

```ts
resolve(
  error: ValidationError,
  options?: {
    field?: string;
    scope?: 'field' | 'form';
    config?: ValidationMessageConfig;
  },
): string;
```

`scope` defaults to `'field'`; `config` defaults to `{}`; `options` itself is
optional. `field` selects `config.fields[field]` and global
`fields[field]` when the scope is `'field'`. For `scope: 'form'`, the service
uses the local and global `form` maps and ignores `field`. Local `config` is
still resolved before the token-provided global config. Omitting `config`
does not disable global messages.

```ts
const text = messageService.resolve(
  { kind: 'required' },
  {
    field: 'username',
    config: {
      fields: {
        username: { required: 'Enter a username.' },
      },
    },
  },
);
```

Prefer the token and component `[messages]` input for ordinary UI integration;
call the service directly only when application code genuinely needs to
resolve an error outside those components. A function-valued message can use
`error.kind` or other properties supported by the installed Angular type.

See the [complete configuration example](../examples/validation-messages.md).

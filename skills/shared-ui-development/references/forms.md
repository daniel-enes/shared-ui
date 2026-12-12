# Forms and Signal Forms

Shared-UI form controls present and connect to Angular Signal Forms state. The
consumer owns the model, schema, validation rules, submission, and business
effects. Import Shared-UI controls from `@daniel-enes/shared-ui` and Angular
form APIs from `@angular/forms/signals`.

## Field controls

`FormInput`, `FormTextarea`, `FormSelect`, `FormNumber`, `FormDate`,
`FormTime`, `FormDateTime`, `FormCheckbox`, `FormRadioGroup`, and `FormSwitch`
consume a Signal Forms `FieldTree` through their `field` input. Configure
validation on the form schema; do not mirror field values or validity in a
second component-owned state.

Supply visible labels and localized messages. Use `description` for
instructions rather than relying on a placeholder as the label. Select and
radio option data belongs to the consumer. `FormFile` is the exception: it
implements `FormValueControl<File | null>` directly and represents one file,
not a multiple-file collection. Its `accept` input is not validation.

`FormFieldGroup` projects fields into a semantic `fieldset` and uses its label
as the `legend`. It does not create form state or validation rules.

## Form errors and focus coordination

`FormAlert` presents an error summary for a Signal Forms form. Place it inside
the same `<form>` as the `FormContextDirective` (`uiFormContext`). On an
invalid submission, call `requestAlertFocus()` to request that the summary be
shown and focused. The summary can focus a field control for a field error;
root-level form errors are presented as text.

`FormContextDirective` only coordinates this alert/focus interaction. It does
not validate fields, submit the form, or replace Angular Signal Forms.
`returnToAlertLabel` on supported controls is an optional way to return to a
visible summary; it is not required on every field.

## Choose one submission path

Two patterns are valid; do not submit twice.

1. **Explicit handler:** prevent the native submit and call Angular Signal
   Forms `submit(fieldTree, options)`. This is useful when the application
   already owns the submit event. Call `requestAlertFocus()` in `onInvalid`.
   See [form error coordination](../examples/forms-with-error-summary.md).
2. **`FormRoot`:** import `FormRoot` from `@angular/forms/signals` and bind
   `[formRoot]="formTree"` when configuring `FormOptions.submission` in
   `form()`. Use `onInvalid` to request alert focus. Do not add a submit
   handler that calls `submit()` a second time. See
   [FormRoot submission](../examples/form-root-submission.md).

`FormRoot` and `uiFormContext` are complementary: the former wires Angular's
configured submission behavior; the latter coordinates Shared-UI's form alert.

## Further guidance

See [validation messages](validation.md) for global/local configuration and
resolution rules. For complete forms and accessible feedback, use the
[error-summary example](../examples/forms-with-error-summary.md).

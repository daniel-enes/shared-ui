import {
  computed,
  Directive,
  input
} from '@angular/core';

import { FormFieldBase } from './form-field-base';

@Directive()
export abstract class FormTextFieldBase extends FormFieldBase<string> {
  readonly formatCharacterCount =
    input<((currentLength: number, maxLength: number) => string) | null>(null);


  readonly maxLength = computed(
    () => this.fieldState().maxLength?.() ?? null
  );

  readonly currentLength = computed(
    () => this.fieldState().controlValue().length
  );

  readonly characterCountId = computed(
    () => `${this.resolvedInputId()}-character-count`
  );

  readonly characterCountText = computed(() => {
    const maximum = this.maxLength();
    const formatter = this.formatCharacterCount();

    return maximum === null || !formatter
      ? null
      : formatter(this.currentLength(), maximum);
  });

  readonly showCharacterCount = computed(
    () => this.characterCountText() !== null
  );

  readonly describedByWithCharacterCount = computed(() => {

    const ids = [
      this.describedBy(),
      this.showCharacterCount() ? this.characterCountId() : null
    ].filter((id): id is string => !!id);

    return ids.length > 0 ? ids.join(' ') : null;

  });

}
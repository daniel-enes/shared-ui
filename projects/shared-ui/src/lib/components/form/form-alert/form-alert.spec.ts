import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  form,
  required,
  minLength,
  validate
} from '@angular/forms/signals';

import {
  ValidationMessageConfig
} from '../../../forms/models/validation-message.model';

import {
  FormAlert,
  FormInput,
  FormContextDirective
} from 'shared-ui';

import { By } from '@angular/platform-browser';
import { UI_VALIDATION_MESSAGES } from '../../../forms/tokens/validation-message.token';


@Component({
  standalone: true,
  imports: [
    FormAlert,
    FormInput,
    FormContextDirective
  ],
  template: `
    <form
      uiFormContext
      #formContext="uiFormContext"
    >

      <ui-form-alert
        [form]="registerForm"
        [messages]="messages()"
        title="Form submission failed."
        instructions="Review these issues:"
      />

      <ui-form-input
        [field]="registerForm.username"
        label="Username"
        fieldName="username"
        [messages]="messages()"
      />

      <button
        type="button"
        id="request-focus"
        (click)="formContext.requestAlertFocus()"
      >
        Solicitar foco
      </button>

    </form>
  `
})
class TestHostComponent {

  model = signal({
    username: ''
  });

  messages = signal<ValidationMessageConfig>({});

  registerForm = form(this.model, (path) => {
    required(path.username);
    minLength(path.username, 8);
  });

}

@Component({
  standalone: true,
  imports: [
    FormAlert,
    FormContextDirective
  ],
  template: `
    <form uiFormContext #formContext="uiFormContext">
      <ui-form-alert
        [form]="registerForm"
        [messages]="messages"
        title="Form submission failed."
        instructions="Review these issues:"
      />

      <button
        type="button"
        id="request-focus"
        (click)="formContext.requestAlertFocus()"
      >
        Solicitar foco
      </button>
    </form>
  `
})
class FormLevelErrorHostComponent {

  model = signal({
    username: 'daniel123'
  });

  messages: ValidationMessageConfig = {
    form: {
      passwordMismatch: 'As senhas devem coincidir.'
    }
  };

  registerForm = form(this.model, (path) => {
    validate(path, () => ({
      kind: 'passwordMismatch'
    }));
  });

}

function requestAlert(fixture: {
  nativeElement: HTMLElement;
  detectChanges: () => void;
}): void {
  const button =
  fixture.nativeElement.querySelector<HTMLButtonElement>('#request-focus');

  if (!button) {
    throw new Error('Botão de solicitação de foco não encontrado.');
  }

  button.click();
  fixture.detectChanges();
}

@Component({
  standalone: true,
  imports: [FormAlert, FormContextDirective],
  template: `
    <form uiFormContext>
      <ui-form-alert
        [form]="firstForm"
        title="First form errors"
        instructions="Review these issues:"
      />
    </form>

    <form uiFormContext>
      <ui-form-alert
        [form]="secondForm"
        title="Second form errors"
        instructions="Review these issues:"
      />
    </form>
  `
})
class DuplicateAlertsHostComponent {

  firstModel = signal({
    username: ''
  });

  secondModel = signal({
    username: ''
  });

  firstForm = form(this.firstModel);

  secondForm = form(this.secondModel);

}

describe('FormAlert', () => {

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        TestHostComponent, 
        FormLevelErrorHostComponent, 
        DuplicateAlertsHostComponent
      ],
      providers: [{
        provide: UI_VALIDATION_MESSAGES,
        useValue: {
          defaults: {
            required: 'This field is required.',
            minLength: 'The value is too short.'
          },
          fallback: 'The value is invalid.'
        }
      }]
    }).compileComponents();

  });


  it('should create the component', () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('ui-form-alert');

    expect(alert).toBeTruthy();

  });


  it('should not display the alert when the form has not been submitted', () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('.form-alert');

    expect(alert).toBeFalsy();

  });


  it('should display the alert when the form is submitted and has errors', () => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    requestAlert(fixture);

    const alert = fixture.nativeElement.querySelector('.form-alert');

    expect(alert).toBeTruthy();
  });

  it('should display validation error messages', () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    requestAlert(fixture);

    const alert: HTMLElement =
      fixture.nativeElement.querySelector('.form-alert');

    expect(alert).toBeTruthy();

    expect(alert.textContent).toContain(
      'This field is required.'
    );

  });

  it('should render the consumer-provided title and instructions', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    requestAlert(fixture);

    const alert: HTMLElement = fixture.nativeElement.querySelector('.form-alert');

    expect(alert.querySelector('h2')?.textContent).toContain('Form submission failed.');
    expect(alert.querySelector('p')?.textContent).toContain('Review these issues:');
    expect(alert.textContent).not.toContain('Não foi possível enviar o formulário.');
  });

  it('should use the field-specific message in the error summary', () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.componentInstance.messages.set({
      fields: {
        username: {
          required: 'Username personalizado é obrigatório.'
        }
      }
    });

    fixture.detectChanges();

    requestAlert(fixture);

    const alert: HTMLElement =
      fixture.nativeElement.querySelector('.form-alert');

    expect(alert.textContent).toContain(
      'Username personalizado é obrigatório.'
    );

  });

  it('should use form-level messages for errors attached to the form', () => {
    const fixture = TestBed.createComponent(FormLevelErrorHostComponent);

    fixture.detectChanges();

    requestAlert(fixture);

    const alert: HTMLElement =
      fixture.nativeElement.querySelector('.form-alert');

    const formError =
      alert.querySelector('.form-alert__form-error');

    const errorButton =
      alert.querySelector('.form-alert__error-link');

    expect(alert.textContent).toContain(
      'As senhas devem coincidir.'
    );

    expect(formError).toBeTruthy();
    expect(errorButton).toBeFalsy();
  });

  it('should focus the corresponding field when an error is clicked', async () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    requestAlert(fixture);

    await fixture.whenStable();

    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');

    const errorButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.form-alert__error-link');

    expect(errorButton).toBeTruthy();

    errorButton.click();

    expect(document.activeElement).toBe(input);

  });

  it('should have the correct accessibility attributes', () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    requestAlert(fixture);

    const alert: HTMLElement =
      fixture.nativeElement.querySelector('.form-alert');

    const title: HTMLElement =
      alert.querySelector('h2')!;

    expect(alert.getAttribute('role')).toBe('region');

    expect(alert.getAttribute('tabindex')).toBe('-1');

    expect(alert.getAttribute('aria-labelledby')).toBe(title.id);

  });

  it('should focus the alert after an explicit focus request', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    requestAlert(fixture);

    await fixture.whenStable();

    const alert: HTMLElement =
      fixture.nativeElement.querySelector('.form-alert');

    expect(alert).toBeTruthy();
    expect(document.activeElement).toBe(alert);
  });

  it('should focus the alert again when a new focus request is made', async () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    // Exibe o resumo de erros.
    requestAlert(fixture);

    await fixture.whenStable();

    const alert: HTMLElement =
      fixture.nativeElement.querySelector('.form-alert');

    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');

    const requestButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('#request-focus');

    // Simula o usuário navegando para outro campo.
    input.focus();

    expect(document.activeElement).toBe(input);

    // Solicita novamente o foco no resumo.
    requestButton.click();

    fixture.detectChanges();

    await fixture.whenStable();

    expect(document.activeElement).toBe(alert);

  });

  it('should not display the alert when the submitted form has no errors', () => {

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.componentInstance.model.set({
      username: 'daniel123'
    });

    fixture.detectChanges();

    requestAlert(fixture);

    const alert = fixture.nativeElement.querySelector('.form-alert');

    expect(alert).toBeFalsy();

  });

  it('should hide the alert when all validation errors are corrected', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    requestAlert(fixture);

    await fixture.whenStable();
    fixture.detectChanges();

    let alert = fixture.nativeElement.querySelector('.form-alert');

    expect(alert).toBeTruthy();

    fixture.componentInstance.model.set({
      username: 'daniel123'
    });

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    alert = fixture.nativeElement.querySelector('.form-alert');

    expect(alert).toBeFalsy();
  });

  it('should generate unique title IDs for different alerts', () => {

    const fixture = TestBed.createComponent(DuplicateAlertsHostComponent);

    fixture.detectChanges();

    const alerts = fixture.debugElement.queryAll(
      By.directive(FormAlert)
    );

    expect(alerts).toHaveLength(2);

    const titleIds = alerts.map(
      alert => alert.componentInstance.titleId()
    );

    expect(titleIds[0]).not.toBe(titleIds[1]);

    expect(new Set(titleIds).size).toBe(2);

  });


});
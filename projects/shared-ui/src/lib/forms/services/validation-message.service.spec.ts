import { TestBed } from '@angular/core/testing';

import { ValidationMessageService } from './validation-message.service';

import { UI_VALIDATION_MESSAGES } from '../tokens/validation-message.token';

describe('ValidationMessageService', () => {

  let service: ValidationMessageService;

  beforeEach(() => {

    TestBed.configureTestingModule({

      providers: [
        ValidationMessageService,

        {
          provide: UI_VALIDATION_MESSAGES,

          useValue: {
            defaults: {
              required: 'This field is required.'
            },
            fallback: 'The value is invalid.'
          }
        }
      ]

    });

    service = TestBed.inject(ValidationMessageService);

  });

  it('should use the configured default required message', () => {

    const message = service.resolve({
      kind: 'required'
    });

    expect(message).toBe('This field is required.');

  });

  it('should prioritize field-specific messages', () => {

    const message = service.resolve(
      { kind: 'required' },
      {
        field: 'username',

        config: {
          fields: {
            username: {
              required: 'Nome de usuário obrigatório.'
            }
          }
        }
      }
    );

    expect(message).toBe('Nome de usuário obrigatório.');

  });

  it('should return the configured fallback for unknown errors', () => {

    const message = service.resolve(
      { kind: 'someUnknownError' }
    );

    expect(message).toBe('The value is invalid.');

  });

  it('should throw when no localized message or fallback is configured', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [ValidationMessageService]
    });

    const unconfiguredService = TestBed.inject(ValidationMessageService);

    expect(() => unconfiguredService.resolve({ kind: 'required' }))
      .toThrow('No validation message configured for error kind "required".');
  });

});
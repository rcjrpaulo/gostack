import { ValidationError } from 'yup';

import api from '../src/services/api';
import getValidationErrors from '../src/utils/getValidationErrors';

describe('services/api', () => {
  it('points to the GoBarber API on port 3333', () => {
    expect(api.defaults.baseURL).toBe('http://192.168.100.94:3333');
  });
});

describe('utils/getValidationErrors', () => {
  it('maps each invalid field to its message', () => {
    const error = new ValidationError([
      new ValidationError('E-mail obrigatório', '', 'email'),
      new ValidationError('Senha Obrigatória', '', 'password'),
    ]);

    expect(getValidationErrors(error)).toEqual({
      email: 'E-mail obrigatório',
      password: 'Senha Obrigatória',
    });
  });

  it('ignores an error that is not tied to a field', () => {
    const error = new ValidationError([
      new ValidationError('Formulário inválido'),
      new ValidationError('Nome obrigatório', '', 'name'),
    ]);

    expect(getValidationErrors(error)).toEqual({ name: 'Nome obrigatório' });
  });
});

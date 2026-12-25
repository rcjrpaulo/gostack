import * as Yup from 'yup';
import { describe, expect, it } from 'vitest';

import getValidationErrors from './getValidationErrors';

describe('getValidationErrors', () => {
  it('turns the errors of a form into one message for each field', async () => {
    const schema = Yup.object().shape({
      name: Yup.string().required('Nome obrigatório'),
      email: Yup.string().required('E-mail obrigatório'),
      password: Yup.string().min(6, 'Senha curta'),
    });

    const error = await schema
      .validate(
        { name: '', email: '', password: '123456' },
        { abortEarly: false },
      )
      .catch(err => err);

    expect(getValidationErrors(error)).toEqual({
      name: 'Nome obrigatório',
      email: 'E-mail obrigatório',
    });
  });

  it('returns nothing when there is no field error', () => {
    expect(getValidationErrors(new Yup.ValidationError('geral'))).toEqual({});
  });

  it('skips an error that does not say which field it belongs to', () => {
    const withoutField = new Yup.ValidationError('sem campo');
    const withField = new Yup.ValidationError('E-mail inválido', '', 'email');

    expect(
      getValidationErrors(new Yup.ValidationError([withoutField, withField])),
    ).toEqual({ email: 'E-mail inválido' });
  });
});

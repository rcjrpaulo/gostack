import React from 'react';
import { Form } from '@unform/mobile';
import { FormHandles } from '@unform/core';
import {
  act,
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';

import Input, { InputRef } from '../../src/components/Input';
import { callsOf, inputsCalledWith } from '../helpers/input';

const setup = async (initialData?: object) => {
  const formRef = React.createRef<FormHandles>();
  const inputRef = React.createRef<InputRef>();
  const onSubmit = jest.fn();

  await render(
    <Form ref={formRef} initialData={initialData} onSubmit={onSubmit}>
      <Input ref={inputRef} name='email' icon='mail' placeholder='E-mail' />
    </Form>,
  );

  const field = screen.getByPlaceholderText('E-mail');
  const container = field.parent!;
  const icon = container.children[0];
  const submit = async () => {
    await act(async () => formRef.current?.submitForm());

    return onSubmit.mock.lastCall[0];
  };

  return { formRef, inputRef, field, container, icon, submit };
};

describe('components/Input', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('gives the typed text to the form', async () => {
    const { field, submit } = await setup();

    await userEvent.setup().type(field, 'paulo@gobarber.com');

    expect(await submit()).toEqual({ email: 'paulo@gobarber.com' });
  });

  it('starts empty and without highlight', async () => {
    const { container, icon, submit } = await setup();

    expect(container).toHaveStyle({ borderColor: '#232129' });
    expect(icon).toHaveStyle({ color: '#666360' });
    expect(await submit()).toEqual({ email: '' });
  });

  it('starts with the initial value of the form', async () => {
    const { field, submit } = await setup({ email: 'inicial@gobarber.com' });

    expect(field).toHaveProp('defaultValue', 'inicial@gobarber.com');
    expect(await submit()).toEqual({ email: 'inicial@gobarber.com' });
  });

  it('is highlighted in orange while focused', async () => {
    const { field, container, icon } = await setup();

    await fireEvent(field, 'focus');

    expect(container).toHaveStyle({ borderColor: '#ff9000' });
    expect(icon).toHaveStyle({ color: '#ff9000' });

    await fireEvent(field, 'blur');

    expect(container).toHaveStyle({ borderColor: '#232129' });
    expect(icon).toHaveStyle({ color: '#666360' });
  });

  it('keeps the icon orange after leaving a filled field', async () => {
    const { field, container, icon } = await setup();

    await userEvent.setup().type(field, 'paulo');

    expect(container).toHaveStyle({ borderColor: '#232129' });
    expect(icon).toHaveStyle({ color: '#ff9000' });
  });

  it('gets a red border when the form marks it as invalid', async () => {
    const { formRef, field, container } = await setup();

    await act(async () =>
      formRef.current?.setErrors({ email: 'E-mail obrigatório' }),
    );

    expect(container).toHaveStyle({ borderColor: '#c53030' });

    await fireEvent(field, 'focus');

    expect(container).toHaveStyle({ borderColor: '#ff9000' });
  });

  it('can be focused by the screen that uses it', async () => {
    const { inputRef } = await setup();

    inputRef.current?.focus();

    expect(inputsCalledWith('focus')).toEqual(['E-mail']);
  });

  it('lets the form change and clear its value', async () => {
    const { formRef, submit } = await setup();

    await act(async () =>
      formRef.current?.setFieldValue('email', 'novo@gobarber.com'),
    );

    expect(callsOf('setNativeProps')).toEqual([
      [{ text: 'novo@gobarber.com' }],
    ]);
    expect(await submit()).toEqual({ email: 'novo@gobarber.com' });

    await act(async () => formRef.current?.clearField('email'));

    expect(inputsCalledWith('clear')).toEqual(['E-mail']);
    expect(await submit()).toEqual({ email: '' });
  });
});

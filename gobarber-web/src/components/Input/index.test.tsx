import React, { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { FormHandles } from '@unform/core';
import { Form } from '@unform/web';
import { FiMail } from 'react-icons/fi';
import { describe, expect, it, vi } from 'vitest';

import Input from '.';

const ORANGE = 'rgb(255, 144, 0)';
const RED = 'rgb(197, 48, 48)';
const GRAY = 'rgb(99, 99, 96)';

describe('Input', () => {
  it('sends what was typed to the form under its name', () => {
    const onSubmit = vi.fn();

    render(
      <Form onSubmit={onSubmit}>
        <Input name='email' placeholder='E-mail' />
        <Input name='password' type='password' placeholder='Senha' />
        <button type='submit'>Enviar</button>
      </Form>,
    );

    fireEvent.change(screen.getByPlaceholderText('E-mail'), {
      target: { value: 'maria@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Senha'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(screen.getByPlaceholderText('Senha')).toHaveAttribute(
      'type',
      'password',
    );
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({
      email: 'maria@example.com',
      password: '123456',
    });
  });

  it('starts with the value that the form already has for it', () => {
    render(
      <Form onSubmit={vi.fn()} initialData={{ name: 'Maria' }}>
        <Input name='name' placeholder='Nome' />
      </Form>,
    );

    expect(screen.getByPlaceholderText('Nome')).toHaveValue('Maria');
  });

  it('shows the icon only when one is given', () => {
    const { container } = render(
      <Form onSubmit={vi.fn()}>
        <Input name='email' placeholder='E-mail' icon={FiMail} />
        <Input name='name' placeholder='Nome' />
      </Form>,
    );

    const withIcon = screen.getByPlaceholderText('E-mail')
      .parentElement as HTMLElement;
    const withoutIcon = screen.getByPlaceholderText('Nome')
      .parentElement as HTMLElement;

    expect(withIcon.querySelector('svg')).not.toBeNull();
    expect(withoutIcon.querySelector('svg')).toBeNull();
    expect(container.querySelectorAll('svg')).toHaveLength(1);
  });

  it('accepts an extra style for its box', () => {
    render(
      <Form onSubmit={vi.fn()}>
        <Input
          name='old_password'
          placeholder='Senha atual'
          containerStyle={{ marginTop: 24 }}
        />
      </Form>,
    );

    expect(
      screen.getByPlaceholderText('Senha atual').parentElement,
    ).toHaveStyle({
      marginTop: '24px',
    });
  });

  it('is highlighted in orange while it has the focus', () => {
    render(
      <Form onSubmit={vi.fn()}>
        <Input name='email' placeholder='E-mail' />
      </Form>,
    );

    const input = screen.getByPlaceholderText('E-mail');
    const box = input.parentElement as HTMLElement;

    expect(box).toHaveStyle({ color: GRAY });

    fireEvent.focus(input);

    expect(box).toHaveStyle({ borderColor: ORANGE, color: ORANGE });

    fireEvent.blur(input);

    expect(box).not.toHaveStyle({ borderColor: ORANGE });
    expect(box).toHaveStyle({ color: GRAY });
  });

  it('keeps the orange icon after losing the focus when it has text', () => {
    render(
      <Form onSubmit={vi.fn()}>
        <Input name='email' placeholder='E-mail' />
      </Form>,
    );

    const input = screen.getByPlaceholderText('E-mail');
    const box = input.parentElement as HTMLElement;

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'maria@example.com' } });
    fireEvent.blur(input);

    expect(box).toHaveStyle({ color: ORANGE });
    expect(box).not.toHaveStyle({ borderColor: ORANGE });
  });

  it('is already marked as filled when it opens with a value', () => {
    render(
      <Form onSubmit={vi.fn()}>
        <Input name='name' placeholder='Nome' defaultValue='Maria' />
      </Form>,
    );

    expect(screen.getByPlaceholderText('Nome').parentElement).toHaveStyle({
      color: ORANGE,
    });
  });

  it('turns red and shows the message when the form says it has an error', () => {
    const formRef = createRef<FormHandles>();

    render(
      <Form ref={formRef} onSubmit={vi.fn()}>
        <Input name='email' placeholder='E-mail' />
      </Form>,
    );

    const box = screen.getByPlaceholderText('E-mail')
      .parentElement as HTMLElement;

    expect(box).not.toHaveStyle({ borderColor: RED });
    expect(screen.queryByText('E-mail obrigatório')).toBeNull();

    act(() => {
      formRef.current?.setErrors({ email: 'E-mail obrigatório' });
    });

    expect(box).toHaveStyle({ borderColor: RED });
    expect(screen.getByText('E-mail obrigatório')).toBeInTheDocument();

    act(() => {
      formRef.current?.setErrors({});
    });

    expect(box).not.toHaveStyle({ borderColor: RED });
    expect(screen.queryByText('E-mail obrigatório')).toBeNull();
  });

  it('shows the focus colour over the error colour while typing', () => {
    const formRef = createRef<FormHandles>();

    render(
      <Form ref={formRef} onSubmit={vi.fn()}>
        <Input name='email' placeholder='E-mail' />
      </Form>,
    );

    const input = screen.getByPlaceholderText('E-mail');

    act(() => {
      formRef.current?.setErrors({ email: 'E-mail obrigatório' });
    });
    fireEvent.focus(input);

    expect(input.parentElement).toHaveStyle({ borderColor: ORANGE });
  });
});

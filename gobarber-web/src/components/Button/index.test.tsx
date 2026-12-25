import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Button from '.';

describe('Button', () => {
  it('shows its text and answers to the click', () => {
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Entrar</Button>);

    const button = screen.getByRole('button', { name: 'Entrar' });

    fireEvent.click(button);

    expect(button).toBeEnabled();
    expect(button).toHaveAttribute('type', 'button');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('can be the submit button of a form', () => {
    render(<Button type='submit'>Salvar</Button>);

    expect(screen.getByRole('button', { name: 'Salvar' })).toHaveAttribute(
      'type',
      'submit',
    );
  });

  it('shows "Carregando..." and cannot be clicked while loading', () => {
    const onClick = vi.fn();

    render(
      <Button loading onClick={onClick}>
        Entrar
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Carregando...' });

    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(screen.queryByText('Entrar')).toBeNull();
    expect(onClick).not.toHaveBeenCalled();
  });
});

import React from 'react';
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ToastMessage, ToastProvider, useToast } from './toast';

const wrapper: React.FC<React.PropsWithChildren> = ({ children }) => (
  <ToastProvider>{children}</ToastProvider>
);

const toastOf = (title: string): HTMLElement =>
  screen.getByText(title).parentElement?.parentElement as HTMLElement;

const show = (messages: Array<Omit<ToastMessage, 'id'>>): void => {
  const { result } = renderHook(() => useToast(), { wrapper });

  act(() => {
    messages.forEach(message => result.current.addToast(message));
  });
};

describe('toast', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the title and the description of a message', () => {
    show([
      {
        type: 'success',
        title: 'Cadastro efetuado.',
        description: 'Parabéns, você acaba de se tornar membro da GoBarber!',
      },
    ]);

    expect(screen.getByText('Cadastro efetuado.')).toBeInTheDocument();
    expect(
      screen.getByText('Parabéns, você acaba de se tornar membro da GoBarber!'),
    ).toBeInTheDocument();
  });

  it('uses one colour for each kind of message and blue when no kind is given', () => {
    show([
      { type: 'success', title: 'Deu certo' },
      { type: 'error', title: 'Deu errado' },
      { type: 'info', title: 'Só um aviso' },
      { title: 'Sem tipo' },
    ]);

    expect(toastOf('Deu certo')).toHaveStyle({
      background: 'rgb(230, 255, 250)',
      color: 'rgb(46, 101, 106)',
    });
    expect(toastOf('Deu errado')).toHaveStyle({
      background: 'rgb(253, 222, 222)',
      color: 'rgb(197, 48, 48)',
    });
    expect(toastOf('Só um aviso')).toHaveStyle({
      background: 'rgb(235, 248, 255)',
      color: 'rgb(49, 114, 183)',
    });
    expect(toastOf('Sem tipo')).toHaveStyle({
      background: 'rgb(235, 248, 255)',
      color: 'rgb(49, 114, 183)',
    });
  });

  it('shows a message without description on a single centred line', () => {
    show([
      { type: 'success', title: 'Avatar atualizado' },
      { type: 'error', title: 'Erro', description: 'Tente novamente.' },
    ]);

    expect(toastOf('Avatar atualizado').querySelector('p')).toBeNull();
    expect(toastOf('Avatar atualizado')).toHaveStyle({ alignItems: 'center' });
    expect(toastOf('Erro')).not.toHaveStyle({ alignItems: 'center' });
  });

  it('stacks the messages in the order they arrive', () => {
    show([{ title: 'Primeira' }, { title: 'Segunda' }, { title: 'Terceira' }]);

    expect(
      screen.getAllByRole('strong').map(title => title.textContent),
    ).toEqual(['Primeira', 'Segunda', 'Terceira']);
  });

  it('closes only the message whose close button is clicked', async () => {
    show([{ title: 'Fica' }, { title: 'Sai' }]);

    fireEvent.click(toastOf('Sai').querySelector('button') as HTMLElement);

    await waitFor(() => expect(screen.queryByText('Sai')).toBeNull());
    expect(screen.getByText('Fica')).toBeInTheDocument();
  });

  it('removes a message by itself after 4.5 seconds', async () => {
    vi.useFakeTimers();

    show([{ type: 'info', title: 'Some sozinha' }]);

    act(() => {
      vi.advanceTimersByTime(4499);
    });

    expect(screen.getByText('Some sozinha')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    // the leaving animation uses the real clock
    vi.useRealTimers();

    await waitFor(() => expect(screen.queryByText('Some sozinha')).toBeNull());
  });

  it('keeps the messages when asked to remove one that does not exist', async () => {
    const Demo: React.FC = () => {
      const { addToast, removeToast } = useToast();

      return (
        <>
          <button type='button' onClick={() => addToast({ title: 'Aviso' })}>
            mostrar
          </button>
          <button type='button' onClick={() => removeToast('does-not-exist')}>
            remover outro
          </button>
        </>
      );
    };

    render(
      <ToastProvider>
        <Demo />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'mostrar' }));
    fireEvent.click(screen.getByRole('button', { name: 'remover outro' }));

    expect(screen.getByText('Aviso')).toBeInTheDocument();
  });

  it('refuses to work outside of the ToastProvider', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    expect(() => renderHook(() => useToast())).toThrow(
      'useToast must be used within a ToastProvider',
    );

    consoleError.mockRestore();
  });
});

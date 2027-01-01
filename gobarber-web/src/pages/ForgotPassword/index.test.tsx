import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../../services/api';
import { click, renderApp, resetApp, type } from '../../testUtils';

vi.mock('../../services/api');

describe('ForgotPassword', () => {
  beforeEach(() => {
    resetApp();
  });

  it('asks for the e-mail', async () => {
    renderApp('/forgot-password');
    click('Recuperar');

    expect(await screen.findByText('E-mail obrigatório')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Recuperar' })).toBeEnabled();
  });

  it('refuses an e-mail in the wrong format', async () => {
    renderApp('/forgot-password');
    type('E-mail', 'maria-without-at-sign');
    click('Recuperar');

    expect(
      await screen.findByText('Digite um e-mail válido'),
    ).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('asks the API for the recovery e-mail and tells the user to check the inbox', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: undefined });

    renderApp('/forgot-password');
    type('E-mail', 'maria@example.com');
    click('Recuperar');

    expect(
      await screen.findByText('E-mail de recuperação enviado'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Enviamos um e-mail para confirmar a recuperação de senha, cheque sua caixa de entrada',
      ),
    ).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/password/forgot', {
      email: 'maria@example.com',
    });
    expect(window.location.pathname).toBe('/forgot-password');
  });

  it('blocks the button with "Carregando..." while the API has not answered', async () => {
    let answer: (value: unknown) => void = () => undefined;

    vi.mocked(api.post).mockReturnValue(
      new Promise(resolve => {
        answer = resolve;
      }),
    );

    renderApp('/forgot-password');
    type('E-mail', 'maria@example.com');
    click('Recuperar');

    expect(
      await screen.findByRole('button', { name: 'Carregando...' }),
    ).toBeDisabled();
    expect(screen.queryByText('E-mail de recuperação enviado')).toBeNull();

    answer({ data: undefined });

    expect(
      await screen.findByRole('button', { name: 'Recuperar' }),
    ).toBeEnabled();
    expect(
      screen.getByText('E-mail de recuperação enviado'),
    ).toBeInTheDocument();
  });

  it('warns when the API fails and frees the button again', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('500'));

    renderApp('/forgot-password');
    type('E-mail', 'maria@example.com');
    click('Recuperar');

    expect(
      await screen.findByText('Erro na recuperação de senha'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ocorreu um erro ao tentar realizar a recuperação de senha, tente novamente.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recuperar' })).toBeEnabled();
  });

  it('has a link back to the sign in page', async () => {
    renderApp('/forgot-password');

    fireEvent.click(screen.getByRole('link', { name: 'Voltar ao Login' }));

    expect(
      await screen.findByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});

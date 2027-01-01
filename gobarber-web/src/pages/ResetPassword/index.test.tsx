import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../../services/api';
import { click, renderApp, resetApp, type } from '../../testUtils';

vi.mock('../../services/api');

describe('ResetPassword', () => {
  beforeEach(() => {
    resetApp();
  });

  it('asks for the new password', async () => {
    renderApp('/reset-password?token=token-from-email');
    click('Atualizar');

    expect(await screen.findByText('Senha Obrigatória')).toBeInTheDocument();
    expect(screen.queryByText('Confirmação incorreta')).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('refuses a confirmation different from the password', async () => {
    renderApp('/reset-password?token=token-from-email');
    type('Nova Senha', 'new-password');
    type('Confirmação da senha', 'other-password');
    click('Atualizar');

    expect(
      await screen.findByText('Confirmação incorreta'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Senha Obrigatória')).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('sends the new password with the token of the link and goes to the sign in page', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: undefined });

    renderApp('/reset-password?token=token-from-email');
    type('Nova Senha', 'new-password');
    type('Confirmação da senha', 'new-password');
    click('Atualizar');

    expect(
      await screen.findByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/password/reset', {
      password: 'new-password',
      password_confirmation: 'new-password',
      token: 'token-from-email',
    });
    expect(window.location.pathname).toBe('/');
  });

  it('sends no token when the link came without one', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: undefined });

    renderApp('/reset-password');
    type('Nova Senha', 'new-password');
    type('Confirmação da senha', 'new-password');
    click('Atualizar');

    await screen.findByRole('heading', { name: 'Faça seu logon' });

    expect(api.post).toHaveBeenCalledWith('/password/reset', {
      password: 'new-password',
      password_confirmation: 'new-password',
      token: null,
    });
  });

  it('warns and stays on the page when the API refuses', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('400'));

    renderApp('/reset-password?token=token-vencido');
    type('Nova Senha', 'new-password');
    type('Confirmação da senha', 'new-password');
    click('Atualizar');

    expect(
      await screen.findByText('Erro ao redefinir senha'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Ocorreu um erro ao resetar a senha.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Resetar senha' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/reset-password');
  });

  it('has links to ask for a new e-mail and to go back to the sign in page', async () => {
    renderApp('/reset-password?token=token-from-email');

    expect(
      screen.getByRole('link', { name: 'Esqueci minha senha' }),
    ).toHaveAttribute('href', '/forgot-password');

    fireEvent.click(screen.getByRole('link', { name: 'Voltar ao login' }));

    expect(
      await screen.findByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});

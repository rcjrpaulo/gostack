import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../../services/api';
import { click, renderApp, resetApp, token, type, user } from '../../testUtils';

vi.mock('../../services/api');

describe('SignIn', () => {
  beforeEach(() => {
    resetApp();
    vi.mocked(api.get).mockResolvedValue({ data: [] });
  });

  it('asks for the e-mail and the password when both are empty', async () => {
    renderApp('/');
    click('Entrar');

    expect(await screen.findByText('E-mail obrigatório')).toBeInTheDocument();
    expect(screen.getByText('Senha Obrigatória')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('refuses an e-mail in the wrong format', async () => {
    renderApp('/');
    type('E-mail', 'maria-without-at-sign');
    type('Senha', '123456');
    click('Entrar');

    expect(
      await screen.findByText('Digite um e-mail válido'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Senha Obrigatória')).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('signs in and opens the dashboard', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { token, user } });

    renderApp('/');
    type('E-mail', 'maria@example.com');
    type('Senha', '123456');
    click('Entrar');

    expect(
      await screen.findByRole('heading', { name: 'Horários agendados' }),
    ).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/sessions', {
      email: 'maria@example.com',
      password: '123456',
    });
    expect(window.location.pathname).toBe('/dashboard');
    expect(screen.getByText('Maria Barbeira')).toBeInTheDocument();
    expect(localStorage.getItem('@GoBarber:token')).toBe(token);
  });

  it('warns and stays on the page when the sign in fails', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('401'));

    renderApp('/');
    type('E-mail', 'maria@example.com');
    type('Senha', 'wrong');
    click('Entrar');

    expect(await screen.findByText('Erro na autenticação')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ocorreu um erro ao fazer login, cheque as credenciais.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(localStorage.getItem('@GoBarber:token')).toBeNull();
  });

  it('clears the old field errors when the form is sent again', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('401'));

    renderApp('/');
    click('Entrar');
    await screen.findByText('E-mail obrigatório');

    type('E-mail', 'maria@example.com');
    type('Senha', 'wrong');
    click('Entrar');

    await waitFor(() =>
      expect(screen.queryByText('E-mail obrigatório')).toBeNull(),
    );
    expect(screen.queryByText('Senha Obrigatória')).toBeNull();
  });

  it('has links to recover the password and to create an account', async () => {
    renderApp('/');

    fireEvent.click(screen.getByRole('link', { name: 'Esqueci minha senha' }));

    expect(
      await screen.findByRole('heading', { name: 'Recuperar Senha' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/forgot-password');

    fireEvent.click(screen.getByRole('link', { name: 'Voltar ao Login' }));
    fireEvent.click(await screen.findByRole('link', { name: 'Criar conta' }));

    expect(
      await screen.findByRole('heading', { name: 'Faça seu cadastro' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/signup');
  });
});

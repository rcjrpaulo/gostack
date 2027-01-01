import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../../services/api';
import { click, renderApp, resetApp, type } from '../../testUtils';

vi.mock('../../services/api');

describe('SignUp', () => {
  beforeEach(() => {
    resetApp();
  });

  it('asks for name, e-mail and a password of at least 6 characters', async () => {
    renderApp('/signup');
    click('Cadastrar');

    expect(await screen.findByText('Nome obrigatório')).toBeInTheDocument();
    expect(screen.getByText('E-mail obrigatório')).toBeInTheDocument();
    expect(
      screen.getByText('Senha deve conter no mínimo 6 caracteres'),
    ).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('refuses a wrong e-mail and a password with 5 characters', async () => {
    renderApp('/signup');
    type('Nome', 'Maria');
    type('E-mail', 'maria-without-at-sign');
    type('Senha', '12345');
    click('Cadastrar');

    expect(
      await screen.findByText('Digite um e-mail válido'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Senha deve conter no mínimo 6 caracteres'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Nome obrigatório')).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('creates the account, goes to the sign in page and celebrates', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: 'user-2' } });

    renderApp('/signup');
    type('Nome', 'Maria');
    type('E-mail', 'maria@example.com');
    type('Senha', '123456');
    click('Cadastrar');

    expect(await screen.findByText('Cadastro efetuado.')).toBeInTheDocument();
    expect(
      screen.getByText('Parabéns, você acaba de se tornar membro da GoBarber!'),
    ).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/users', {
      name: 'Maria',
      email: 'maria@example.com',
      password: '123456',
    });
    expect(
      await screen.findByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('warns and stays on the form, with the data typed, when the API refuses', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('400'));

    renderApp('/signup');
    type('Nome', 'Maria');
    type('E-mail', 'maria@example.com');
    type('Senha', '123456');
    click('Cadastrar');

    expect(
      await screen.findByText('Error ao se cadastrar.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Houve uma falha ao tentar se cadastrar'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Faça seu cadastro' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/signup');
    expect(screen.getByPlaceholderText('E-mail')).toHaveValue(
      'maria@example.com',
    );
    expect(screen.queryByText('Cadastro efetuado.')).toBeNull();
  });

  it('has a link back to the sign in page', async () => {
    renderApp('/signup');

    fireEvent.click(screen.getByRole('link', { name: 'Voltar para logon' }));

    expect(
      await screen.findByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});

import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../../services/api';
import {
  click,
  renderApp,
  resetApp,
  signedIn,
  token,
  type,
  user,
} from '../../testUtils';

vi.mock('../../services/api');

const savedUser = (): unknown =>
  JSON.parse(localStorage.getItem('@GoBarber:user') as string);

describe('Profile', () => {
  beforeEach(() => {
    resetApp();
    signedIn();
    vi.mocked(api.get).mockResolvedValue({ data: [] });
  });

  it('opens with the name, the e-mail and the photo of the user', () => {
    renderApp('/profile');

    expect(screen.getByPlaceholderText('Nome')).toHaveValue('Maria Barbeira');
    expect(screen.getByPlaceholderText('E-mail')).toHaveValue(
      'maria@example.com',
    );
    expect(screen.getByAltText('Maria Barbeira')).toHaveAttribute(
      'src',
      'https://example.com/maria.png',
    );
    expect(screen.getByPlaceholderText('Senha atual')).toHaveValue('');
  });

  it('asks for the name and a valid e-mail', async () => {
    renderApp('/profile');
    type('Nome', '');
    type('E-mail', 'maria-without-at-sign');
    click('Confirmar mudanças');

    expect(await screen.findByText('Nome obrigatório')).toBeInTheDocument();
    expect(screen.getByText('Digite um e-mail válido')).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it('asks for the e-mail when it is empty', async () => {
    renderApp('/profile');
    type('E-mail', '');
    click('Confirmar mudanças');

    expect(await screen.findByText('E-mail obrigatório')).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it('asks for the new password and its confirmation when the current password is typed', async () => {
    renderApp('/profile');
    type('Senha atual', 'old-password');
    click('Confirmar mudanças');

    await waitFor(() =>
      expect(screen.getAllByText('Campo obrigatório')).toHaveLength(2),
    );
    expect(api.put).not.toHaveBeenCalled();
  });

  it('refuses a confirmation different from the new password', async () => {
    renderApp('/profile');
    type('Senha atual', 'old-password');
    type('Nova senha', 'new-password');
    type('Confirmar senha', 'something-else');
    click('Confirmar mudanças');

    expect(
      await screen.findByText('Confirmação incorreta'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Campo obrigatório')).toBeNull();
    expect(api.put).not.toHaveBeenCalled();
  });

  it('refuses a new password typed without its confirmation, even without the current one', async () => {
    renderApp('/profile');
    type('Nova senha', 'new-password');
    click('Confirmar mudanças');

    expect(
      await screen.findByText('Confirmação incorreta'),
    ).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it('saves name and e-mail without asking for passwords', async () => {
    const updated = {
      ...user,
      name: 'Maria Atualizada',
      email: 'nova@example.com',
    };

    vi.mocked(api.put).mockResolvedValue({ data: updated });

    renderApp('/profile');
    type('Nome', 'Maria Atualizada');
    type('E-mail', 'nova@example.com');
    click('Confirmar mudanças');

    expect(await screen.findByText('Perfil atualizado.')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Suas informações do perfil foram atualizadas com sucesso!',
      ),
    ).toBeInTheDocument();
    expect(api.put).toHaveBeenCalledTimes(1);
    expect(api.put).toHaveBeenCalledWith('/profile', {
      name: 'Maria Atualizada',
      email: 'nova@example.com',
      old_password: '',
      password: '',
      password_confirmation: '',
    });
    await waitFor(() => expect(savedUser()).toEqual(updated));
    expect(localStorage.getItem('@GoBarber:token')).toBe(token);
  });

  it('goes back to the dashboard, already with the new name, after saving', async () => {
    vi.mocked(api.put).mockResolvedValue({
      data: { ...user, name: 'Maria Atualizada' },
    });

    renderApp('/profile');
    type('Nome', 'Maria Atualizada');
    click('Confirmar mudanças');

    expect(
      await screen.findByRole('heading', { name: 'Horários agendados' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Maria Atualizada')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/dashboard');
  });

  it('sends the three passwords when the user changes the password', async () => {
    vi.mocked(api.put).mockResolvedValue({ data: user });

    renderApp('/profile');
    type('Senha atual', 'old-password');
    type('Nova senha', 'new-password');
    type('Confirmar senha', 'new-password');
    click('Confirmar mudanças');

    await screen.findByText('Perfil atualizado.');

    expect(api.put).toHaveBeenCalledWith('/profile', {
      name: 'Maria Barbeira',
      email: 'maria@example.com',
      old_password: 'old-password',
      password: 'new-password',
      password_confirmation: 'new-password',
    });
  });

  it('warns and stays on the page when the API refuses the change', async () => {
    vi.mocked(api.put).mockRejectedValue(new Error('400'));

    renderApp('/profile');
    type('Nome', 'Maria Atualizada');
    click('Confirmar mudanças');

    expect(await screen.findByText('Erro na atualização.')).toBeInTheDocument();
    expect(
      screen.getByText('Houve um erro ao atualizar o perfil'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Meu perfil' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/profile');
    expect(savedUser()).toEqual(user);
  });

  it('sends the chosen photo and shows the new one', async () => {
    const updated = { ...user, avatar_url: 'https://example.com/nova.png' };
    const photo = new File(['foto'], 'foto.png', { type: 'image/png' });

    vi.mocked(api.patch).mockResolvedValue({ data: updated });

    const { container } = renderApp('/profile');
    const fileInput = container.querySelector('#avatar') as HTMLInputElement;

    expect(fileInput).toHaveAttribute('accept', 'image/*');

    fireEvent.change(fileInput, { target: { files: [photo] } });

    expect(await screen.findByText('Avatar atualizado')).toBeInTheDocument();
    expect(api.patch).toHaveBeenCalledTimes(1);

    const [url, body] = vi.mocked(api.patch).mock.calls[0];

    expect(url).toBe('/users/avatar');
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('avatar')).toBe(photo);
    expect(screen.getByAltText('Maria Barbeira')).toHaveAttribute(
      'src',
      'https://example.com/nova.png',
    );
    await waitFor(() => expect(savedUser()).toEqual(updated));
  });

  it('does nothing when the photo choice is cancelled', () => {
    const { container } = renderApp('/profile');

    fireEvent.change(container.querySelector('#avatar') as HTMLInputElement, {
      target: { files: null },
    });

    expect(api.patch).not.toHaveBeenCalled();
    expect(screen.queryByText('Avatar atualizado')).toBeNull();
  });

  it('has a link back to the dashboard', async () => {
    const { container } = renderApp('/profile');
    const back = container.querySelector('header a') as HTMLAnchorElement;

    expect(back).toHaveAttribute('href', '/dashboard');

    fireEvent.click(back);

    expect(
      await screen.findByRole('heading', { name: 'Horários agendados' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/dashboard');
  });
});

import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../services/api';
import { renderApp, resetApp, signedIn } from '../testUtils';

vi.mock('../services/api');

describe('routes', () => {
  beforeEach(() => {
    resetApp();
    vi.mocked(api.get).mockResolvedValue({ data: [] });
  });

  describe('visitor (nobody signed in)', () => {
    it.each([
      ['/', 'Faça seu logon'],
      ['/signup', 'Faça seu cadastro'],
      ['/forgot-password', 'Recuperar Senha'],
      ['/reset-password', 'Resetar senha'],
    ])('can open the public page %s', (path, heading) => {
      renderApp(path);

      expect(
        screen.getByRole('heading', { name: heading }),
      ).toBeInTheDocument();
      expect(window.location.pathname).toBe(path);
    });

    it.each(['/dashboard', '/profile'])(
      'is sent to the sign in page when trying to open %s',
      path => {
        renderApp(path);

        expect(
          screen.getByRole('heading', { name: 'Faça seu logon' }),
        ).toBeInTheDocument();
        expect(window.location.pathname).toBe('/');
        expect(window.history.state.usr.from.pathname).toBe(path);
        expect(api.get).not.toHaveBeenCalled();
      },
    );
  });

  describe('signed in user', () => {
    beforeEach(() => {
      signedIn();
    });

    it('can open the dashboard', async () => {
      renderApp('/dashboard');

      expect(
        await screen.findByRole('heading', { name: 'Horários agendados' }),
      ).toBeInTheDocument();
      expect(window.location.pathname).toBe('/dashboard');
    });

    it('can open the profile', () => {
      renderApp('/profile');

      expect(
        screen.getByRole('heading', { name: 'Meu perfil' }),
      ).toBeInTheDocument();
      expect(window.location.pathname).toBe('/profile');
    });

    it.each(['/', '/signup', '/forgot-password', '/reset-password'])(
      'is sent to the dashboard when trying to open the public page %s',
      async path => {
        renderApp(path);

        expect(
          await screen.findByRole('heading', { name: 'Horários agendados' }),
        ).toBeInTheDocument();
        expect(window.location.pathname).toBe('/dashboard');
        expect(window.history.state.usr.from.pathname).toBe(path);
      },
    );
  });

  it('shows no page for an address that does not exist', () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    renderApp('/does-not-exist');

    expect(screen.queryByRole('heading')).toBeNull();
    expect(window.location.pathname).toBe('/does-not-exist');

    consoleWarn.mockRestore();
  });
});

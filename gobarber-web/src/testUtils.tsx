import {
  fireEvent,
  render,
  RenderResult,
  screen,
} from '@testing-library/react';
import { vi } from 'vitest';

import App from './App';
import api from './services/api';

// Helpers for the tests: open the whole app (routes, login and toasts) at an
// address. The tests that use this file replace the API with a mock through
// vi.mock('.../services/api').

export const user = {
  id: 'user-1',
  name: 'Maria Barbeira',
  email: 'maria@example.com',
  avatar_url: 'https://example.com/maria.png',
};

export const token = 'token-123';

export const resetApp = (): void => {
  vi.mocked(api.get).mockReset();
  vi.mocked(api.post).mockReset();
  vi.mocked(api.put).mockReset();
  vi.mocked(api.patch).mockReset();
  delete api.defaults.headers.authorization;
  localStorage.clear();
  window.history.pushState({}, '', '/');
};

export const signedIn = (): void => {
  localStorage.setItem('@GoBarber:token', token);
  localStorage.setItem('@GoBarber:user', JSON.stringify(user));
};

export const renderApp = (path = '/'): RenderResult => {
  window.history.pushState({}, '', path);

  return render(<App />);
};

export const type = (placeholder: string, value: string): void => {
  fireEvent.change(screen.getByPlaceholderText(placeholder), {
    target: { value },
  });
};

export const click = (name: string): void => {
  fireEvent.click(screen.getByRole('button', { name }));
};

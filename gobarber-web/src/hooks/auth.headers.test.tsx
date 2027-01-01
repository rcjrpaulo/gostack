import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { AxiosAdapter } from 'axios';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import api from '../services/api';
import { AuthProvider, useAuth } from './auth';

// Here the API is the real one (axios); only the network is replaced, to see what
// would be sent to the server.

const user = {
  id: 'user-1',
  name: 'Maria Barbeira',
  email: 'maria@example.com',
  avatar_url: 'https://example.com/maria.png',
};

const wrapper: React.FC<React.PropsWithChildren> = ({ children }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('auth and the requests', () => {
  const sent: Array<{ url?: string; authorization: unknown }> = [];
  const originalAdapter = api.defaults.adapter;

  beforeEach(() => {
    sent.length = 0;
    localStorage.clear();

    const adapter: AxiosAdapter = async config => {
      sent.push({
        url: config.url,
        authorization: config.headers.get('Authorization'),
      });

      return {
        data: config.url === '/sessions' ? { token: 'token-123', user } : [],
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    api.defaults.adapter = adapter;
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    delete api.defaults.headers.authorization;
  });

  it('sends the token in every request after the sign in and stops after the sign out', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.signIn({
        email: 'maria@example.com',
        password: '123456',
      });
    });
    await api.get('/appointments/me');

    act(() => {
      result.current.signOut();
    });
    await api.post('/users', {});

    expect(sent).toEqual([
      { url: '/sessions', authorization: undefined },
      { url: '/appointments/me', authorization: 'Bearer token-123' },
      { url: '/users', authorization: undefined },
    ]);
  });

  it('sends the token of a session restored from the browser', async () => {
    localStorage.setItem('@GoBarber:token', 'stored-token');
    localStorage.setItem('@GoBarber:user', JSON.stringify(user));

    renderHook(() => useAuth(), { wrapper });
    await api.get('/appointments/me');

    expect(sent).toEqual([
      { url: '/appointments/me', authorization: 'Bearer stored-token' },
    ]);
  });
});

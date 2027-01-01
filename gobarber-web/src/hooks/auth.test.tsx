import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../services/api';
import { AuthProvider, useAuth } from './auth';

vi.mock('../services/api');

const user = {
  id: 'user-1',
  name: 'Maria Barbeira',
  email: 'maria@example.com',
  avatar_url: 'https://example.com/maria.png',
};

const wrapper: React.FC<React.PropsWithChildren> = ({ children }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('auth', () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset();
    delete api.defaults.headers.authorization;
    localStorage.clear();
  });

  it('starts with nobody signed in when the browser has no saved session', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeUndefined();
    expect(api.defaults.headers.authorization).toBeUndefined();
  });

  it('signs in with e-mail and password and keeps the session', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { token: 'token-123', user },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.signIn({
        email: 'maria@example.com',
        password: '123456',
      });
    });

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/sessions', {
      email: 'maria@example.com',
      password: '123456',
    });
    expect(result.current.user).toEqual(user);
    expect(localStorage.getItem('@GoBarber:token')).toBe('token-123');
    expect(
      JSON.parse(localStorage.getItem('@GoBarber:user') as string),
    ).toEqual(user);
    expect(api.defaults.headers.authorization).toBe('Bearer token-123');
  });

  it('keeps nobody signed in when the API refuses the sign in', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('401'));

    const { result } = renderHook(() => useAuth(), { wrapper });

    await expect(
      act(async () => {
        await result.current.signIn({
          email: 'maria@example.com',
          password: 'wrong',
        });
      }),
    ).rejects.toThrow('401');

    expect(result.current.user).toBeUndefined();
    expect(localStorage.getItem('@GoBarber:token')).toBeNull();
    expect(localStorage.getItem('@GoBarber:user')).toBeNull();
    expect(api.defaults.headers.authorization).toBeUndefined();
  });

  it('restores the session saved in the browser', () => {
    localStorage.setItem('@GoBarber:token', 'stored-token');
    localStorage.setItem('@GoBarber:user', JSON.stringify(user));

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toEqual(user);
    expect(api.defaults.headers.authorization).toBe('Bearer stored-token');
    expect(api.post).not.toHaveBeenCalled();
  });

  it('does not restore a session saved only in part', () => {
    localStorage.setItem('@GoBarber:token', 'stored-token');

    const onlyToken = renderHook(() => useAuth(), { wrapper });

    expect(onlyToken.result.current.user).toBeUndefined();

    localStorage.clear();
    localStorage.setItem('@GoBarber:user', JSON.stringify(user));

    const onlyUser = renderHook(() => useAuth(), { wrapper });

    expect(onlyUser.result.current.user).toBeUndefined();
    expect(api.defaults.headers.authorization).toBeUndefined();
  });

  it('signs out: forgets the user, the saved session and the token', () => {
    localStorage.setItem('@GoBarber:token', 'stored-token');
    localStorage.setItem('@GoBarber:user', JSON.stringify(user));

    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.signOut();
    });

    expect(result.current.user).toBeUndefined();
    expect(localStorage.getItem('@GoBarber:token')).toBeNull();
    expect(localStorage.getItem('@GoBarber:user')).toBeNull();
    expect(api.defaults.headers.authorization).toBeUndefined();
  });

  it('updates the user data and keeps the same token', () => {
    localStorage.setItem('@GoBarber:token', 'stored-token');
    localStorage.setItem('@GoBarber:user', JSON.stringify(user));

    const { result } = renderHook(() => useAuth(), { wrapper });
    const updated = { ...user, name: 'Maria Atualizada' };

    act(() => {
      result.current.updateUser(updated);
    });

    expect(result.current.user).toEqual(updated);
    expect(
      JSON.parse(localStorage.getItem('@GoBarber:user') as string),
    ).toEqual(updated);
    expect(localStorage.getItem('@GoBarber:token')).toBe('stored-token');
    expect(api.defaults.headers.authorization).toBe('Bearer stored-token');
  });

  it('refuses to work outside of the AuthProvider', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used within an AuthProvider',
    );

    consoleError.mockRestore();
  });
});

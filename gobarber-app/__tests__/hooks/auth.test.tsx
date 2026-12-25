import React from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  act,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react-native';

import AppProvider from '../../src/hooks';
import { AuthProvider, useAuth } from '../../src/hooks/auth';
import api from '../../src/services/api';
import { mockApi, resetApi } from '../helpers/api';

const user = {
  id: 'user-1',
  name: 'Paulo',
  email: 'paulo@gobarber.com',
  avatar_url: 'http://192.168.100.94:3333/files/paulo.png',
};

const renderAuth = async () => {
  const { result } = await renderHook(() => useAuth(), {
    wrapper: AuthProvider,
  });

  await waitFor(() => expect(result.current.loading).toBe(false));

  return result;
};

describe('hooks/auth', () => {
  afterEach(async () => {
    await AsyncStorage.clear();
    resetApi();
    jest.restoreAllMocks();
  });

  it('is loading until the storage is read', async () => {
    let finishReading = (_: string | null): void => {};
    jest.spyOn(AsyncStorage, 'getItem').mockReturnValue(
      new Promise(resolve => {
        finishReading = resolve;
      }),
    );

    const { result } = await renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.loading).toBe(true);

    await act(async () => finishReading(null));

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toBeUndefined();
  });

  it('starts signed out when nothing is stored', async () => {
    const result = await renderAuth();

    expect(result.current.user).toBeUndefined();
    expect(api.defaults.headers.authorization).toBeUndefined();
  });

  it('restores the session stored on the device', async () => {
    await AsyncStorage.setMany({
      '@GoBarber:token': 'stored-token',
      '@GoBarber:user': JSON.stringify(user),
    });

    const result = await renderAuth();

    expect(result.current.user).toEqual(user);
    expect(api.defaults.headers.authorization).toBe('Bearer stored-token');
  });

  it('stays signed out when only part of the session is stored', async () => {
    await AsyncStorage.setItem('@GoBarber:token', 'stored-token');

    const result = await renderAuth();

    expect(result.current.user).toBeUndefined();
    expect(api.defaults.headers.authorization).toBeUndefined();
  });

  it('signs in through the API, stores the session and sends the token afterwards', async () => {
    const { requests } = mockApi({
      'POST /sessions': { token: 'new-token', user },
      'GET /providers': [],
    });
    const result = await renderAuth();

    await act(() =>
      result.current.signIn({ email: user.email, password: '123456' }),
    );

    expect(requests[0]).toEqual({
      route: 'POST /sessions',
      data: { email: user.email, password: '123456' },
    });
    expect(result.current.user).toEqual(user);
    expect(await AsyncStorage.getItem('@GoBarber:token')).toBe('new-token');
    expect(await AsyncStorage.getItem('@GoBarber:user')).toBe(
      JSON.stringify(user),
    );

    await api.get('/providers');

    expect(requests[1].authorization).toBe('Bearer new-token');
  });

  it('keeps the user signed out when the API refuses the credentials', async () => {
    mockApi({
      'POST /sessions': () => {
        throw new Error('Request failed with status code 401');
      },
    });
    const result = await renderAuth();

    await expect(
      result.current.signIn({ email: user.email, password: 'wrong' }),
    ).rejects.toThrow('401');

    expect(result.current.user).toBeUndefined();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });

  it('signs out by erasing the stored session', async () => {
    await AsyncStorage.setMany({
      '@GoBarber:token': 'stored-token',
      '@GoBarber:user': JSON.stringify(user),
    });
    const result = await renderAuth();

    await act(async () => result.current.signOut());

    expect(result.current.user).toBeUndefined();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });

  it('cannot be used outside the AuthProvider', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(renderHook(() => useAuth())).rejects.toThrow(
      'useAuth must be used within an AuthProvider',
    );
  });

  it('is made available to the whole app by AppProvider', async () => {
    const Greeting: React.FC = () => {
      const { loading } = useAuth();

      return <Text>{loading ? 'Carregando' : 'Pronto'}</Text>;
    };

    await render(
      <AppProvider>
        <Greeting />
      </AppProvider>,
    );

    expect(await screen.findByText('Pronto')).toBeOnTheScreen();
  });
});

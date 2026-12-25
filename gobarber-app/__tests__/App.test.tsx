import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { screen, userEvent } from '@testing-library/react-native';

import { mockApi, resetApi } from './helpers/api';
import {
  elementsOfType,
  openApp,
  providers,
  storeSession,
  user,
} from './helpers/app';

describe('App', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(async () => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    resetApi();
    await AsyncStorage.clear();
  });

  it('shows a spinner, and no screen, while the stored session is read', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockReturnValue(new Promise(() => {}));

    await openApp();

    expect(elementsOfType('ActivityIndicator')).toHaveLength(1);
    expect(screen.queryByText('Faça seu logon')).not.toBeOnTheScreen();
    expect(screen.queryByText('Cabeleireiros')).not.toBeOnTheScreen();
  });

  it('opens on the sign in screen when nobody is signed in', async () => {
    await openApp();

    expect(await screen.findByText('Faça seu logon')).toBeOnTheScreen();
    expect(screen.queryByText('Cabeleireiros')).not.toBeOnTheScreen();
    expect(elementsOfType('ActivityIndicator')).toHaveLength(0);
  });

  it('opens on the dashboard when a session is stored', async () => {
    await storeSession();
    const { requests } = mockApi({ 'GET /providers': providers });

    await openApp();

    expect(await screen.findByText('Diego Fernandes')).toBeOnTheScreen();
    expect(screen.getByText('Paulo Cardoso')).toBeOnTheScreen();
    expect(screen.queryByText('Faça seu logon')).not.toBeOnTheScreen();
    expect(requests).toEqual([
      { route: 'GET /providers', authorization: 'Bearer stored-token' },
    ]);
  });

  it('goes from sign in to the dashboard and back on logout', async () => {
    mockApi({
      'POST /sessions': { token: 'new-token', user },
      'GET /providers': providers,
    });
    const person = userEvent.setup();
    await openApp();

    await person.type(await screen.findByPlaceholderText('E-mail'), user.email);
    await person.type(screen.getByPlaceholderText('Senha'), '123456');
    await person.press(screen.getByText('Entrar'));

    expect(await screen.findByText('Guilherme Peixoto')).toBeOnTheScreen();
    expect(screen.queryByText('Faça seu logon')).not.toBeOnTheScreen();

    await person.press(screen.getByText('Logout'));

    expect(await screen.findByText('Faça seu logon')).toBeOnTheScreen();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });

  it('goes to the sign up screen and back', async () => {
    const person = userEvent.setup();
    await openApp();

    await person.press(await screen.findByText('Criar uma conta'));

    expect(await screen.findByText('Crie sua conta')).toBeOnTheScreen();
    expect(screen.queryByText('Faça seu logon')).not.toBeOnTheScreen();

    await person.press(screen.getByText('Voltar para logon'));

    expect(await screen.findByText('Faça seu logon')).toBeOnTheScreen();
    expect(screen.queryByText('Crie sua conta')).not.toBeOnTheScreen();
  });
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';

import { mockApi, resetApi } from '../helpers/api';
import {
  fieldBox,
  openApp,
  providers,
  setSafeArea,
  user,
} from '../helpers/app';
import { inputsCalledWith } from '../helpers/input';

const errorColor = { borderColor: '#c53030' };
const idleColor = { borderColor: '#232129' };

const fill = async (email: string, password: string) => {
  const person = userEvent.setup();

  if (email) {
    await person.type(screen.getByPlaceholderText('E-mail'), email);
  }

  if (password) {
    await person.type(screen.getByPlaceholderText('Senha'), password);
  }

  await person.press(screen.getByText('Entrar'));
};

describe('pages/SignIn', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(async () => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    jest.clearAllMocks();
    setSafeArea(0, 0);
    resetApi();
    await AsyncStorage.clear();
  });

  it('requires e-mail and password before calling the API', async () => {
    const { requests } = mockApi({});
    await openApp();

    await fill('', '');

    expect(fieldBox('E-mail')).toHaveStyle(errorColor);
    expect(fieldBox('Senha')).toHaveStyle(errorColor);
    expect(requests).toEqual([]);
    expect(Alert.alert).not.toHaveBeenCalled();
  });

  it('refuses an e-mail with an invalid format', async () => {
    const { requests } = mockApi({});
    await openApp();

    await fill('paulo', '123456');

    expect(fieldBox('E-mail')).toHaveStyle(errorColor);
    expect(fieldBox('Senha')).toHaveStyle(idleColor);
    expect(requests).toEqual([]);
  });

  it('requires the password even with a valid e-mail', async () => {
    const { requests } = mockApi({});
    await openApp();

    await fill(user.email, '');

    expect(fieldBox('E-mail')).toHaveStyle(idleColor);
    expect(fieldBox('Senha')).toHaveStyle(errorColor);
    expect(requests).toEqual([]);
  });

  it('signs in with valid data and opens the dashboard', async () => {
    const { requests } = mockApi({
      'POST /sessions': { token: 'new-token', user },
      'GET /providers': providers,
    });
    await openApp();

    await fill(user.email, '123456');

    expect(await screen.findByText('Diego Fernandes')).toBeOnTheScreen();
    expect(requests[0]).toEqual({
      route: 'POST /sessions',
      data: { email: user.email, password: '123456' },
    });
    expect(Alert.alert).not.toHaveBeenCalled();
  });

  it('warns when the API refuses the sign in and clears old field errors', async () => {
    mockApi({});
    await openApp();

    await fill('', '');
    await fill(user.email, 'wrong-password');

    expect(Alert.alert).toHaveBeenCalledTimes(1);
    expect(Alert.alert).toHaveBeenCalledWith(
      'Erro na autenticação',
      'Ocorreu um erro ao fazer login, cheque as credenciais.',
    );
    expect(fieldBox('E-mail')).toHaveStyle(idleColor);
    expect(fieldBox('Senha')).toHaveStyle(idleColor);
    expect(screen.getByText('Faça seu logon')).toBeOnTheScreen();
  });

  it('moves from e-mail to password and submits from the keyboard', async () => {
    const { requests } = mockApi({
      'POST /sessions': { token: 'new-token', user },
      'GET /providers': providers,
    });
    const person = userEvent.setup();
    await openApp();

    await person.type(screen.getByPlaceholderText('E-mail'), user.email);
    await fireEvent(screen.getByPlaceholderText('E-mail'), 'submitEditing');

    expect(inputsCalledWith('focus')).toEqual(['Senha']);

    await person.type(screen.getByPlaceholderText('Senha'), '123456');
    await fireEvent(screen.getByPlaceholderText('Senha'), 'submitEditing');

    expect(await screen.findByText('Diego Fernandes')).toBeOnTheScreen();
    expect(requests[0].route).toBe('POST /sessions');
  });

  it('has a forgot password link that does nothing yet', async () => {
    const { requests } = mockApi({});
    await openApp();

    await userEvent.setup().press(screen.getByText('Esqueci minha senha'));

    expect(screen.getByText('Faça seu logon')).toBeOnTheScreen();
    expect(requests).toEqual([]);
  });

  it('keeps the create account button above the bottom safe area', async () => {
    setSafeArea(47, 34);
    await openApp();

    expect(screen.getByText('Criar uma conta').parent).toHaveStyle({
      paddingTop: 16,
      paddingBottom: 50,
    });
    expect(screen.getByText('Faça seu logon').parent?.parent).toHaveStyle({
      paddingBottom: 40,
    });
  });
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import {
  fireEvent,
  screen,
  userEvent,
  waitFor,
} from '@testing-library/react-native';

import { mockApi, resetApi } from '../helpers/api';
import { fieldBox, icon, openApp, setSafeArea } from '../helpers/app';
import { inputsCalledWith } from '../helpers/input';

const errorColor = { borderColor: '#c53030' };
const idleColor = { borderColor: '#232129' };

const newUser = {
  name: 'Paulo Cardoso',
  email: 'paulo@gobarber.com',
  password: '123456',
};

const openSignUp = async () => {
  await openApp();
  await userEvent.setup().press(screen.getByText('Criar uma conta'));
  await screen.findByText('Crie sua conta');
};

const fill = async ({ name, email, password }: typeof newUser) => {
  const person = userEvent.setup();

  if (name) {
    await person.type(screen.getByPlaceholderText('Nome'), name);
  }

  if (email) {
    await person.type(screen.getByPlaceholderText('E-mail'), email);
  }

  if (password) {
    await person.type(screen.getByPlaceholderText('Senha'), password);
  }

  await person.press(screen.getByText('Cadastrar'));
};

describe('pages/SignUp', () => {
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

  it('requires name, e-mail and a password before calling the API', async () => {
    const { requests } = mockApi({});
    await openSignUp();

    await fill({ name: '', email: '', password: '' });

    expect(fieldBox('Nome')).toHaveStyle(errorColor);
    expect(fieldBox('E-mail')).toHaveStyle(errorColor);
    expect(fieldBox('Senha')).toHaveStyle(errorColor);
    expect(requests).toEqual([]);
    expect(Alert.alert).not.toHaveBeenCalled();
  });

  it('refuses an e-mail with an invalid format', async () => {
    const { requests } = mockApi({});
    await openSignUp();

    await fill({ ...newUser, email: 'paulo' });

    expect(fieldBox('Nome')).toHaveStyle(idleColor);
    expect(fieldBox('E-mail')).toHaveStyle(errorColor);
    expect(fieldBox('Senha')).toHaveStyle(idleColor);
    expect(requests).toEqual([]);
  });

  it('refuses a password shorter than 6 characters', async () => {
    const { requests } = mockApi({});
    await openSignUp();

    await fill({ ...newUser, password: '12345' });

    expect(fieldBox('Nome')).toHaveStyle(idleColor);
    expect(fieldBox('E-mail')).toHaveStyle(idleColor);
    expect(fieldBox('Senha')).toHaveStyle(errorColor);
    expect(requests).toEqual([]);
  });

  it('creates the account, confirms it and returns to the sign in screen', async () => {
    const { requests } = mockApi({ 'POST /users': { id: 'user-1' } });
    await openSignUp();

    await fill(newUser);

    expect(await screen.findByText('Faça seu logon')).toBeOnTheScreen();
    expect(requests).toEqual([{ route: 'POST /users', data: newUser }]);
    expect(Alert.alert).toHaveBeenCalledTimes(1);
    expect(Alert.alert).toHaveBeenCalledWith(
      'Cadastro realizado com sucesso.',
      'Você já pode fazer logon na aplicação.',
    );
  });

  it('returns to the sign in screen that was already open, without stacking another one', async () => {
    mockApi({ 'POST /users': { id: 'user-1' } });
    await openSignUp();

    await fill(newUser);
    await screen.findByText('Faça seu logon');

    expect(
      screen.getAllByText('Faça seu logon', { includeHiddenElements: true }),
    ).toHaveLength(1);
    await waitFor(() =>
      expect(
        screen.queryByText('Crie sua conta', { includeHiddenElements: true }),
      ).not.toBeOnTheScreen(),
    );
  });

  it('warns about the failure, and only about it, when the API refuses the account', async () => {
    mockApi({});
    await openSignUp();

    await fill(newUser);

    expect(Alert.alert).toHaveBeenCalledTimes(1);
    expect(Alert.alert).toHaveBeenCalledWith(
      'Error ao se cadastrar.',
      'Houve uma falha ao tentar se cadastrar.',
    );
    expect(screen.getByText('Crie sua conta')).toBeOnTheScreen();
  });

  it('moves through the fields and submits from the keyboard', async () => {
    const { requests } = mockApi({ 'POST /users': { id: 'user-1' } });
    const person = userEvent.setup();
    await openSignUp();

    await person.type(screen.getByPlaceholderText('Nome'), newUser.name);
    await fireEvent(screen.getByPlaceholderText('Nome'), 'submitEditing');
    await person.type(screen.getByPlaceholderText('E-mail'), newUser.email);
    await fireEvent(screen.getByPlaceholderText('E-mail'), 'submitEditing');

    expect(inputsCalledWith('focus')).toEqual(['E-mail', 'Senha']);

    await person.type(screen.getByPlaceholderText('Senha'), newUser.password);
    await fireEvent(screen.getByPlaceholderText('Senha'), 'submitEditing');

    expect(await screen.findByText('Faça seu logon')).toBeOnTheScreen();
    expect(requests).toEqual([{ route: 'POST /users', data: newUser }]);
  });

  it('goes back to the sign in screen without creating an account', async () => {
    const { requests } = mockApi({});
    await openSignUp();

    await userEvent.setup().press(icon('arrow-left'));

    expect(await screen.findByText('Faça seu logon')).toBeOnTheScreen();
    expect(requests).toEqual([]);
  });

  it('keeps the back button above the bottom safe area', async () => {
    setSafeArea(47, 34);
    await openSignUp();

    expect(screen.getByText('Voltar para logon').parent).toHaveStyle({
      paddingTop: 16,
      paddingBottom: 50,
    });
    expect(screen.getByText('Crie sua conta').parent?.parent).toHaveStyle({
      paddingBottom: 40,
    });
  });
});

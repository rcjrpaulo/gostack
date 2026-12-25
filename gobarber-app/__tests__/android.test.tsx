import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';

import { mockApi, resetApi } from './helpers/api';
import type * as AppHelpers from './helpers/app';

// The screens read the platform when they are loaded, so it is set before the app is required.
(Platform as { OS: string }).OS = 'android';

const { openApp, providers, storeSession } =
  require('./helpers/app') as typeof AppHelpers;

describe('App on Android', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 28, 10, 0, 0) });
  });

  afterEach(async () => {
    jest.useRealTimers();
    resetApi();
    await AsyncStorage.clear();
  });

  it('leaves more room under the sign in and sign up forms', async () => {
    await openApp();

    expect(screen.getByText('Faça seu logon').parent?.parent).toHaveStyle({
      paddingBottom: 70,
    });

    await userEvent.setup().press(screen.getByText('Criar uma conta'));

    expect(
      (await screen.findByText('Crie sua conta')).parent?.parent,
    ).toHaveStyle({ paddingBottom: 70 });
  });

  it('closes the date picker as soon as a date is picked', async () => {
    const { requests } = mockApi({
      'GET /providers': providers,
      'GET /providers/provider-1/day-availability': [],
    });
    const person = userEvent.setup();
    await storeSession();
    await openApp();
    await person.press(await screen.findByText('Diego Fernandes'));
    await person.press(await screen.findByText('Selecionar data'));

    await fireEvent(
      screen.getByTestId('date-picker'),
      'valueChange',
      {},
      new Date(2027, 0, 4, 10, 0, 0),
    );

    expect(screen.queryByTestId('date-picker')).not.toBeOnTheScreen();
    expect(requests.at(-1)?.params).toEqual({ year: 2027, month: 1, day: 4 });
  });
});

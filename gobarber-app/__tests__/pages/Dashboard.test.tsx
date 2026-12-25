import AsyncStorage from '@react-native-async-storage/async-storage';
import { screen, userEvent, waitFor } from '@testing-library/react-native';

import { mockApi, resetApi } from '../helpers/api';
import {
  image,
  openApp,
  providers,
  setSafeArea,
  storeSession,
  user,
} from '../helpers/app';

const openDashboard = async () => {
  await storeSession();
  await openApp();
  await screen.findByText('Diego Fernandes');
};

describe('pages/Dashboard', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(async () => {
    jest.useRealTimers();
    setSafeArea(0, 0);
    resetApi();
    await AsyncStorage.clear();
  });

  it('welcomes the signed in user and shows the avatar', async () => {
    mockApi({ 'GET /providers': providers });

    await openDashboard();

    expect(screen.getByText(/Bem vindo/)).toBeOnTheScreen();
    expect(screen.getByText('Paulo Cardoso')).toBeOnTheScreen();
    expect(image(user.avatar_url)).toBeOnTheScreen();
  });

  it('lists the providers of the API with their working hours', async () => {
    const { requests } = mockApi({ 'GET /providers': providers });

    await openDashboard();

    expect(screen.getByText('Cabeleireiros')).toBeOnTheScreen();
    expect(screen.getByText('Diego Fernandes')).toBeOnTheScreen();
    expect(screen.getByText('Guilherme Peixoto')).toBeOnTheScreen();
    expect(image(providers[0].avatar_url)).toBeOnTheScreen();
    expect(image(providers[1].avatar_url)).toBeOnTheScreen();
    expect(screen.getAllByText('Segunda à Sexta')).toHaveLength(2);
    expect(screen.getAllByText('8h às 18h')).toHaveLength(2);
    expect(requests.map(request => request.route)).toEqual(['GET /providers']);
  });

  it('opens the appointment screen for the chosen provider', async () => {
    const { requests } = mockApi({
      'GET /providers': providers,
      'GET /providers/provider-2/day-availability': [],
    });
    await openDashboard();

    await userEvent.setup().press(screen.getByText('Guilherme Peixoto'));

    expect(await screen.findByText('Escolha a data')).toBeOnTheScreen();
    expect(requests.map(request => request.route)).toContain(
      'GET /providers/provider-2/day-availability',
    );
  });

  it('opens the profile screen from the avatar', async () => {
    mockApi({ 'GET /providers': providers });
    await openDashboard();

    await userEvent.setup().press(image(user.avatar_url));

    await waitFor(() =>
      expect(screen.queryByText('Cabeleireiros')).not.toBeOnTheScreen(),
    );
    expect(
      screen.getByText('Cabeleireiros', { includeHiddenElements: true }),
    ).toBeOnTheScreen();
  });

  it('keeps the header below the status bar', async () => {
    mockApi({ 'GET /providers': providers });
    setSafeArea(47, 34);

    await openDashboard();

    expect(screen.getByText(/Bem vindo/).parent).toHaveStyle({
      paddingTop: 71,
      paddingBottom: 24,
    });
  });
});

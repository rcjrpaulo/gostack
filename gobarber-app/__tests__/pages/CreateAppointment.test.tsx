import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import {
  act,
  fireEvent,
  screen,
  userEvent,
  waitFor,
} from '@testing-library/react-native';

import { mockApi, resetApi } from '../helpers/api';
import {
  icon,
  image,
  openApp,
  providers,
  setSafeArea,
  storeSession,
  user,
} from '../helpers/app';

const availability = [
  { hour: 8, available: false },
  { hour: 9, available: true },
  { hour: 11, available: true },
  { hour: 12, available: true },
  { hour: 15, available: true },
  { hour: 17, available: false },
];

const selected = { backgroundColor: '#ff9000' };
const notSelected = { backgroundColor: '#3e3b47' };

const routes = {
  'GET /providers': providers,
  'GET /providers/provider-1/day-availability': availability,
  'GET /providers/provider-2/day-availability': availability,
  'POST /appointments': { id: 'appointment-1' },
};

const openCreateAppointment = async () => {
  await storeSession();
  await openApp();
  await userEvent.setup().press(await screen.findByText('Guilherme Peixoto'));
  await screen.findByText('09:00');
};

const button = (label: string) => screen.getByText(label).parent;

describe('pages/CreateAppointment', () => {
  beforeEach(() => {
    // Monday, 28 December 2026, 10:00.
    jest.useFakeTimers({ now: new Date(2026, 11, 28, 10, 0, 0) });
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(async () => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    setSafeArea(0, 0);
    resetApi();
    await AsyncStorage.clear();
  });

  it('shows the providers with the one chosen on the dashboard selected', async () => {
    mockApi(routes);

    await openCreateAppointment();

    expect(image(user.avatar_url)).toBeOnTheScreen();
    expect(image(providers[0].avatar_url)).toBeOnTheScreen();
    expect(button('Guilherme Peixoto')).toHaveStyle(selected);
    expect(screen.getByText('Guilherme Peixoto')).toHaveStyle({
      color: '#232129',
    });
    expect(button('Diego Fernandes')).toHaveStyle(notSelected);
    expect(screen.getByText('Diego Fernandes')).toHaveStyle({
      color: '#f4ede8',
    });
  });

  it("asks the API for the provider's free hours of today", async () => {
    const { requests } = mockApi(routes);

    await openCreateAppointment();

    expect(requests).toContainEqual({
      route: 'GET /providers/provider-2/day-availability',
      params: { year: 2026, month: 12, day: 28 },
      authorization: 'Bearer stored-token',
    });
  });

  it('splits the hours into morning (before 12h) and afternoon', async () => {
    mockApi(routes);

    await openCreateAppointment();

    const texts = screen.getAllByText(/./).map(text => text.props.children);

    expect(texts.slice(texts.indexOf('Manhã'))).toEqual([
      'Manhã',
      '08:00',
      '09:00',
      '11:00',
      'Tarde',
      '12:00',
      '15:00',
      '17:00',
      'Agendar',
    ]);
  });

  it('dims the hours that are taken and does not let them be chosen', async () => {
    mockApi(routes);
    const person = userEvent.setup();
    await openCreateAppointment();

    expect(button('08:00')).toHaveStyle({ opacity: 0.3 });
    expect(button('17:00')).toHaveStyle({ opacity: 0.3 });
    expect(button('09:00')).toHaveStyle({ opacity: 1 });
    expect(button('15:00')).toHaveStyle({ opacity: 1 });

    await person.press(screen.getByText('08:00'));
    await person.press(screen.getByText('17:00'));

    expect(button('08:00')).toHaveStyle(notSelected);
    expect(button('17:00')).toHaveStyle(notSelected);
  });

  it('highlights the chosen hour, one at a time', async () => {
    mockApi(routes);
    const person = userEvent.setup();
    await openCreateAppointment();

    await person.press(screen.getByText('09:00'));

    expect(button('09:00')).toHaveStyle(selected);
    expect(screen.getByText('09:00')).toHaveStyle({ color: '#232129' });
    expect(button('15:00')).toHaveStyle(notSelected);
    expect(screen.getByText('15:00')).toHaveStyle({ color: '#f4ede8' });

    await person.press(screen.getByText('15:00'));

    expect(button('09:00')).toHaveStyle(notSelected);
    expect(button('15:00')).toHaveStyle(selected);
  });

  it('loads the free hours again when another provider is chosen', async () => {
    const { requests } = mockApi(routes);
    await openCreateAppointment();

    await userEvent.setup().press(screen.getByText('Diego Fernandes'));

    expect(button('Diego Fernandes')).toHaveStyle(selected);
    expect(button('Guilherme Peixoto')).toHaveStyle(notSelected);
    expect(requests.at(-1)).toEqual({
      route: 'GET /providers/provider-1/day-availability',
      params: { year: 2026, month: 12, day: 28 },
      authorization: 'Bearer stored-token',
    });
  });

  it('ignores a late answer of a provider that is no longer selected', async () => {
    let answerDiego: (answer: unknown) => void = () => {};

    mockApi({
      ...routes,
      'GET /providers/provider-1/day-availability': () =>
        new Promise(resolve => {
          answerDiego = resolve;
        }),
    });
    const person = userEvent.setup();
    await openCreateAppointment();

    await person.press(screen.getByText('Diego Fernandes'));
    await person.press(screen.getByText('Guilherme Peixoto'));
    await act(async () => answerDiego([{ hour: 13, available: true }]));

    expect(button('Guilherme Peixoto')).toHaveStyle(selected);
    expect(screen.getByText('09:00')).toBeOnTheScreen();
    expect(screen.queryByText('13:00')).not.toBeOnTheScreen();
  });

  it('opens and closes the date picker with the button', async () => {
    mockApi(routes);
    const person = userEvent.setup();
    await openCreateAppointment();

    expect(screen.queryByTestId('date-picker')).not.toBeOnTheScreen();

    await person.press(screen.getByText('Selecionar data'));

    expect(screen.getByTestId('date-picker')).toHaveProp('mode', 'date');
    expect(screen.getByTestId('date-picker').props.value.toDateString()).toBe(
      new Date(2026, 11, 28).toDateString(),
    );

    await person.press(screen.getByText('Selecionar data'));

    expect(screen.queryByTestId('date-picker')).not.toBeOnTheScreen();
  });

  it('loads the free hours of the picked date and keeps the picker open on iOS', async () => {
    const { requests } = mockApi(routes);
    const person = userEvent.setup();
    await openCreateAppointment();
    await person.press(screen.getByText('Selecionar data'));

    await fireEvent(
      screen.getByTestId('date-picker'),
      'valueChange',
      {},
      new Date(2027, 0, 4, 10, 0, 0),
    );

    expect(requests.at(-1)).toEqual({
      route: 'GET /providers/provider-2/day-availability',
      params: { year: 2027, month: 1, day: 4 },
      authorization: 'Bearer stored-token',
    });
    expect(screen.getByTestId('date-picker')).toHaveProp(
      'value',
      new Date(2027, 0, 4, 10, 0, 0),
    );
  });

  it('closes the date picker when it is dismissed', async () => {
    mockApi(routes);
    await openCreateAppointment();
    await userEvent.setup().press(screen.getByText('Selecionar data'));

    await fireEvent(screen.getByTestId('date-picker'), 'dismiss');

    expect(screen.queryByTestId('date-picker')).not.toBeOnTheScreen();
  });

  it('books the chosen provider, date and hour, then confirms on a new screen', async () => {
    const { requests } = mockApi(routes);
    const person = userEvent.setup();
    await openCreateAppointment();
    await person.press(screen.getByText('Selecionar data'));
    await fireEvent(
      screen.getByTestId('date-picker'),
      'valueChange',
      {},
      new Date(2027, 0, 4, 10, 30, 0),
    );
    await person.press(screen.getByText('15:00'));

    await person.press(screen.getByText('Agendar'));

    expect(await screen.findByText('Agendamento concluído')).toBeOnTheScreen();
    expect(
      screen.getByText('segunda-feira, dia 04 de janeiro de 2027 às 15:00h'),
    ).toBeOnTheScreen();
    expect(icon('check')).toBeOnTheScreen();
    expect(requests.at(-1)).toEqual({
      route: 'POST /appointments',
      data: {
        provider_id: 'provider-2',
        date: new Date(2027, 0, 4, 15, 0, 0).toISOString(),
      },
      authorization: 'Bearer stored-token',
    });
  });

  it('sends midnight when no hour was chosen, leaving the refusal to the API', async () => {
    const { requests } = mockApi(routes);
    await openCreateAppointment();

    await userEvent.setup().press(screen.getByText('Agendar'));

    await screen.findByText('Agendamento concluído');

    const sent = requests.at(-1)?.data as { provider_id: string; date: string };
    const date = new Date(sent.date);

    expect(sent.provider_id).toBe('provider-2');
    expect(date.toDateString()).toBe(new Date(2026, 11, 28).toDateString());
    expect([date.getHours(), date.getMinutes()]).toEqual([0, 0]);
  });

  it('returns to a fresh dashboard after the confirmation', async () => {
    mockApi(routes);
    const person = userEvent.setup();
    await openCreateAppointment();
    await person.press(screen.getByText('09:00'));
    await person.press(screen.getByText('Agendar'));

    await person.press(await screen.findByText('Ok'));

    expect(await screen.findByText('Cabeleireiros')).toBeOnTheScreen();
    await waitFor(() =>
      expect(
        screen.queryByText('Agendamento concluído', {
          includeHiddenElements: true,
        }),
      ).not.toBeOnTheScreen(),
    );
    expect(
      screen.queryByText('Escolha a data', { includeHiddenElements: true }),
    ).not.toBeOnTheScreen();
  });

  it('warns and stays on the screen when the API refuses the appointment', async () => {
    const routesWithoutBooking: Partial<typeof routes> = { ...routes };
    delete routesWithoutBooking['POST /appointments'];
    mockApi(routesWithoutBooking);
    const person = userEvent.setup();
    await openCreateAppointment();
    await person.press(screen.getByText('09:00'));

    await person.press(screen.getByText('Agendar'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Erro ao criar agendamento',
      'Ocorreu um erro ao criar o agendamento!',
    );
    expect(screen.getByText('Escolha a data')).toBeOnTheScreen();
    expect(screen.queryByText('Agendamento concluído')).not.toBeOnTheScreen();
  });

  it('goes back to the dashboard with the back button', async () => {
    mockApi(routes);
    await openCreateAppointment();

    await userEvent.setup().press(icon('chevron-left'));

    await waitFor(() =>
      expect(screen.queryByText('Escolha a data')).not.toBeOnTheScreen(),
    );
    expect(screen.getAllByText('Segunda à Sexta')).toHaveLength(2);
  });

  it('keeps the header below the status bar', async () => {
    mockApi(routes);
    setSafeArea(47, 34);

    await openCreateAppointment();

    expect(icon('chevron-left').parent?.parent).toHaveStyle({
      paddingTop: 71,
      paddingBottom: 24,
    });
  });
});

import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../../services/api';
import { renderApp, resetApp, signedIn } from '../../testUtils';

vi.mock('../../services/api');

interface Params {
  params: { year: number; month: number; day?: number };
}

// Wednesday, December 16, 2026, 10:00
const NOW = new Date(2026, 11, 16, 10, 0, 0);

const at = (day: number, hour: number): string =>
  new Date(2026, 11, day, hour, 0, 0).toISOString();

const appointment = (
  id: string,
  day: number,
  hour: number,
  name: string,
): unknown => ({
  id,
  date: at(day, hour),
  user: { name, avatar_url: `https://example.com/${id}.png` },
});

const appointmentsByDay: Record<number, unknown[]> = {
  16: [
    appointment('a1', 16, 9, 'Cliente das nove'),
    appointment('a2', 16, 11, 'Cliente das onze'),
    appointment('a3', 16, 12, 'Cliente do meio-dia'),
    appointment('a4', 16, 15, 'Cliente das quinze'),
  ],
  17: [appointment('b1', 17, 14, 'Cliente de amanhã')],
};

// December 18 (Friday) and January 5 (Tuesday) have no free hours
const unavailableDayByMonth: Record<number, number> = { 12: 18, 1: 5 };

const answer = (): void => {
  vi.mocked(api.get).mockImplementation(
    async (url: string, config?: unknown) => {
      const { params } = config as Params;

      if (url === '/appointments/me') {
        return { data: appointmentsByDay[params.day as number] || [] };
      }

      return {
        data: Array.from({ length: 31 }, (_, index) => ({
          day: index + 1,
          available: index + 1 !== unavailableDayByMonth[params.month],
        })),
      };
    },
  );
};

const callsTo = (url: string): unknown[] =>
  vi
    .mocked(api.get)
    .mock.calls.filter(call => call[0] === url)
    .map(call => (call[1] as Params).params);

const day = (number: number): HTMLElement =>
  within(screen.getByRole('grid')).getByText(String(number));

const section = (title: string): HTMLElement =>
  screen.getByText(title).parentElement as HTMLElement;

const open = async (): Promise<void> => {
  renderApp('/dashboard');

  await screen.findByText('Cliente das quinze');
  await waitFor(() => expect(day(18)).toBeDisabled());
};

describe('Dashboard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    resetApp();
    signedIn();
    answer();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('greets the user and links the name to the profile', async () => {
    await open();

    expect(screen.getByAltText('GoBarber')).toBeInTheDocument();
    expect(screen.getByText('Bem vindo,')).toBeInTheDocument();
    expect(screen.getByAltText('Maria Barbeira')).toHaveAttribute(
      'src',
      'https://example.com/maria.png',
    );

    const profile = screen.getByRole('link', { name: 'Maria Barbeira' });

    expect(profile).toHaveAttribute('href', '/profile');

    fireEvent.click(profile);

    expect(
      await screen.findByRole('heading', { name: 'Meu perfil' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/profile');
  });

  it('asks the API for the free days of the month and for the appointments of today', async () => {
    await open();

    expect(callsTo('/providers/user-1/month-availability')).toEqual([
      { year: 2026, month: 12 },
    ]);
    expect(callsTo('/appointments/me')).toEqual([
      { year: 2026, month: 12, day: 16 },
    ]);
  });

  it('says that the day shown is today, with the date and the weekday in Portuguese', async () => {
    await open();

    const date = screen.getByText('Hoje').parentElement as HTMLElement;

    expect(Array.from(date.children).map(piece => piece.textContent)).toEqual([
      'Hoje',
      'Dia 16 de dezembro',
      'quarta-feira',
    ]);
  });

  it('highlights the next appointment: the first one after the current time', async () => {
    await open();

    const next = section('Agendamento a seguir');

    expect(within(next).getByText('Cliente das onze')).toBeInTheDocument();
    expect(within(next).getByText('11:00')).toBeInTheDocument();
    expect(within(next).getByAltText('Cliente das onze')).toHaveAttribute(
      'src',
      'https://example.com/a2.png',
    );
    expect(within(next).queryByText('Cliente das nove')).toBeNull();
  });

  it('shows no next appointment when all of today are in the past', async () => {
    vi.setSystemTime(new Date(2026, 11, 16, 18, 0, 0));

    await open();

    expect(screen.getByText('Hoje')).toBeInTheDocument();
    expect(screen.queryByText('Agendamento a seguir')).toBeNull();
  });

  it('puts the appointments before noon in the morning and the others in the afternoon', async () => {
    await open();

    const morning = section('Manhã');
    const afternoon = section('Tarde');

    expect(
      within(morning)
        .getAllByRole('img')
        .map(photo => photo.getAttribute('alt')),
    ).toEqual(['Cliente das nove', 'Cliente das onze']);
    expect(within(morning).getByText('09:00')).toBeInTheDocument();
    expect(within(morning).getByText('11:00')).toBeInTheDocument();
    expect(
      within(afternoon)
        .getAllByRole('img')
        .map(photo => photo.getAttribute('alt')),
    ).toEqual(['Cliente do meio-dia', 'Cliente das quinze']);
    expect(within(afternoon).getByText('12:00')).toBeInTheDocument();
    expect(within(afternoon).getByText('15:00')).toBeInTheDocument();
  });

  it('shows the calendar in Portuguese with the current day selected', async () => {
    await open();

    const calendar = screen.getByRole('grid').closest('aside') as HTMLElement;

    expect(within(calendar).getByText('Dezembro 2026')).toBeInTheDocument();
    expect(
      within(calendar)
        .getAllByRole('columnheader', { hidden: true })
        .map(weekday => weekday.textContent),
    ).toEqual(['D', 'S', 'T', 'Q', 'Q', 'S', 'S']);
    expect(day(16).closest('td')).toHaveAttribute('aria-selected', 'true');
    expect(calendar.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
  });

  it('blocks weekends and the days that the API says are full', async () => {
    await open();

    // the 19th and 20th are Saturday and Sunday; the 18th is the day with no free hours
    expect(day(19)).toBeDisabled();
    expect(day(20)).toBeDisabled();
    expect(day(18)).toBeDisabled();
    expect(day(17)).toBeEnabled();
    expect(day(21)).toBeEnabled();
  });

  it('does not let the user go to a month in the past', async () => {
    await open();

    const previousButton = (): HTMLElement | null =>
      screen.queryByRole('button', { name: 'Go to the Previous Month' });

    // in the current month the back button is hidden
    expect(previousButton()).toBeNull();

    fireEvent.click(
      screen.getByRole('button', { name: 'Go to the Next Month' }),
    );
    await screen.findByText('Janeiro 2027');

    fireEvent.click(previousButton() as HTMLElement);

    expect(await screen.findByText('Dezembro 2026')).toBeInTheDocument();
    expect(previousButton()).toBeNull();
  });

  it('shows the appointments of another day when it is clicked', async () => {
    await open();

    fireEvent.click(day(17));

    expect(await screen.findByText('Cliente de amanhã')).toBeInTheDocument();
    expect(screen.getByText('14:00')).toBeInTheDocument();
    expect(screen.queryByText('Cliente das nove')).toBeNull();
    expect(callsTo('/appointments/me')).toEqual([
      { year: 2026, month: 12, day: 16 },
      { year: 2026, month: 12, day: 17 },
    ]);
    expect(screen.getByText('Dia 17 de dezembro')).toBeInTheDocument();
    expect(screen.getByText('quinta-feira')).toBeInTheDocument();
    expect(day(17).closest('td')).toHaveAttribute('aria-selected', 'true');
    expect(day(16).closest('td')).not.toHaveAttribute('aria-selected');
  });

  it('shows "Hoje" and the next appointment only for today', async () => {
    await open();

    fireEvent.click(day(17));
    await screen.findByText('Cliente de amanhã');

    expect(screen.queryByText('Hoje')).toBeNull();
    expect(screen.queryByText('Agendamento a seguir')).toBeNull();
  });

  it('ignores the click on a blocked day', async () => {
    await open();

    fireEvent.click(day(18));
    fireEvent.click(day(19));

    expect(screen.getByText('Dia 16 de dezembro')).toBeInTheDocument();
    expect(callsTo('/appointments/me')).toHaveLength(1);
  });

  it('asks for the free days again when the month changes', async () => {
    await open();

    fireEvent.click(
      screen.getByRole('button', { name: 'Go to the Next Month' }),
    );

    expect(await screen.findByText('Janeiro 2027')).toBeInTheDocument();
    await waitFor(() =>
      expect(callsTo('/providers/user-1/month-availability')).toEqual([
        { year: 2026, month: 12 },
        { year: 2027, month: 1 },
      ]),
    );
    await waitFor(() => expect(day(5)).toBeDisabled());
    expect(day(18)).toBeEnabled();
    expect(day(4)).toBeEnabled();
    // changing the month does not change the chosen day
    expect(callsTo('/appointments/me')).toHaveLength(1);
    expect(screen.getByText('Dia 16 de dezembro')).toBeInTheDocument();
  });

  it('ignores a late answer of the day that is no longer selected', async () => {
    await open();

    let answerTomorrow: (answer: unknown) => void = () => {};
    const answerNow = vi.mocked(api.get).getMockImplementation()!;

    vi.mocked(api.get).mockImplementation((url: string, config?: unknown) =>
      url === '/appointments/me' && (config as Params).params.day === 17
        ? new Promise(resolve => {
            answerTomorrow = resolve;
          })
        : answerNow(url, config as object),
    );

    fireEvent.click(day(17));
    await screen.findByText('Dia 17 de dezembro');
    fireEvent.click(day(16));
    await waitFor(() => expect(callsTo('/appointments/me')).toHaveLength(3));

    await act(async () => answerTomorrow({ data: appointmentsByDay[17] }));

    expect(screen.getByText('Dia 16 de dezembro')).toBeInTheDocument();
    expect(screen.queryByText('Cliente de amanhã')).toBeNull();
    expect(screen.getAllByText('Cliente das onze')).not.toHaveLength(0);
  });

  it('ignores a late answer of the month that is no longer shown', async () => {
    let answerDecember: (answer: unknown) => void = () => {};
    const answerNow = vi.mocked(api.get).getMockImplementation()!;

    vi.mocked(api.get).mockImplementation((url: string, config?: unknown) =>
      url !== '/appointments/me' && (config as Params).params.month === 12
        ? new Promise(resolve => {
            answerDecember = resolve;
          })
        : answerNow(url, config as object),
    );

    renderApp('/dashboard');
    await screen.findByText('Cliente das quinze');
    fireEvent.click(
      screen.getByRole('button', { name: 'Go to the Next Month' }),
    );
    await waitFor(() => expect(day(5)).toBeDisabled());

    await act(async () =>
      answerDecember({ data: [{ day: 18, available: false }] }),
    );

    expect(day(5)).toBeDisabled();
    expect(day(18)).toBeEnabled();
  });

  it('shows empty morning and afternoon for a day without appointments', async () => {
    await open();

    fireEvent.click(day(21));

    await waitFor(() =>
      expect(screen.queryByText('Cliente das nove')).toBeNull(),
    );
    expect(section('Manhã').querySelectorAll('img')).toHaveLength(0);
    expect(section('Tarde').querySelectorAll('img')).toHaveLength(0);
  });

  it('signs out with the power button and goes back to the sign in page', async () => {
    await open();

    const header = screen
      .getByAltText('GoBarber')
      .closest('header') as HTMLElement;

    fireEvent.click(within(header).getByRole('button'));

    expect(
      await screen.findByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(localStorage.getItem('@GoBarber:token')).toBeNull();
    expect(localStorage.getItem('@GoBarber:user')).toBeNull();
  });
});

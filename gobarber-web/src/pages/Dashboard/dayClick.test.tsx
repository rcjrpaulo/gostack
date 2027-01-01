import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import api from '../../services/api';
import { renderApp, resetApp, signedIn } from '../../testUtils';

vi.mock('../../services/api');

// The real calendar does not even report a click on a blocked day. Here it is
// replaced by a fake that reports every click, to test the rule of the screen
// itself: it only changes days when the day is in the schedule and not blocked.
vi.mock('react-day-picker', () => {
  type DayClick = (
    day: Date,
    modifiers: { available: boolean; disabled: boolean },
  ) => void;

  const DayPicker: React.FC<{ onDayClick: DayClick }> = ({ onDayClick }) => (
    <>
      <button
        type='button'
        onClick={() =>
          onDayClick(new Date(2026, 11, 17), {
            available: true,
            disabled: false,
          })
        }
      >
        free day
      </button>
      <button
        type='button'
        onClick={() =>
          onDayClick(new Date(2026, 11, 18), {
            available: true,
            disabled: true,
          })
        }
      >
        blocked day
      </button>
      <button
        type='button'
        onClick={() =>
          onDayClick(new Date(2026, 11, 19), {
            available: false,
            disabled: false,
          })
        }
      >
        dia fora da agenda
      </button>
    </>
  );

  return { DayPicker };
});

const appointmentCalls = (): unknown[] =>
  vi
    .mocked(api.get)
    .mock.calls.filter(call => call[0] === '/appointments/me')
    .map(call => (call[1] as { params: unknown }).params);

describe('Dashboard: choosing a day', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 16, 10, 0, 0));
    resetApp();
    signedIn();
    vi.mocked(api.get).mockResolvedValue({ data: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the current day when the calendar reports a blocked day or one out of the schedule', async () => {
    renderApp('/dashboard');
    await waitFor(() => expect(appointmentCalls()).toHaveLength(1));

    fireEvent.click(screen.getByRole('button', { name: 'blocked day' }));
    fireEvent.click(screen.getByRole('button', { name: 'dia fora da agenda' }));

    expect(screen.getByText('Dia 16 de dezembro')).toBeInTheDocument();
    expect(appointmentCalls()).toEqual([{ year: 2026, month: 12, day: 16 }]);
  });

  it('changes the day when the calendar reports a free day', async () => {
    renderApp('/dashboard');
    await waitFor(() => expect(appointmentCalls()).toHaveLength(1));

    fireEvent.click(screen.getByRole('button', { name: 'free day' }));

    expect(await screen.findByText('Dia 17 de dezembro')).toBeInTheDocument();
    await waitFor(() =>
      expect(appointmentCalls()).toEqual([
        { year: 2026, month: 12, day: 16 },
        { year: 2026, month: 12, day: 17 },
      ]),
    );
  });
});

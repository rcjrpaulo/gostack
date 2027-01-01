import { useEffect, useMemo, useState } from 'react';
import { format, isAfter, parseISO } from 'date-fns';

import api from '../../services/api';

export interface IAppointment {
  id: string;
  date: string;
  hourFormatted: string;
  user: {
    name: string;
    avatar_url: string;
  };
}

interface IDayAppointments {
  morningAppointments: IAppointment[];
  afternoonAppointments: IAppointment[];
  nextAppointment?: IAppointment;
}

const isMorning = ({ date }: IAppointment): boolean =>
  parseISO(date).getHours() < 12;

/** The logged-in provider's schedule on the chosen day, split into morning and afternoon. */
export const useDayAppointments = (selectedDate: Date): IDayAppointments => {
  const [appointments, setAppointments] = useState<IAppointment[]>([]);

  useEffect(() => {
    let ignore = false;

    void api
      .get<IAppointment[]>('/appointments/me', {
        params: {
          year: selectedDate.getFullYear(),
          month: selectedDate.getMonth() + 1,
          day: selectedDate.getDate(),
        },
      })
      .then(response => {
        if (ignore) {
          return;
        }

        const appointmentsFormatted = response.data.map(appointment => ({
          ...appointment,
          hourFormatted: format(parseISO(appointment.date), 'HH:mm'),
        }));

        setAppointments(appointmentsFormatted);
      });

    // Quick change of day: the answer for the previous day must not overwrite the new one.
    return () => {
      ignore = true;
    };
  }, [selectedDate]);

  return useMemo(
    () => ({
      morningAppointments: appointments.filter(isMorning),
      afternoonAppointments: appointments.filter(
        appointment => !isMorning(appointment),
      ),
      nextAppointment: appointments.find(({ date }) =>
        isAfter(parseISO(date), new Date()),
      ),
    }),
    [appointments],
  );
};

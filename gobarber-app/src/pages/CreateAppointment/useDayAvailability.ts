import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';

import api from '../../services/api';

interface AvailabilityItem {
  hour: number;
  available: boolean;
}

export interface FormattedHour extends AvailabilityItem {
  hourFormatted: string;
}

interface DayAvailability {
  morning: FormattedHour[];
  afternoon: FormattedHour[];
}

const formatHour = ({ hour, available }: AvailabilityItem): FormattedHour => ({
  hour,
  available,
  hourFormatted: format(new Date().setHours(hour), 'HH:00'),
});

/** Horários do cabeleireiro no dia escolhido, separados em manhã e tarde. */
export const useDayAvailability = (
  providerId: string,
  date: Date,
): DayAvailability => {
  const [availability, setAvailability] = useState<AvailabilityItem[]>([]);

  useEffect(() => {
    api
      .get(`/providers/${providerId}/day-availability`, {
        params: {
          year: date.getFullYear(),
          month: date.getMonth() + 1,
          day: date.getDate(),
        },
      })
      .then(response => setAvailability(response.data));
  }, [date, providerId]);

  return useMemo(
    () => ({
      morning: availability.filter(({ hour }) => hour < 12).map(formatHour),
      afternoon: availability.filter(({ hour }) => hour >= 12).map(formatHour),
    }),
    [availability],
  );
};

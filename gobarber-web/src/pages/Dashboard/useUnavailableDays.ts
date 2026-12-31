import { useEffect, useMemo, useState } from 'react';

import api from '../../services/api';

interface IMonthAvailabilityItem {
  day: number;
  available: boolean;
}

/** Dias do mês em que o prestador não tem horário livre, segundo a API. */
export const useUnavailableDays = (providerId: string, month: Date): Date[] => {
  const [monthAvailability, setMonthAvailability] = useState<
    IMonthAvailabilityItem[]
  >([]);

  useEffect(() => {
    api
      .get(`/providers/${providerId}/month-availability`, {
        params: {
          year: month.getFullYear(),
          month: month.getMonth() + 1,
        },
      })
      .then(response => setMonthAvailability(response.data));
  }, [month, providerId]);

  return useMemo(
    () =>
      monthAvailability
        .filter(monthDay => monthDay.available === false)
        .map(
          monthDay =>
            new Date(month.getFullYear(), month.getMonth(), monthDay.day),
        ),
    [month, monthAvailability],
  );
};

import { useEffect, useMemo, useState } from 'react';

import api from '../../services/api';

interface IMonthAvailabilityItem {
  day: number;
  available: boolean;
}

/** Days of the month on which the provider has no free hours, according to the API. */
export const useUnavailableDays = (providerId: string, month: Date): Date[] => {
  const [monthAvailability, setMonthAvailability] = useState<
    IMonthAvailabilityItem[]
  >([]);

  useEffect(() => {
    let ignore = false;

    void api
      .get<IMonthAvailabilityItem[]>(
        `/providers/${providerId}/month-availability`,
        {
          params: {
            year: month.getFullYear(),
            month: month.getMonth() + 1,
          },
        },
      )
      .then(response => {
        if (!ignore) {
          setMonthAvailability(response.data);
        }
      });

    // Quick change of month: the answer for the previous month must not apply to the new one.
    return () => {
      ignore = true;
    };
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

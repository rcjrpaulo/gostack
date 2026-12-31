import React, { useCallback, useState } from 'react';
import { DayPicker, Modifiers } from 'react-day-picker';

import { useAuth } from '../../hooks/auth';

import { useUnavailableDays } from './useUnavailableDays';
import { Calendar } from './styles';

interface AppointmentsCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const weekdaysShort = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const months = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const AppointmentsCalendar: React.FC<AppointmentsCalendarProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const { user } = useAuth();
  const unavailableDays = useUnavailableDays(user.id, currentMonth);

  const handleDayClick = useCallback(
    (day: Date, modifiers: Modifiers) => {
      if (modifiers.available && !modifiers.disabled) {
        onSelectDate(day);
      }
    },
    [onSelectDate],
  );

  return (
    <Calendar>
      <DayPicker
        mode='single'
        formatters={{
          formatWeekdayName: weekday => weekdaysShort[weekday.getDay()],
          formatCaption: month =>
            `${months[month.getMonth()]} ${month.getFullYear()}`,
        }}
        startMonth={new Date()}
        disabled={[{ dayOfWeek: [0, 6] }, ...unavailableDays]}
        modifiers={{
          available: {
            dayOfWeek: [1, 2, 3, 4, 5],
          },
        }}
        modifiersClassNames={{ available: 'rdp-available' }}
        selected={selectedDate}
        onMonthChange={setCurrentMonth}
        onDayClick={handleDayClick}
      />
    </Calendar>
  );
};

export default AppointmentsCalendar;

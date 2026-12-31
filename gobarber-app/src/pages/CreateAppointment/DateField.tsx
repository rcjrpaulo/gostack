import React, { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import {
  Calendar,
  OpenDatePickerButton,
  OpenDatePickerButtonText,
  Title,
} from './styles';

interface DateFieldProps {
  value: Date;
  onChange(date: Date): void;
}

const DateField: React.FC<DateFieldProps> = ({ value, onChange }) => {
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleToggleDatePicker = useCallback(() => {
    setShowDatePicker(state => !state);
  }, []);

  const handleDateChanged = useCallback(
    (_: unknown, date: Date) => {
      // No Android o calendário é um diálogo: fecha sozinho ao escolher a data.
      if (Platform.OS === 'android') {
        setShowDatePicker(false);
      }

      onChange(date);
    },
    [onChange],
  );

  const handleDatePickerDismissed = useCallback(() => {
    setShowDatePicker(false);
  }, []);

  return (
    <Calendar>
      <Title>Escolha a data</Title>

      <OpenDatePickerButton onPress={handleToggleDatePicker}>
        <OpenDatePickerButtonText>Selecionar data</OpenDatePickerButtonText>
      </OpenDatePickerButton>

      {showDatePicker && (
        <DateTimePicker
          mode='date'
          display='calendar'
          value={value}
          onValueChange={handleDateChanged}
          onDismiss={handleDatePickerDismissed}
        />
      )}
    </Calendar>
  );
};

export default DateField;

import React from 'react';

import { FormattedHour } from './useDayAvailability';
import {
  Hour,
  HourText,
  Section,
  SectionContent,
  SectionTitle,
} from './styles';

interface HoursSectionProps {
  title: string;
  hours: FormattedHour[];
  selectedHour: number;
  onSelectHour(hour: number): void;
}

const HoursSection: React.FC<HoursSectionProps> = ({
  title,
  hours,
  selectedHour,
  onSelectHour,
}) => (
  <Section>
    <SectionTitle>{title}</SectionTitle>

    <SectionContent horizontal showsHorizontalScrollIndicator={false}>
      {hours.map(({ hour, available, hourFormatted }) => (
        <Hour
          selected={selectedHour === hour}
          enabled={available}
          available={available}
          key={hourFormatted}
          onPress={() => onSelectHour(hour)}
        >
          <HourText selected={selectedHour === hour}>{hourFormatted}</HourText>
        </Hour>
      ))}
    </SectionContent>
  </Section>
);

export default HoursSection;

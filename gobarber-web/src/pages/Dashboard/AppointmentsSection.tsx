import React from 'react';
import { FiClock } from 'react-icons/fi';

import { IAppointment } from './useDayAppointments';
import { Appointment, Section } from './styles';

interface AppointmentsSectionProps {
  title: string;
  appointments: IAppointment[];
}

const AppointmentsSection: React.FC<AppointmentsSectionProps> = ({
  title,
  appointments,
}) => (
  <Section>
    <strong>{title}</strong>

    {appointments.map(appointment => (
      <Appointment key={appointment.id}>
        <span>
          <FiClock />
          {appointment.hourFormatted}
        </span>

        <div>
          <img src={appointment.user.avatar_url} alt={appointment.user.name} />

          <strong>{appointment.user.name}</strong>
        </div>
      </Appointment>
    ))}
  </Section>
);

export default AppointmentsSection;

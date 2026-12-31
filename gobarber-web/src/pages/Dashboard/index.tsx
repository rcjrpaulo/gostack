import React, { useState } from 'react';
import { format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';
import { FiClock } from 'react-icons/fi';

import AppointmentsCalendar from './AppointmentsCalendar';
import AppointmentsSection from './AppointmentsSection';
import DashboardHeader from './DashboardHeader';
import { useDayAppointments } from './useDayAppointments';
import { Container, Content, NextAppointment, Schedule } from './styles';

const Dashboard: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { morningAppointments, afternoonAppointments, nextAppointment } =
    useDayAppointments(selectedDate);

  return (
    <Container>
      <DashboardHeader />

      <Content>
        <Schedule>
          <h1>Horários agendados</h1>
          <p>
            {isToday(selectedDate) && <span>Hoje</span>}

            <span>
              {format(selectedDate, "'Dia' dd 'de' MMMM", { locale: ptBR })}
            </span>
            <span>{format(selectedDate, 'cccc', { locale: ptBR })}</span>
          </p>

          {isToday(selectedDate) && nextAppointment && (
            <NextAppointment>
              <strong>Agendamento a seguir</strong>
              <div>
                <img
                  src={nextAppointment.user.avatar_url}
                  alt={nextAppointment.user.name}
                />

                <strong>{nextAppointment.user.name}</strong>
                <span>
                  <FiClock />
                  {nextAppointment.hourFormatted}
                </span>
              </div>
            </NextAppointment>
          )}

          <AppointmentsSection
            title='Manhã'
            appointments={morningAppointments}
          />
          <AppointmentsSection
            title='Tarde'
            appointments={afternoonAppointments}
          />
        </Schedule>

        <AppointmentsCalendar
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      </Content>
    </Container>
  );
};

export default Dashboard;

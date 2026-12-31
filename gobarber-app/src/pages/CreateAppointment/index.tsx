import React, { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@react-native-vector-icons/feather/static';

import { useAuth } from '../../hooks/auth';
import { useProviders } from '../../hooks/providers';
import api from '../../services/api';

import DateField from './DateField';
import HoursSection from './HoursSection';
import ProviderPicker from './ProviderPicker';
import { useDayAvailability } from './useDayAvailability';
import {
  BackButton,
  Container,
  Content,
  CreateAppointmentButton,
  CreateAppointmentButtonText,
  Header,
  HeaderTitle,
  Schedule,
  Title,
  UserAvatar,
} from './styles';

interface IRouteParams {
  providerId: string;
}

const CreateAppointment: React.FC = () => {
  const { user } = useAuth();
  const route = useRoute();
  const { goBack, navigate } = useNavigation();
  const { top } = useSafeAreaInsets();

  const { providerId } = route.params as IRouteParams;

  const [selectedProvider, setSelectedProvider] = useState(providerId);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedHour, setSelectedHour] = useState(0);

  const providers = useProviders();
  const { morning, afternoon } = useDayAvailability(
    selectedProvider,
    selectedDate,
  );

  const handleCreateAppointment = useCallback(async () => {
    try {
      const date = new Date(selectedDate);

      date.setHours(selectedHour);
      date.setMinutes(0);

      await api.post('/appointments', {
        provider_id: selectedProvider,
        date,
      });

      navigate('AppointmentCreated', { date: date.getTime() });
    } catch {
      Alert.alert(
        'Erro ao criar agendamento',
        'Ocorreu um erro ao criar o agendamento!',
      );
    }
  }, [navigate, selectedDate, selectedHour, selectedProvider]);

  return (
    <Container>
      <Header style={{ paddingTop: top + 24 }}>
        <BackButton onPress={() => goBack()}>
          <Icon name='chevron-left' size={24} color='#999591' />
        </BackButton>

        <HeaderTitle>Cabeleireiros</HeaderTitle>

        <UserAvatar source={{ uri: user.avatar_url }} />
      </Header>

      <Content>
        <ProviderPicker
          providers={providers}
          selectedProvider={selectedProvider}
          onSelectProvider={setSelectedProvider}
        />

        <DateField value={selectedDate} onChange={setSelectedDate} />

        <Schedule>
          <Title>Escolha o horário</Title>

          <HoursSection
            title='Manhã'
            hours={morning}
            selectedHour={selectedHour}
            onSelectHour={setSelectedHour}
          />
          <HoursSection
            title='Tarde'
            hours={afternoon}
            selectedHour={selectedHour}
            onSelectHour={setSelectedHour}
          />
        </Schedule>

        <CreateAppointmentButton onPress={handleCreateAppointment}>
          <CreateAppointmentButtonText>Agendar</CreateAppointmentButtonText>
        </CreateAppointmentButton>
      </Content>
    </Container>
  );
};

export default CreateAppointment;

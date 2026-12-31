import React from 'react';

import { Provider } from '../../hooks/providers';

import {
  ProviderAvatar,
  ProviderContainer,
  ProviderName,
  ProvidersList,
  ProvidersListContainer,
} from './styles';

interface ProviderPickerProps {
  providers: Provider[];
  selectedProvider: string;
  onSelectProvider(providerId: string): void;
}

const ProviderPicker: React.FC<ProviderPickerProps> = ({
  providers,
  selectedProvider,
  onSelectProvider,
}) => (
  <ProvidersListContainer>
    <ProvidersList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={providers}
      keyExtractor={provider => provider.id}
      renderItem={({ item: provider }) => (
        <ProviderContainer
          onPress={() => onSelectProvider(provider.id)}
          selected={selectedProvider === provider.id}
        >
          <ProviderAvatar source={{ uri: provider.avatar_url }} />
          <ProviderName selected={selectedProvider === provider.id}>
            {provider.name}
          </ProviderName>
        </ProviderContainer>
      )}
    />
  </ProvidersListContainer>
);

export default ProviderPicker;

import { useEffect, useState } from 'react';

import api from '../services/api';

export interface Provider {
  id: string;
  name: string;
  avatar_url: string;
}

/** Cabeleireiros cadastrados. A API já tira da lista quem está logado. */
export const useProviders = (): Provider[] => {
  const [providers, setProviders] = useState<Provider[]>([]);

  useEffect(() => {
    api.get('/providers').then(response => setProviders(response.data));
  }, []);

  return providers;
};

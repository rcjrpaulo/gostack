import { useEffect, useState } from 'react';

import api from '../services/api';

export interface Provider {
  id: string;
  name: string;
  avatar_url: string;
}

/** Registered hairdressers. The API already leaves out whoever is logged in. */
export const useProviders = (): Provider[] => {
  const [providers, setProviders] = useState<Provider[]>([]);

  useEffect(() => {
    api.get('/providers').then(response => setProviders(response.data));
  }, []);

  return providers;
};

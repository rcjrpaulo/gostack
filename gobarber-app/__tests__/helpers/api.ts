import { InternalAxiosRequestConfig } from 'axios';

import api from '../../src/services/api';

type Answer = unknown | ((config: InternalAxiosRequestConfig) => unknown);

interface Routes {
  [route: string]: Answer;
}

interface SentRequest {
  route: string;
  data?: unknown;
  params?: unknown;
  authorization?: unknown;
}

/**
 * Answers the requests made through `services/api` without a server.
 * `routes` maps "METHOD /path" to the response body, or to a function that returns it (or throws).
 * A route that is not listed fails, like a server that is down.
 */
export function mockApi(routes: Routes): { requests: SentRequest[] } {
  const requests: SentRequest[] = [];

  api.defaults.adapter = async config => {
    const route = `${config.method?.toUpperCase()} ${config.url}`;

    requests.push({
      route,
      data: config.data ? JSON.parse(config.data) : undefined,
      params: config.params,
      authorization: config.headers.get('authorization') || undefined,
    });

    if (!(route in routes)) {
      throw new Error(`Network Error: ${route}`);
    }

    const answer = routes[route];
    const data = typeof answer === 'function' ? await answer(config) : answer;

    return { data, status: 200, statusText: 'OK', headers: {}, config };
  };

  return { requests };
}

export function resetApi(): void {
  delete api.defaults.adapter;
  delete api.defaults.headers.authorization;
}

import { describe, expect, it } from 'vitest';

import api from './api';

describe('api', () => {
  it('talks to the local backend on port 3333', () => {
    expect(api.defaults.baseURL).toBe('http://localhost:3333');
    expect(api.getUri({ url: '/projects' })).toBe(
      'http://localhost:3333/projects',
    );
  });
});

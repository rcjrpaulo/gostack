import { describe, expect, it } from 'vitest';

import api from './api';

describe('api', () => {
  it('talks to the public GitHub API', () => {
    expect(api.defaults.baseURL).toBe('https://api.github.com');
    expect(api.getUri({ url: '/repos/facebook/react' })).toBe(
      'https://api.github.com/repos/facebook/react',
    );
  });
});

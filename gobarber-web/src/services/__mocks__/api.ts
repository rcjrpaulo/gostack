import { vi } from 'vitest';

// API mock used by the tests with vi.mock('.../services/api').
const api = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  defaults: { headers: {} as Record<string, string> },
};

export default api;

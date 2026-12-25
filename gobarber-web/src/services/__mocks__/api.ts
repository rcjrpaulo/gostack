import { vi } from 'vitest';

// Dublê da API usado pelos testes com vi.mock('.../services/api').
const api = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  defaults: { headers: {} as Record<string, string> },
};

export default api;

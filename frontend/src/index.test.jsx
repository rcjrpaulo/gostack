import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import api from './services/api';

vi.mock('./services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

describe('index', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('mounts the app inside the #app element', async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: [{ id: '1', title: 'Projeto montado' }],
    });
    document.body.innerHTML = '<div id="app"></div>';

    await import('./index');

    expect(await screen.findByText('Projeto montado')).toBeInTheDocument();
    expect(document.getElementById('app')).toContainElement(
      screen.getByRole('button', { name: 'Adicionar Projeto' }),
    );
  });
});

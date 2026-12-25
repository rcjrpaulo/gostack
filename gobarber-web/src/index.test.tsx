import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

describe('index', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('mounts the app inside the #root element', async () => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
    document.body.innerHTML = '<div id="root"></div>';

    await import('./index');

    expect(
      await screen.findByRole('heading', { name: 'Faça seu logon' }),
    ).toBeInTheDocument();
    expect(document.getElementById('root')).toContainElement(
      screen.getByRole('button', { name: 'Entrar' }),
    );
  });
});

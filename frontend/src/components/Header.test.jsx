import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Header from './Header';

describe('Header', () => {
  it('shows the title as a heading', () => {
    render(<Header title='Meu título' />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Meu título',
    );
  });

  it('shows what is passed inside it below the title', () => {
    render(
      <Header title='Com conteúdo'>
        <p>Conteúdo interno</p>
      </Header>,
    );

    const header = screen.getByRole('banner');

    expect(header).toContainElement(screen.getByText('Conteúdo interno'));
    expect(header.firstElementChild.tagName).toBe('H1');
  });
});

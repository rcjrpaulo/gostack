import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Tooltip from '.';

describe('Tooltip', () => {
  it('shows its content and keeps the message in a balloon next to it', () => {
    render(
      <Tooltip title='Campo obrigatório' className='extra'>
        <b>ícone</b>
      </Tooltip>,
    );

    const balloon = screen.getByText('Campo obrigatório');
    const container = balloon.parentElement as HTMLElement;

    expect(balloon.tagName).toBe('SPAN');
    expect(container).toContainElement(screen.getByText('ícone'));
    expect(container).toHaveClass('extra');
  });

  it('hides the balloon until the mouse is over it', () => {
    render(<Tooltip title='Mensagem'>conteúdo</Tooltip>);

    expect(screen.getByText('Mensagem')).toHaveStyle({
      opacity: '0',
      visibility: 'hidden',
    });
  });
});

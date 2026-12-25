import React from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';

import Button from '../../src/components/Button';

describe('components/Button', () => {
  it('shows its label and reacts to a press', async () => {
    const onPress = jest.fn();
    await render(<Button onPress={onPress}>Entrar</Button>);

    await userEvent.setup().press(screen.getByText('Entrar'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not react while disabled', async () => {
    const onPress = jest.fn();
    await render(
      <Button enabled={false} onPress={onPress}>
        Entrar
      </Button>,
    );

    await userEvent.setup().press(screen.getByText('Entrar'));

    expect(onPress).not.toHaveBeenCalled();
  });
});

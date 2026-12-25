import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialWindowMetrics } from 'react-native-safe-area-context';
import { render, screen } from '@testing-library/react-native';
import glyphs from '@react-native-vector-icons/feather/glyphmaps/Feather.json';
import { TestInstance } from 'test-renderer';

import App from '../../src/App';

export const user = {
  id: 'user-1',
  name: 'Paulo Cardoso',
  email: 'paulo@gobarber.com',
  avatar_url: 'http://192.168.100.94:3333/files/paulo.png',
};

export const providers = [
  {
    id: 'provider-1',
    name: 'Diego Fernandes',
    avatar_url: 'http://192.168.100.94:3333/files/diego.png',
  },
  {
    id: 'provider-2',
    name: 'Guilherme Peixoto',
    avatar_url: 'http://192.168.100.94:3333/files/guilherme.png',
  },
];

/** Leaves a session on the device, as a previous sign in would. */
export async function storeSession(): Promise<void> {
  await AsyncStorage.setMany({
    '@GoBarber:token': 'stored-token',
    '@GoBarber:user': JSON.stringify(user),
  });
}

/** Opens the whole app, with its real providers and navigation. */
export async function openApp(): Promise<void> {
  await render(<App />);
}

/** Every rendered native element of one type, such as `ActivityIndicator` or `Image`. */
export function elementsOfType(type: string): TestInstance[] {
  return screen.container.queryAll(element => element.type === type);
}

/** The rendered Feather icon with this name. Icons are hidden from screen readers. */
export function icon(name: keyof typeof glyphs): TestInstance {
  return screen.getByText(String.fromCodePoint(glyphs[name]), {
    includeHiddenElements: true,
  });
}

/** The box around a form field. Its border shows the focus and error states. */
export function fieldBox(placeholder: string): TestInstance {
  return screen.getByPlaceholderText(placeholder).parent!;
}

/** Space taken by the status bar (top) and the home indicator (bottom). Zero until a test changes it. */
export function setSafeArea(top: number, bottom: number): void {
  Object.assign(initialWindowMetrics!.insets, { top, bottom });
}

/** The rendered image that shows this address, such as an avatar. */
export function image(uri: string): TestInstance {
  const [found] = elementsOfType('Image').filter(
    element => element.props.source?.uri === uri,
  );

  return found;
}

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

// RectButton is drawn by native code. In tests it becomes a plain pressable so a press can be simulated.
jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { Pressable } = require('react-native');

  const RectButton = ({ enabled, ...rest }) =>
    React.createElement(Pressable, { disabled: enabled === false, ...rest });

  return new Proxy(jest.requireActual('react-native-gesture-handler'), {
    get: (actual, name) => (name === 'RectButton' ? RectButton : actual[name]),
  });
});

// The date picker is a native dialog. In tests it becomes a view that receives the same props.
jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');

  return props =>
    React.createElement(View, { testID: 'date-picker', ...props });
});

const reactNativeConfig = require('@react-native/eslint-config/flat');

module.exports = [
  {
    ignores: ['node_modules/', 'android/', 'ios/', 'coverage/', 'vendor/'],
  },
  ...reactNativeConfig,
  {
    files: ['jest.setup.js'],
    languageOptions: {
      globals: { jest: 'readonly' },
    },
  },
];

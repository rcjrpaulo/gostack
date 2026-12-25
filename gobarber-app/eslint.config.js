const reactNativeConfig = require('@react-native/eslint-config/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = [
  {
    ignores: ['node_modules/', 'android/', 'ios/', 'coverage/', 'vendor/'],
  },
  ...reactNativeConfig,
  prettierRecommended,
  {
    rules: {
      'react-native/no-inline-styles': 'off',
    },
  },
  {
    files: ['jest.setup.js'],
    languageOptions: {
      globals: { jest: 'readonly' },
    },
  },
];

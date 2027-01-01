const reactNativeConfig = require('@react-native/eslint-config/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');
const reactHooks = require('eslint-plugin-react-hooks');

const { commonRules, screenRules, testRules } = require('../eslint.rules.cjs');

module.exports = [
  {
    ignores: ['node_modules/', 'android/', 'ios/', 'coverage/', 'vendor/'],
  },
  ...reactNativeConfig,
  reactHooks.configs.flat.recommended,
  prettierRecommended,
  {
    rules: {
      ...commonRules,
      ...screenRules,
      'react-native/no-inline-styles': 'off',
    },
  },
  { files: ['__tests__/**'], rules: testRules },
  {
    files: ['jest.setup.js'],
    languageOptions: {
      globals: { jest: 'readonly' },
    },
  },
];

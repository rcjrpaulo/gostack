const reactNativeConfig = require('@react-native/eslint-config/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

const {
  regrasComuns,
  regrasDeTela,
  regrasDeTeste,
} = require('../eslint.regras.cjs');

module.exports = [
  {
    ignores: ['node_modules/', 'android/', 'ios/', 'coverage/', 'vendor/'],
  },
  ...reactNativeConfig,
  prettierRecommended,
  { rules: { ...regrasComuns, ...regrasDeTela } },
  { files: ['__tests__/**'], rules: regrasDeTeste },
  {
    files: ['jest.setup.js'],
    languageOptions: {
      globals: { jest: 'readonly' },
    },
  },
];

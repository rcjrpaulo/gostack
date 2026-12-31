const js = require('@eslint/js');
const prettierRecommended = require('eslint-plugin-prettier/recommended');
const globals = require('globals');

const { regrasComuns, regrasDeTeste } = require('../eslint.regras.cjs');

module.exports = [
  { ignores: ['coverage'] },
  js.configs.recommended,
  {
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: regrasComuns,
  },
  { files: ['**/*.test.js'], rules: regrasDeTeste },
  prettierRecommended,
];

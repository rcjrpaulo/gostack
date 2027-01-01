const js = require('@eslint/js');
const prettierRecommended = require('eslint-plugin-prettier/recommended');
const globals = require('globals');

const { commonRules, testRules } = require('../eslint.rules.cjs');

module.exports = [
  { ignores: ['coverage'] },
  js.configs.recommended,
  {
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: commonRules,
  },
  { files: ['**/*.test.js'], rules: testRules },
  prettierRecommended,
];

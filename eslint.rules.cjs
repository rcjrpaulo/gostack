// Rules shared by the eight projects. This file imports nothing on purpose:
// each project has its own dependencies (and its own ESLint version), so only
// ESLint core rules live here. Plugins live in the config of each project.
const limits = {
  complexity: ['error', 15],
  'max-depth': ['error', 4],
  'max-lines': [
    'error',
    { max: 400, skipBlankLines: true, skipComments: true },
  ],
  'max-lines-per-function': [
    'error',
    { max: 80, skipBlankLines: true, skipComments: true },
  ],
};

module.exports = {
  // They come after the recommended configs and before Prettier.
  commonRules: {
    'no-var': 'error',
    'prefer-const': 'error',
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    ...limits,
  },
  // Only for code that runs in the browser or on the device. In the APIs the console is the log.
  screenRules: { 'no-console': 'error' },
  // Tests describe many cases in a row: size limits do not apply to them.
  testRules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  // Projects with typescript-eslint: mocks and response bodies have no exact type in the tests.
  typedTestRules: {
    'max-lines': 'off',
    'max-lines-per-function': 'off',
    '@typescript-eslint/no-unsafe-argument': 'off',
    '@typescript-eslint/no-unsafe-assignment': 'off',
    '@typescript-eslint/no-unsafe-call': 'off',
    '@typescript-eslint/no-unsafe-member-access': 'off',
    '@typescript-eslint/no-unsafe-return': 'off',
    '@typescript-eslint/require-await': 'off',
    '@typescript-eslint/unbound-method': 'off',
  },
};

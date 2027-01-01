import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

import shared from '../eslint.rules.cjs';

export default tseslint.config(
  { ignores: ['node_modules', 'dist', 'coverage', 'tmp', '*.js', '*.mjs'] },
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
  prettierRecommended,
  {
    rules: {
      ...shared.commonRules,
      'prettier/prettier': 'error',
      'no-useless-constructor': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '_',
        },
      ],
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: { regex: '^I[A-Z]', match: true },
        },
      ],
    },
  },
  {
    files: ['**/*.d.ts'],
    rules: { '@typescript-eslint/naming-convention': 'off' },
  },
  {
    // The request body is not validated yet (see README, "General"): it arrives as any.
    files: ['**/http/controllers/**'],
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
    },
  },
  {
    // The controller methods do not use `this`: they can be passed to Express on their own.
    files: ['**/http/routes/**'],
    rules: { '@typescript-eslint/unbound-method': 'off' },
  },
  {
    // In-memory fakes follow the asynchronous interface without having to await anything.
    files: ['**/fakes/**'],
    rules: { '@typescript-eslint/require-await': 'off' },
  },
  {
    files: ['**/*.spec.ts', '**/*.integration.ts'],
    rules: shared.typedTestRules,
  },
);

import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

import comuns from '../eslint.regras.cjs';

export default tseslint.config(
  { ignores: ['node_modules', 'dist', 'coverage', 'tmp', '*.js', '*.mjs'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  prettierRecommended,
  {
    rules: {
      ...comuns.regrasComuns,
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
    files: ['**/*.spec.ts', '**/*.integration.ts'],
    rules: comuns.regrasDeTeste,
  },
);

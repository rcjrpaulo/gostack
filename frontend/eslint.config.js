import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

import comuns from '../eslint.regras.cjs';

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      prettierRecommended,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      ...comuns.regrasComuns,
      ...comuns.regrasDeTela,
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  { files: ['**/*.test.{js,jsx}'], rules: comuns.regrasDeTeste },
]);

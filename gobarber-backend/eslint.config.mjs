import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

import comuns from '../eslint.regras.cjs';

export default tseslint.config(
  { ignores: ['node_modules', 'dist', 'coverage', 'tmp', '*.js', '*.mjs'] },
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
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
    // O corpo da requisição ainda não é validado (ver README, "Geral"): chega como any.
    files: ['**/http/controllers/**'],
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
    },
  },
  {
    // Os métodos dos controllers não usam `this`: podem ser passados soltos ao Express.
    files: ['**/http/routes/**'],
    rules: { '@typescript-eslint/unbound-method': 'off' },
  },
  {
    // Dublês em memória seguem a interface assíncrona sem precisar esperar nada.
    files: ['**/fakes/**'],
    rules: { '@typescript-eslint/require-await': 'off' },
  },
  {
    files: ['**/*.spec.ts', '**/*.integration.ts'],
    rules: comuns.regrasDeTesteTipado,
  },
);

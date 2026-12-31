import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import tseslint from 'typescript-eslint';

import comuns from '../eslint.regras.cjs';

export default defineConfig([
  globalIgnores(['dist', 'coverage', '*.js', '*.mjs']),
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
  { rules: comuns.regrasComuns },
  { files: ['**/*.spec.ts'], rules: comuns.regrasDeTesteTipado },
  prettierRecommended,
]);

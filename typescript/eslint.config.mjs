import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import tseslint from 'typescript-eslint';

import shared from '../eslint.rules.cjs';

export default defineConfig([
  globalIgnores(['dist', 'coverage', '*.js', '*.mjs']),
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
  { rules: shared.commonRules },
  { files: ['**/*.spec.ts'], rules: shared.typedTestRules },
  prettierRecommended,
]);

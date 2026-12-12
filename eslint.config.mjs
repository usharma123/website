import { fixupConfigRules } from '@eslint/compat'
import { defineConfig } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import prettier from 'eslint-config-prettier/flat'
import * as espree from 'espree'

export default defineConfig([
  ...fixupConfigRules(nextVitals),
  // Next's bundled Babel parser relies on the ESLint 9 scope manager.
  { files: ['**/*.mjs'], languageOptions: { parser: espree } },
  prettier,
])

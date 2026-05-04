import type js from '@eslint/js'
import type globals from 'globals'
import type reactHooks from 'eslint-plugin-react-hooks'
import type reactRefresh from 'eslint-plugin-react-refresh'
import type tseslint from 'typescript-eslint'
import type { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
])

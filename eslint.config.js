// Minimal flat config per AUDIT.md P2: correctness rules only
// (react-hooks + typescript), no stylistic/formatting rules.
// Run: npm run lint
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'dev-dist', 'scripts'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    languageOptions: { globals: globals.browser },
    rules: {
      // AUDIT scope: dep-array bugs + hook rules only. The plugin's v6
      // compiler rules (refs/immutability/purity/set-state-in-effect) flag
      // established idioms in this codebase (ref-mirror saves, effect
      // resets) — deliberately left off.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
)

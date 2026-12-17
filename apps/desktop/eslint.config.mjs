import { defineConfig } from 'eslint/config'
import tseslint from '@electron-toolkit/eslint-config-ts'
import eslintConfigPrettier from '@electron-toolkit/eslint-config-prettier'
import eslintPluginReact from 'eslint-plugin-react'
import eslintPluginReactHooks from 'eslint-plugin-react-hooks'
import eslintPluginReactRefresh from 'eslint-plugin-react-refresh'

export default defineConfig(
  {
    ignores: [
      '**/node_modules',
      '**/dist',
      '**/out',
      'prototype/**',
      '.claude/**',
      'test-results/**',
      'scripts/**',
      'templates/**',
      'resources/motion-editor/**',
      'resources/expo-plugin/**'
    ]
  },
  tseslint.configs.recommended,
  eslintPluginReact.configs.flat.recommended,
  eslintPluginReact.configs.flat['jsx-runtime'],
  {
    settings: {
      react: {
        version: 'detect'
      }
    }
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': eslintPluginReactHooks,
      'react-refresh': eslintPluginReactRefresh
    },
    rules: {
      ...eslintPluginReactHooks.configs.recommended.rules,
      ...eslintPluginReactRefresh.configs.vite.rules
    }
  },
  {
    // shadcn/ui source, copied as is (pnpm ui:add) so it can be updated from upstream.
    files: ['src/renderer/src/components/ui/[a-z]*.tsx', 'src/renderer/src/hooks/use-mobile.ts'],
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off',
      'react-refresh/only-export-components': 'off'
    }
  },
  {
    // The harness standard: code around the AIs reads each harness's meta, can and hooks,
    // never an AI's id. Only an AI's own harness folder (services/agents/<id>/) and its
    // helpers may name it.
    files: [
      'src/renderer/**/*.{ts,tsx}',
      'src/main/ipc/**/*.ts',
      'src/main/services/agents/{runner,registry,commands,harnesses,models}.ts',
      'src/main/services/system/toolchain.ts',
      'src/main/services/usage/*.ts'
    ],
    ignores: ['**/*.test.{ts,tsx}', 'src/renderer/src/features/tour/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "BinaryExpression[operator=/^[!=]==?$/] > Literal[value=/^(claude|codex|deepseek|antigravity)$/]",
          message:
            'Don’t branch on an AI’s id: give its harness a capability, hook or meta field (packages/harness).'
        }
      ]
    }
  },
  eslintConfigPrettier
)

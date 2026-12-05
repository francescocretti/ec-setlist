import { defineConfig } from 'eslint/config'

import {
  createJavaScriptConfig,
  foundationIgnores,
} from './.config/eslint/base.mjs'
import { createNodeConfig } from './.config/eslint/node.mjs'
import { createReactConfig } from './.config/eslint/react.mjs'
import { createStylisticConfig } from './.config/eslint/stylistic.mjs'
import { createTypeScriptConfig } from './.config/eslint/typescript.mjs'

export default defineConfig(
  foundationIgnores,
  {
    name: 'project/ignores',
    ignores: ['android/**', '.expo/**', 'build/**', 'modules/*/android/**', 'docs/mockup/**'],
  },
  createJavaScriptConfig(),
  createTypeScriptConfig({ tsconfigRootDir: import.meta.dirname }),
  createNodeConfig({
    files: ['*.config.{js,mjs,ts}', '.config/**/*.mjs', 'scripts/**/*.mjs'],
  }),
  // Expo profile: React Native components, no Vite refresh rules. jsx-a11y
  // knows only DOM elements; accessibility props are checked in tests.
  createReactConfig({ attributes: {}, components: {} }),
  createStylisticConfig(),
  {
    // react-native ships Flow sources that the import plugin cannot parse;
    // TypeScript already checks every import from it.
    name: 'project/react-native-imports',
    settings: { 'import/ignore': [String.raw`node_modules/react-native/`] },
  },
)

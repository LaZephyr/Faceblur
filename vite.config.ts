import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import electron from 'vite-plugin-electron/simple'

const projectRoot = dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    electron({
      main: {
        entry: resolve(projectRoot, 'electron/main.ts'),
      },
      preload: {
        input: resolve(projectRoot, 'electron/preload.ts'),
      },
    }),
  ],
})

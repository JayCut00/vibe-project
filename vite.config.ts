import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    // The welcome view references public /Logo.png in its template. Vite turns that into a module
    // whose id is "/Logo.png"; Vitest's default CommonJS-global injection then calls createRequire
    // with an invalid file URL. The app is ESM-only, so the injection can stay off in tests.
    injectCjsGlobals: false,
  },
})

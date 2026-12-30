import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
    // SlyRun's own task worktrees under .slyrun/ carry their own checkout
    // (and their own node_modules/react) — without this exclude, `vitest`
    // collects their test files too and crashes on a duplicate React copy.
    exclude: [...configDefaults.exclude, '.slyrun/**'],
  },
})

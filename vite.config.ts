import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // One entry that mirrors tsconfig's `"@/*": ["./src/*"]`.
      // Previously every folder was listed by hand, so importing from a new
      // directory (e.g. `@/hooks`) type-checked but failed to resolve at
      // runtime until someone remembered to add it here.
      '@': path.resolve(__dirname, './src'),
    },
  },
})

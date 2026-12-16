import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The live site is served from https://<user>.github.io/giggle/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/giggle/' : '/',
}))

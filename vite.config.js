import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Frontend-only build: there is no backend to proxy. The catalogue, accounts,
// cart and orders all live in the browser (see src/api/localStore.js).
export default defineConfig({
  plugins: [react()],
})

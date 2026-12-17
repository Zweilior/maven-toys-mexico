import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Nama repositori GitHub; wajib agar aset dan data termuat di GitHub Pages
  base: '/maven-toys-mexico/',
})
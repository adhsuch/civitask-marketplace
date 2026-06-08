import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Izinkan akses lewat domain Cloudflare Tunnel (default Vite memblokir host asing).
    // Awalan titik = cocok untuk semua subdomain stei.my.id.
    allowedHosts: [".stei.my.id"],
  },
})

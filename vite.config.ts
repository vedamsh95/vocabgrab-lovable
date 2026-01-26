import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(self), geolocation=()',
      'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://images.unsplash.com https://grainy-gradients.vercel.app blob:; media-src 'self' data: blob:; connect-src 'self' ws: wss: https://generativelanguage.googleapis.com https://api.groq.com https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.supabase.co wss://*.supabase.co http://127.0.0.1:* http://localhost:* ws://localhost:*; worker-src 'self' blob: https://cdn.jsdelivr.net; child-src 'self' blob:;",
    },
  },
  optimizeDeps: {
    exclude: ['@xenova/transformers'],
  },
})

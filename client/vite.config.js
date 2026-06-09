import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Vite config. The dev server proxies /api to the backend so the frontend
// can call relative URLs in development without CORS friction.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Use our hand-written service worker (src/sw.js) for full control over
      // the offline fallback + API caching, while the plugin injects the
      // precache manifest and registration glue.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      // Extra files (beyond the build output) to precache.
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'offline.html'],
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}'],
      },
      manifest: {
        name: 'ShiftTracker',
        short_name: 'ShiftTracker',
        description: 'Track employee shifts and revenue with a live shift timer.',
        theme_color: '#1a1a1a',
        background_color: '#f5f0e8',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      devOptions: {
        // Enable the SW in `vite dev` so you can test installs locally.
        enabled: false,
        type: 'module',
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});

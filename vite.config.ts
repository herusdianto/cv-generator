import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative asset paths so the build works on any static host or sub-path (e.g. GitHub Pages).
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Ask before switching to a new version, so an update never reloads the page mid-edit.
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'CV Generator',
        short_name: 'CV Generator',
        description: 'Build a CV in your browser and export it to PDF. Works offline.',
        theme_color: '#4f46e5',
        background_color: '#f5f5f5',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the app, the PDF engine, and the Latin fonts so everything works offline.
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'],
        // Non-Latin subsets of the screen fonts are only cached once a CV actually uses them.
        globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese}-*'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: { cacheName: 'fonts', expiration: { maxEntries: 60 } },
          },
        ],
        // The react-pdf chunk is larger than Workbox's 2 MB default.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  build: {
    // The react-pdf chunk (~1.3 MB) is intentionally large; it is lazy-loaded on first PDF download.
    chunkSizeWarningLimit: 1400,
  },
  test: { environment: 'node' },
});

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative asset paths so the build works on any static host or sub-path (e.g. GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
  test: { environment: 'node' },
});

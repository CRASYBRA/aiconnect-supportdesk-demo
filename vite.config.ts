/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { SECURITY_HEADERS } from './security-headers.ts';

export default defineConfig({
  plugins: [react()],
  // The preview server sends the same headers as production, so the tests run under the real policy.
  preview: { port: 4173, strictPort: true, headers: SECURITY_HEADERS },
  // Second entry: the return page of the web account sign ins (React quickstart of AI Connect).
  build: {
    // No file is inlined as a data: URL: the policy allows fonts from the site itself only.
    assetsInlineLimit: 0,
    // The one chunk above 500 kB is the SDK's PDF worker (about 1.2 MB). It is loaded only to read a PDF
    // attachment, which this page does not offer.
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      input: { main: 'index.html', callback: 'callback.html' },
      output: {
        // React in its own file, so a change to the site does not make visitors download it again. The SDK is
        // left to the bundler: grouping it pulled its on-demand parts (the MCP client) into the first load.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    // Same for these: a key or a number in .env.local must not change what is being tested.
    env: { VITE_TENSORPASS_SITE_KEY: '', VITE_SUPPORT_WHATSAPP: '' },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
});

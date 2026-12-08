import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Chemin de publication GitHub Pages : https://<utilisateur>.github.io/mon-petit-explorateur/
const BASE = process.env.VITE_BASE ?? '/mon-petit-explorateur/';

export default defineConfig({
  base: BASE,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    preact(),
    VitePWA({
      // "prompt" : la mise à jour n'est jamais appliquée pendant un exercice.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        id: BASE,
        name: 'Mon Petit Explorateur',
        short_name: 'Explorateur',
        description: "Chaque jour, une nouvelle découverte ! Compagnon d'apprentissage CE1.",
        lang: 'fr',
        start_url: BASE + '#/',
        scope: BASE,
        display: 'standalone',
        orientation: 'any',
        background_color: '#F8F9FD',
        theme_color: '#6759D1',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        navigateFallback: BASE + 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    target: 'es2020',
    sourcemap: false,
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.js'],
  },
});

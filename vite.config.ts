import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  const isHmrDisabled = process.env.DISABLE_HMR === 'true';

  const pwaManifest = {
    id: '/',
    name: 'Kidventure',
    short_name: 'Kidventure',
    description:
      'Play, Learn, Create & Explore — Interactive 365-day children\'s educational app for ages 3–12.',
    lang: 'en',
    dir: 'ltr' as const,
    theme_color: '#2563EB',
    background_color: '#F7FAFF',
    display: 'standalone' as const,
    display_override: ['standalone', 'minimal-ui'] as ('standalone' | 'minimal-ui')[],
    start_url: '/',
    scope: '/',
    orientation: 'any' as const,
    prefer_related_applications: false,
    categories: ['education', 'kids', 'books'],
    shortcuts: [
      {
        name: '365 Days Journey',
        short_name: 'Journey',
        description: 'Browse all 12 monthly activity chapters',
        url: '/?shortcut=monthly',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Explore Activities',
        short_name: 'Explore',
        description: 'Search and filter all 365 daily activities',
        url: '/?shortcut=explore',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'My Achievements',
        short_name: 'Rewards',
        description: 'View Explorer Rank, Sticker Book & Certificates',
        url: '/?shortcut=achievements',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    screenshots: [
      {
        src: '/screenshot-wide.jpg',
        sizes: '1280x720',
        type: 'image/jpeg',
        form_factor: 'wide' as const,
        label: 'Kidventure 365 Days Interactive Learning Adventure',
      },
      {
        src: '/screenshot-mobile.jpg',
        sizes: '720x1280',
        type: 'image/jpeg',
        form_factor: 'narrow' as const,
        label: 'Kidventure Mobile Learning Experience with Tigo',
      },
    ],
  };

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifestFilename: 'manifest.json',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-192x192.png',
          'pwa-maskable-512x512.png',
          'screenshot-wide.jpg',
          'screenshot-mobile.jpg',
        ],
        manifest: pwaManifest,
        workbox: {
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,webp,svg,woff,woff2}'],
          navigateFallback: '/index.html',
          runtimeCaching: [
            {
              urlPattern: /\/src\/assets\/images\/.*\.(?:png|jpg|jpeg|webp|svg)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'kids-adventure-illustrations',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        // vite-plugin-pwa's dev SW registration calls import.meta.hot.send(), which
        // throws when HMR is disabled (DISABLE_HMR=true). Production builds always
        // generate the full manifest.json and Workbox sw.js regardless of devOptions.
        devOptions: {
          enabled: !isHmrDisabled,
          type: 'module',
        },
      }),
      // When HMR is disabled in dev preview, still serve /manifest.json and inject
      // the manifest link without registering the HMR-dependent dev service worker.
      ...(isHmrDisabled
        ? [
            {
              name: 'dev-manifest-no-hmr',
              apply: 'serve' as const,
              configureServer(server: {
                middlewares: {
                  use: (
                    route: string,
                    handler: (
                      req: unknown,
                      res: {
                        setHeader: (name: string, value: string) => void;
                        end: (body: string) => void;
                      }
                    ) => void
                  ) => void;
                };
              }) {
                server.middlewares.use('/manifest.json', (_req, res) => {
                  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
                  res.end(JSON.stringify(pwaManifest, null, 2));
                });
              },
              transformIndexHtml() {
                return [
                  {
                    tag: 'link',
                    attrs: { rel: 'manifest', href: '/manifest.json' },
                    injectTo: 'head' as const,
                  },
                ];
              },
            },
          ]
        : []),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'motion/react',
        'pdfjs-dist',
      ],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/pdfjs-dist')) return 'pdf-vendor';
            if (id.includes('node_modules/lucide-react') || id.includes('node_modules/motion')) {
              return 'ui-vendor';
            }
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'react-vendor';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: !isHmrDisabled,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: isHmrDisabled ? null : {},
    },
  };
});

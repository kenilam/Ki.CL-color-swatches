import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
import { compression } from 'vite-plugin-compression2';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    // Relative, so the remote works wherever the host places it.
    base: './',
    css: {
      preprocessorOptions: {
        scss: {
          // The experiment's styles are a view, in the same cascade layers as the host's. The order
          // is repeated at the top of each file, as Ki.CL and the design system do, so it holds
          // whichever stylesheet loads first. Keep it the same as `LAYERS` in Ki.CL's
          // `App/.client/helper/get-style-layer.ts`.
          additionalData: (source: string) => {
            return `@layer reset, base, layout, components, wrappers, views, utilities;@layer views {${source}}`;
          },
        },
      },
    },
    plugins: [
      // A .gz and a .br beside each built file, which the server sends as they are.
      compression({ algorithms: ['gzip', 'brotliCompress'] }),
      react(),
      federation({
        name: 'color-swatches',
        moduleParseIdleTimeout: 60,
        filename: 'remoteEntry.js',
        // The views' CSS ships with the remote, so Ki.CL gets it too.
        bundleAllCSS: true,
        // The page, with routes relative to wherever the host places it, and the preview the host shows elsewhere.
        exposes: {
          './client': './src/client/index.tsx',
          './preview': './src/preview/index.tsx',
        },
        // Where a consumer places them; Ki.CL and the standalone page point them at their own addresses.
        remotes: {
          design: {
            type: 'module',
            name: 'design',
            entry: '/design/client/remoteEntry.js',
          },
          i18n: {
            type: 'module',
            name: 'i18n',
            entry: '/i18n/client/remoteEntry.js',
          },
        },
        // The singletons Ki.CL shares that this module uses, at Ki.CL's versions.
        shared: {
          react: { singleton: true, requiredVersion: '^19.0.0' },
          'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
          'react-router-dom': { singleton: true, requiredVersion: '^7.0.0' },
          // The experiment runs its queries through the consumer's client.
          '@apollo/client': { singleton: true, requiredVersion: '^4.0.0' },
          // Ki.CL's instance holds the translations, read from the database.
          i18next: { singleton: true, requiredVersion: '^26.0.0' },
          'react-i18next': { singleton: true, requiredVersion: '^17.0.0' },
        },
        dts: {
          // `scripts/types.ts` downloads them.
          consumeTypes: false,
          generateTypes: { compileInChildProcess: true },
        },
        dev: {
          disableDynamicRemoteTypeHints: true,
        },
      }),
    ],
    resolve: {
      // The remote's own name, so the types Ki.CL downloads keep paths it can resolve.
      alias: [
        {
          find: /^color-swatches\//,
          replacement: `${path.resolve(root, 'src')}/`,
        },
      ],
    },
    build: {
      modulePreload: false,
      outDir: 'dist',
      target: 'esnext',
    },
  };
});

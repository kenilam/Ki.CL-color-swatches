import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, loadEnv, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

import { gateway } from './gateway';
import { UNITS } from './units';

const root = path.dirname(fileURLToPath(import.meta.url));
const envDir = path.resolve(root, '..');
const DEV_URL = 'https://dev.ki-cl.com';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, '');

  const route = (
    address: string,
    target: string,
    to = ''
  ): Record<string, ProxyOptions> => {
    return {
      [address]: {
        changeOrigin: true,
        target,
        ws: true,
        rewrite: (requested) => {
          return `${to}${requested.slice(address.length)}`;
        },
      },
    };
  };

  const files = env.KICL_FILES_URL ? new URL(env.KICL_FILES_URL) : null;

  return {
    envDir,
    plugins: [
      gateway(),
      react(),
      federation({
        name: 'color-swatches-standalone',
        target: 'web',
        moduleParseIdleTimeout: 60,
        runtimePlugins: [path.resolve(root, 'remotes.ts')],
        remotes: Object.fromEntries(
          Object.entries(UNITS).map(([name, { address }]) => {
            return [
              name,
              {
                type: 'module',
                name,
                entry: `${address}/client/remoteEntry.js`,
              },
            ];
          })
        ),
        shared: {
          react: { singleton: true, eager: true, requiredVersion: '^19.0.0' },
          'react-dom': {
            singleton: true,
            eager: true,
            requiredVersion: '^19.0.0',
          },
          '@apollo/client': {
            singleton: true,
            eager: true,
            requiredVersion: '^4.0.0',
          },
          'react-router-dom': {
            singleton: true,
            eager: true,
            requiredVersion: '^7.0.0',
          },
          'react-hook-form': { singleton: true, requiredVersion: '^7.0.0' },
          i18next: { singleton: true, eager: true, requiredVersion: '^26.0.0' },
          'react-i18next': {
            singleton: true,
            eager: true,
            requiredVersion: '^17.0.0',
          },
        },
        dts: false,
      }),
    ],
    server: {
      port: Number(env.PORT) || 3600,
      strictPort: true,
      proxy: {
        ...route(
          '/api/client',
          env[UNITS.api.env] || UNITS.api.local,
          '/client'
        ),
        ...(files
          ? route('/color-swatches/files', files.origin, files.pathname)
          : {}),
        ...route(
          UNITS['color-swatches'].address,
          env[UNITS['color-swatches'].env] ||
            `http://localhost:${env.COLOR_SWATCHES_SERVER_PORT || 3601}`
        ),
        ...route(
          UNITS.design.address,
          env[UNITS.design.env] || UNITS.design.local
        ),
        ...route(UNITS.i18n.address, env[UNITS.i18n.env] || UNITS.i18n.local),
        ...route('/assets', DEV_URL, '/assets'),
      },
    },
  };
});

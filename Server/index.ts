import './environment.js';

import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { expressMiddleware } from '@as-integrations/express5';
import express from 'express';

import * as accounts from './accounts.js';
import { runColorSwatchTask } from './color-swatch/task.js';
import * as database from './database.js';
import * as language from './language.js';
import { precompressed } from './precompressed.js';
import { schema, type Context } from './schema.js';
import * as sockets from './sockets.js';
import * as storage from './storage/index.js';
import * as tasks from './tasks/index.js';
import { ownerOf } from './visitor.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PORT =
  Number(process.env.COLOR_SWATCHES_SERVER_PORT || process.env.PORT) || 3601;
const DIST = path.join(root, 'Client/dist');

const app = express();
const httpServer = createServer(app);
const cleanup = sockets.listen(httpServer);

const server = new ApolloServer<Context>({
  schema,
  introspection: process.env.GRAPHQL_INTROSPECTION === 'true',
  plugins: [
    ApolloServerPluginDrainHttpServer({ httpServer }),
    {
      serverWillStart: async () => {
        return {
          drainServer: async () => {
            await cleanup.dispose();
          },
        };
      },
    },
  ],
});

async function start() {
  await database.connect();
  await server.start();

  app.use(
    '/api',
    express.json({ limit: '12mb' }),
    // After the body parser, which calls next() from a stream callback outside this context.
    async (request, _response, next) => {
      language.within(
        await language.accepted(request.headers['accept-language']),
        next
      );
    },
    expressMiddleware(server, {
      context: async ({ req }): Promise<Context> => {
        return {
          owner: ownerOf(req.headers.cookie),
        };
      },
    })
  );

  app.use(
    '/internal/runs',
    tasks.route({ 'color-swatch': runColorSwatchTask })
  );

  app.post('/internal/accounts/deleted', express.json(), accounts.deleted);

  app.get('/files/:name', storage.serve);
  app.head('/files/:name', storage.serve);

  app.use(
    '/client',
    precompressed(DIST),
    express.static(DIST, {
      setHeaders(response, file) {
        response.setHeader(
          'Cache-Control',
          file.includes('/assets/')
            ? 'public, max-age=31536000, immutable'
            : 'no-cache'
        );
      },
    })
  );

  httpServer.listen(PORT, () => {
    console.log(`Color swatches on ${PORT}`);
  });
}

void start();

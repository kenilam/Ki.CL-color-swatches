import './environment.js';

import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { expressMiddleware } from '@as-integrations/express5';
import express from 'express';
import { execute, subscribe } from 'graphql';
import { useServer } from 'graphql-ws/use/ws';
import { WebSocketServer } from 'ws';

import { runColorSwatchTask } from './color-swatch/task.js';
import { connect } from './database.js';
import { languagesFor, withAcceptLanguages } from './language.js';
import { precompressed } from './precompressed.js';
import { schema, type Context } from './schema.js';
import { FILES_PATH, serveFile } from './storage.js';
import { runsRoute } from './tasks/index.js';
import { ownerOf } from './visitor.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PORT = Number(process.env.COLOR_SWATCHES_SERVER_PORT || process.env.PORT) || 3601;
const DIST = path.join(root, 'Client/dist');
const MOUNT = '/experiments/color-swatches';

const app = express();
const httpServer = createServer(app);
const sockets = new WebSocketServer({ server: httpServer, path: '/api' });

// A socket's operations run in the languages its opening request asked for, so names come back in them.
const cleanup = useServer<Record<string, unknown>, { acceptLanguages: string[] }>(
  {
    schema,
    context: async ({ connectionParams, extra }): Promise<Context & { acceptLanguages: string[] }> => ({
      owner: ownerOf(extra.request.headers.cookie ?? (typeof connectionParams?.cookie === 'string' ? connectionParams.cookie : undefined)),
      acceptLanguages: await languagesFor(extra.request.headers['accept-language']),
    }),
    execute: (args) => withAcceptLanguages((args.contextValue as { acceptLanguages: string[] }).acceptLanguages, () => execute(args)),
    subscribe: (args) => withAcceptLanguages((args.contextValue as { acceptLanguages: string[] }).acceptLanguages, () => subscribe(args)),
  },
  sockets,
);

const server = new ApolloServer<Context>({
  schema,
  introspection: process.env.GRAPHQL_INTROSPECTION === 'true',
  plugins: [
    ApolloServerPluginDrainHttpServer({ httpServer }),
    { serverWillStart: async () => ({ drainServer: async () => { await cleanup.dispose(); } }) },
  ],
});

async function start() {
  await connect();
  await server.start();

  app.use(
    '/api',
    express.json({ limit: '12mb' }),
    // After the body parser, which calls next() from a stream callback outside this context.
    async (request, _response, next) => {
      withAcceptLanguages(await languagesFor(request.headers['accept-language']), next);
    },
    expressMiddleware(server, {
      context: async ({ req }): Promise<Context> => ({ owner: ownerOf(req.headers.cookie) }),
    }),
  );

  app.use('/internal/runs', runsRoute({ 'color-swatch': runColorSwatchTask }));

  app.get(`${FILES_PATH}:name`, serveFile);
  app.head(`${FILES_PATH}:name`, serveFile);

  app.use(
    `${MOUNT}/client`,
    precompressed(DIST),
    express.static(DIST, {
      setHeaders(response, file) {
        response.setHeader('Cache-Control', file.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache');
      },
    }),
  );

  httpServer.listen(PORT, () => {
    console.log(`Color swatches on ${PORT}`);
  });
}

void start();

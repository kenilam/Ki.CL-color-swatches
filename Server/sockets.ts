import type { Server } from 'node:http';

import { execute, subscribe } from 'graphql';
import { useServer } from 'graphql-ws/use/ws';
import { WebSocketServer, type VerifyClientCallbackSync } from 'ws';

import * as clientKey from './client-key.js';
import * as language from './language.js';
import { schema, type Context } from './schema.js';
import { ownerOf } from './visitor.js';

type Languages = { acceptLanguages: string[] };

// A socket's operations run in the languages its opening request asked for, so names come back in them.
export function listen(httpServer: Server) {
  const sockets = new WebSocketServer({
    server: httpServer,
    path: '/api',
    verifyClient: ({ req }: Parameters<VerifyClientCallbackSync>[0]) => {
      return clientKey.matches(req);
    },
  });

  return useServer<Record<string, unknown>, Languages>(
    {
      schema,
      context: async ({
        connectionParams,
        extra,
      }): Promise<Context & Languages> => {
        return {
          owner: ownerOf(
            extra.request.headers.cookie ??
              (typeof connectionParams?.cookie === 'string'
                ? connectionParams.cookie
                : undefined)
          ),
          acceptLanguages: await language.accepted(
            extra.request.headers['accept-language']
          ),
        };
      },
      execute: (args) => {
        return language.within(
          (args.contextValue as Languages).acceptLanguages,
          () => {
            return execute(args);
          }
        );
      },
      subscribe: (args) => {
        return language.within(
          (args.contextValue as Languages).acceptLanguages,
          () => {
            return subscribe(args);
          }
        );
      },
    },
    sockets
  );
}

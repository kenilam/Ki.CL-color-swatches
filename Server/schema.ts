import { readFileSync } from 'node:fs';

import { makeExecutableSchema } from '@graphql-tools/schema';
import { DateTimeResolver } from 'graphql-scalars';

import { resolvers } from './color-swatch/resolver.js';
import * as federation from './federation.js';

export interface Context {
  /** The visitor, from the access token the gateway already checked. */
  owner: string | null;
}

export const typeDefs = readFileSync(
  new URL('./color-swatch/schema.graphql', import.meta.url),
  'utf8'
);

const subgraph = federation.subgraph(typeDefs);

export const schema = makeExecutableSchema({
  typeDefs: [typeDefs, subgraph.typeDefs],
  resolvers: [{ DateTime: DateTimeResolver }, resolvers, subgraph.resolvers],
});

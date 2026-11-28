import { readFileSync } from 'node:fs';

import { makeExecutableSchema } from '@graphql-tools/schema';
import { DateTimeResolver } from 'graphql-scalars';

import { resolvers } from './color-swatch/resolver.js';

export interface Context {
  /** The visitor, from the access token the gateway already checked. */
  owner: string | null;
}

export const typeDefs = readFileSync(
  new URL('./color-swatch/schema.graphql', import.meta.url),
  'utf8'
);

export const schema = makeExecutableSchema({
  typeDefs,
  resolvers: [{ DateTime: DateTimeResolver }, resolvers],
});

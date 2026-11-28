import type { CodegenConfig } from '@graphql-codegen/cli';

// The documents come from this service's own schema, so a change here never needs a Ki.CL-api release.
const config: CodegenConfig = {
  schema: '../Server/color-swatch/schema.graphql',
  generates: {
    './src/generated/': {
      preset: 'client',
      presetConfig: { gqlTagName: 'gql', fragmentMasking: false },
      config: { scalars: { DateTime: 'string' }, dedupeFragments: true },
      documents: './src/operations.graphql',
    },
  },
};

export default config;

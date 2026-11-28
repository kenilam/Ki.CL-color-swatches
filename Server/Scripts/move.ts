/**
 * Moves core's swatches into this service, once per database: each record of
 * core's `swatches` is written to `color_swatches` under the same id, with its
 * file paths pointing at this service's files. Running it again rewrites the
 * same records, so a second run after new swatches were made picks them up.
 *
 * The files are copied separately, within the pipeline bucket, from `swatch/`
 * to `color-swatches/`:
 *   gcloud storage cp "gs://<bucket>/swatch/*" "gs://<bucket>/color-swatches/"
 *
 * Run (MONGODB_DATABASE picks the database, as for the server):
 *   npx tsx Server/Scripts/move.ts          what would be written
 *   npx tsx Server/Scripts/move.ts --write  write it
 */
import 'server/environment.js';

import mongoose from 'mongoose';

import { FILES_PATH } from 'server/storage.js';

const OLD_FILES = /^\/assets\/[^/]+\/swatch\//;
const FILE_FIELDS = ['still', 'video', 'original'] as const;

async function run(): Promise<void> {
  const write = process.argv.includes('--write');

  await mongoose.connect(process.env.MONGODB_ATLAS_URI ?? '', { dbName: process.env.MONGODB_DATABASE || 'test' });

  const { db } = mongoose.connection;

  if (!db) {
    throw new Error('No database.');
  }

  const records = await db.collection('swatches').find().toArray();
  let moved = 0;

  for (const record of records) {
    const paths = Object.fromEntries(
      FILE_FIELDS.flatMap((field) => {
        const path = record[field];

        return typeof path === 'string' && OLD_FILES.test(path) ? [[field, path.replace(OLD_FILES, FILES_PATH)]] : [];
      }),
    );

    if (write) {
      await db.collection('color_swatches').replaceOne({ _id: record._id }, { ...record, ...paths }, { upsert: true });
    }

    moved += 1;
  }

  console.log(`${mongoose.connection.name}: ${moved} record(s) ${write ? 'written to' : 'would be written to'} color_swatches.`);
}

run()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

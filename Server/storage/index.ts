import { Storage, type Bucket, type File, type SaveOptions } from '@google-cloud/storage';

import type { IColorSwatch } from 'server/models.js';

// Each file is named after its bytes, so it can be cached for good.
export const PREFIX = 'color-swatches/';
export const FILES_PATH = '/experiments/color-swatches/files/';

export const CACHE_CONTROL = 'public, max-age=31536000, immutable';

let bucket: Bucket | undefined;

export const files = () => (bucket ??= new Storage().bucket(process.env.GOOGLE_STORAGE_BUCKET_ID ?? ''));

type Path = NonNullable<IColorSwatch['still']>;

export async function save({
  name,
  data,
  contentType,
}: {
  name: Parameters<Bucket['file']>[0];
  data: Parameters<File['save']>[0];
  contentType: SaveOptions['contentType'];
}): Promise<Path> {
  await files().file(`${PREFIX}${name}`).save(data, { contentType, resumable: false, metadata: { cacheControl: CACHE_CONTROL } });

  return `${FILES_PATH}${name}`;
}

export async function read(path: Path): Promise<Buffer> {
  const [buffer] = await files().file(`${PREFIX}${path.slice(FILES_PATH.length)}`).download();

  return buffer;
}

export { serve } from './serve.js';

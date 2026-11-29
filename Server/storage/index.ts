import {
  Storage,
  type Bucket,
  type File,
  type SaveOptions,
} from '@google-cloud/storage';

import * as environment from '@/environment.js';
import type { IColorSwatch } from '@/models.js';

// Each file is named after its bytes, so it can be cached for good.
export const PREFIX = 'color-swatches/';

export const CACHE_CONTROL = 'public, max-age=31536000, immutable';

let bucket: Bucket | undefined;

export const files = () => {
  return (bucket ??= new Storage().bucket(
    environment.GOOGLE_STORAGE_BUCKET_ID
  ));
};

type Name = NonNullable<IColorSwatch['still']>;

export async function save({
  name,
  data,
  contentType,
}: {
  name: Parameters<Bucket['file']>[0];
  data: Parameters<File['save']>[0];
  contentType: SaveOptions['contentType'];
}): Promise<Name> {
  await files()
    .file(`${PREFIX}${name}`)
    .save(data, {
      contentType,
      resumable: false,
      metadata: { cacheControl: CACHE_CONTROL },
    });

  return name;
}

export async function read(name: Name): Promise<Buffer> {
  const [buffer] = await files().file(`${PREFIX}${name}`).download();

  return buffer;
}

export async function remove(name: Name): Promise<void> {
  await files().file(`${PREFIX}${name}`).delete({ ignoreNotFound: true });
}

export { serve } from './serve.js';

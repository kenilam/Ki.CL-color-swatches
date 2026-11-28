import { Storage, type Bucket } from '@google-cloud/storage';

// Each file is named after its bytes, so it can be cached for good.
export const PREFIX = 'color-swatches/';
export const FILES_PATH = '/experiments/color-swatches/files/';

export const CACHE_CONTROL = 'public, max-age=31536000, immutable';

let bucket: Bucket | undefined;

export const files = () => (bucket ??= new Storage().bucket(process.env.GOOGLE_STORAGE_BUCKET_ID ?? ''));

export async function save(name: string, buffer: Buffer, contentType: string): Promise<string> {
  await files().file(`${PREFIX}${name}`).save(buffer, { contentType, resumable: false, metadata: { cacheControl: CACHE_CONTROL } });

  return `${FILES_PATH}${name}`;
}

export async function read(path: string): Promise<Buffer> {
  const [buffer] = await files().file(`${PREFIX}${path.slice(FILES_PATH.length)}`).download();

  return buffer;
}

export { serve } from './serve.js';

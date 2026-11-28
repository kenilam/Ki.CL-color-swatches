import { Storage, type Bucket } from '@google-cloud/storage';
import type { Request, Response } from 'express';

/**
 * This service's files: its own prefix in the pipeline bucket, served by its
 * own route under its mount, which Ki.CL forwards like the client's files.
 * Each file is named after its bytes, so a URL never changes what it shows.
 */
const PREFIX = 'color-swatches/';
export const FILES_PATH = '/experiments/color-swatches/files/';

const CACHE_CONTROL = 'public, max-age=31536000, immutable';
const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

let bucket: Bucket | undefined;

const files = () => (bucket ??= new Storage().bucket(process.env.GOOGLE_STORAGE_BUCKET_ID ?? ''));

/** Stores the bytes and answers with the path the page loads them from. */
export async function store(name: string, buffer: Buffer, contentType: string): Promise<string> {
  await files().file(`${PREFIX}${name}`).save(buffer, { contentType, resumable: false, metadata: { cacheControl: CACHE_CONTROL } });

  return `${FILES_PATH}${name}`;
}

/** The bytes behind a path `store` gave. */
export async function readStored(path: string): Promise<Buffer> {
  const [buffer] = await files().file(`${PREFIX}${path.slice(FILES_PATH.length)}`).download();

  return buffer;
}

/** The one range a `Range` header asks for, `null` for the whole file, `false` when it lies outside it. */
function rangeOf(header: string | undefined, size: number): { start: number; end: number } | false | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? '');

  if (!match || (!match[1] && !match[2])) {
    return null;
  }

  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;

  return start > end || start >= size ? false : { start, end };
}

/** Serves a file by its name, with ranges, since Safari asks for a film in parts. */
export async function serveFile(request: Request, response: Response): Promise<void> {
  const name = String(request.params.name ?? '');

  if (!NAME.test(name)) {
    response.status(404).end();
    return;
  }

  const file = files().file(`${PREFIX}${name}`);
  let size: number;
  let contentType: string;

  try {
    const [metadata] = await file.getMetadata();

    size = Number(metadata.size);
    contentType = metadata.contentType ?? 'application/octet-stream';
  } catch {
    response.status(404).end();
    return;
  }

  const range = rangeOf(request.headers.range, size);

  response.setHeader('Accept-Ranges', 'bytes');
  response.setHeader('Cache-Control', CACHE_CONTROL);
  response.setHeader('Content-Type', contentType);

  if (range === false) {
    response.status(416).setHeader('Content-Range', `bytes */${size}`).end();
    return;
  }

  if (range) {
    response.status(206).setHeader('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
    response.setHeader('Content-Length', range.end - range.start + 1);
  } else {
    response.setHeader('Content-Length', size);
  }

  if (request.method === 'HEAD') {
    response.end();
    return;
  }

  file
    .createReadStream(range ? { start: range.start, end: range.end } : {})
    .on('error', () => response.destroy())
    .pipe(response);
}

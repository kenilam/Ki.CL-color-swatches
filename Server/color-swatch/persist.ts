import { createHash } from 'node:crypto';

import { imageContentType, imageExtension } from 'server/helpers/imageFormat.js';
import * as storage from 'server/storage/index.js';

import type { ColorSwatchResult } from './result.js';

export const readStored = storage.read;

function nameOf(id: ColorSwatchResult['id'], buffer: Buffer, extension: ReturnType<typeof imageExtension>) {
  const digest = createHash('sha256').update(buffer).digest('hex').slice(0, 12);

  return `${id}-${digest}.${extension}`;
}

export async function persistStill(id: ColorSwatchResult['id'], buffer: Buffer) {
  return storage.save({ name: nameOf(id, buffer, imageExtension(buffer)), data: buffer, contentType: imageContentType(buffer) });
}

// Gemini's film as it came, kept so its sound can be cleaned again with other settings.
export async function persistOriginal(id: ColorSwatchResult['id'], buffer: Buffer) {
  return storage.save({ name: nameOf(`${id}-original`, buffer, 'mp4'), data: buffer, contentType: 'video/mp4' });
}

export async function persistVideo(id: ColorSwatchResult['id'], buffer: Buffer) {
  return storage.save({ name: nameOf(id, buffer, 'mp4'), data: buffer, contentType: 'video/mp4' });
}

import { createHash } from 'node:crypto';

import { imageContentType, imageExtension } from 'server/helpers/imageFormat.js';
import * as storage from 'server/storage/index.js';

export const readStored = storage.read;

function nameOf(id: string, buffer: Buffer, extension: string): string {
  const digest = createHash('sha256').update(buffer).digest('hex').slice(0, 12);

  return `${id}-${digest}.${extension}`;
}

export async function persistStill(id: string, buffer: Buffer): Promise<string> {
  return storage.save(nameOf(id, buffer, imageExtension(buffer)), buffer, imageContentType(buffer));
}

// Gemini's film as it came, kept so its sound can be cleaned again with other settings.
export async function persistOriginal(id: string, buffer: Buffer): Promise<string> {
  return storage.save(nameOf(`${id}-original`, buffer, 'mp4'), buffer, 'video/mp4');
}

export async function persistVideo(id: string, buffer: Buffer): Promise<string> {
  return storage.save(nameOf(id, buffer, 'mp4'), buffer, 'video/mp4');
}

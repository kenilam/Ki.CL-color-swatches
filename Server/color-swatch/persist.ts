import { createHash } from 'node:crypto';

import { imageContentType, imageExtension } from 'server/helpers/imageFormat.js';
import { store } from 'server/storage.js';

export { readStored } from 'server/storage.js';

function nameOf(id: string, buffer: Buffer, extension: string): string {
  const digest = createHash('sha256').update(buffer).digest('hex').slice(0, 12);

  return `${id}-${digest}.${extension}`;
}

export async function persistStill(id: string, buffer: Buffer): Promise<string> {
  return store(nameOf(id, buffer, imageExtension(buffer)), buffer, imageContentType(buffer));
}

// Gemini's film as it came, kept so its sound can be cleaned again with other settings.
export async function persistOriginal(id: string, buffer: Buffer): Promise<string> {
  return store(nameOf(`${id}-original`, buffer, 'mp4'), buffer, 'video/mp4');
}

export async function persistVideo(id: string, buffer: Buffer): Promise<string> {
  return store(nameOf(id, buffer, 'mp4'), buffer, 'video/mp4');
}

import { createHash } from 'node:crypto';

import { imageContentType, imageExtension } from 'server/helpers/imageFormat.js';
import * as storage from 'server/storage/index.js';

import type { ColorSwatchResult } from './result.js';

export const readStored = storage.read;

type Props = Pick<ColorSwatchResult, 'id'> & { buffer: Buffer };

function nameOf({ id, buffer }: Props, extension: ReturnType<typeof imageExtension>) {
  const digest = createHash('sha256').update(buffer).digest('hex').slice(0, 12);

  return `${id}-${digest}.${extension}`;
}

export async function persistStill(props: Props) {
  return storage.save({ name: nameOf(props, imageExtension(props.buffer)), data: props.buffer, contentType: imageContentType(props.buffer) });
}

// Gemini's film as it came, kept so its sound can be cleaned again with other settings.
export async function persistOriginal(props: Props) {
  return storage.save({ name: nameOf({ ...props, id: `${props.id}-original` }, 'mp4'), data: props.buffer, contentType: 'video/mp4' });
}

export async function persistVideo(props: Props) {
  return storage.save({ name: nameOf(props, 'mp4'), data: props.buffer, contentType: 'video/mp4' });
}

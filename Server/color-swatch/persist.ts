import { createHash } from 'node:crypto';

import {
  imageContentType,
  imageExtension,
} from 'server/helpers/image-format.js';
import * as storage from 'server/storage/index.js';

import type { ColorSwatchResult } from './result.js';

export const readStored = storage.read;

type Props = Pick<ColorSwatchResult, 'id'> & { buffer: Buffer };

type File = Props & {
  extension: ReturnType<typeof imageExtension>;
  contentType: ReturnType<typeof imageContentType>;
};

// Named after its bytes, so a URL never changes what it shows.
const save = ({ id, buffer, extension, contentType }: File) => {
  const digest = createHash('sha256').update(buffer).digest('hex').slice(0, 12);

  return storage.save({
    name: `${id}-${digest}.${extension}`,
    data: buffer,
    contentType,
  });
};

export const persistStill = (props: Props) => {
  return save({
    ...props,
    extension: imageExtension(props.buffer),
    contentType: imageContentType(props.buffer),
  });
};

// Gemini's film as it came, kept so its sound can be cleaned again with other settings.
export const persistOriginal = (props: Props) => {
  return save({
    ...props,
    id: `${props.id}-original`,
    extension: 'mp4',
    contentType: 'video/mp4',
  });
};

export const persistVideo = (props: Props) => {
  return save({ ...props, extension: 'mp4', contentType: 'video/mp4' });
};

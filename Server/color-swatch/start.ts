import { mongo, type Types } from 'mongoose';

import * as tasks from 'server/tasks/index.js';
import { ColorSwatches } from 'server/models.js';
import * as errors from 'server/errors.js';
import {
  ColorSwatchSource,
  ColorSwatchStage,
  ColorSwatchStatus,
} from 'server/types.js';
import * as notify from './notify.js';
import { assertWithinQuota } from './quota.js';
import { recoverStalled } from './recover.js';
import { toResult } from './result.js';
import {
  failColorSwatch,
  makeColorSwatch,
  nameColorSwatch,
  type ColorSwatchInput,
} from './run.js';
import { runColorSwatchTask } from './task.js';
import { MAX_FILE_BYTES, MAX_FILE_SIZE } from './validation.js';

const SIGNATURES: [string, string][] = [
  ['89504e47', 'image/png'],
  ['ffd8ff', 'image/jpeg'],
  ['47494638', 'image/gif'],
];

const MAKING = {
  status: ColorSwatchStatus.Making,
  stage: ColorSwatchStage.Naming,
};

function mimeOf(bytes: Buffer): string | null {
  const isWebp =
    bytes.subarray(0, 4).toString('latin1') === 'RIFF' &&
    bytes.subarray(8, 12).toString('latin1') === 'WEBP';

  if (isWebp) {
    return 'image/webp';
  }

  const hex = bytes.subarray(0, 4).toString('hex');

  return (
    SIGNATURES.find(([signature]) => {
      return hex.startsWith(signature);
    })?.[1] ?? null
  );
}

function isDuplicateHex(error: unknown): boolean {
  return (
    error instanceof mongo.MongoServerError &&
    error.code === 11000 &&
    Boolean(error.keyPattern?.hex)
  );
}

// The picture is read now and dropped, so an upload's task carries only its id.
async function begin(
  colorSwatch: Parameters<typeof toResult>[0],
  input: ColorSwatchInput
) {
  const { _id: id } = colorSwatch;

  await notify.step(toResult(colorSwatch));

  if ('image' in input && !(await nameColorSwatch(id, input))) {
    return toResult((await ColorSwatches.findById(id).lean()) ?? colorSwatch);
  }

  const here =
    'image' in input
      ? () => {
          return makeColorSwatch(id);
        }
      : () => {
          return runColorSwatchTask({ id: String(id) });
        };

  await tasks
    .later('color-swatch', { id: String(id) }, here)
    .catch((error: unknown) => {
      return failColorSwatch(id, error);
    });

  return toResult((await ColorSwatches.findById(id).lean()) ?? colorSwatch);
}

export async function upload(owner: string, bytes: Buffer) {
  if (bytes.length > MAX_FILE_BYTES) {
    throw errors.BadUserInput({ reason: 'too_large', size: MAX_FILE_SIZE });
  }

  const mime = mimeOf(bytes);

  if (!mime) {
    throw errors.BadUserInput({ reason: 'type' });
  }

  const colorSwatch = await ColorSwatches.create({
    ...MAKING,
    ownerGUID: owner,
    startedBy: owner,
    source: ColorSwatchSource.Upload,
  });

  return begin(colorSwatch.toObject(), { image: bytes, mime });
}

// A failed color is made again on the same record, so it keeps one link.
export async function pick(
  owner: string,
  hex: string,
  failed: Types.ObjectId | null
) {
  await recoverStalled({ startedBy: owner });
  await assertWithinQuota(owner);

  const started = {
    ...MAKING,
    startedBy: owner,
    startedAt: new Date(),
    failure: null,
  };

  try {
    const colorSwatch = failed
      ? await ColorSwatches.findOneAndUpdate(
          { _id: failed, status: ColorSwatchStatus.Failed },
          {
            ...started,
            name: null,
            names: {},
            scene: null,
            motion: null,
            tone: null,
            still: null,
            video: null,
          },
          { returnDocument: 'after' }
        ).lean()
      : (
          await ColorSwatches.create({
            ...started,
            hex,
            source: ColorSwatchSource.Pick,
          })
        ).toObject();

    if (colorSwatch) {
      return await begin(colorSwatch, { hex });
    }
  } catch (error) {
    if (!isDuplicateHex(error)) {
      throw error;
    }
  }

  // Someone else started it a moment ago.
  const other = await ColorSwatches.findOne({
    source: ColorSwatchSource.Pick,
    hex,
  }).lean();

  if (!other) {
    throw new Error(`The colorSwatch for ${hex} could not be found`);
  }

  await notify.join(owner, toResult(other));

  return toResult(other);
}

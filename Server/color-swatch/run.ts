import type { Types, UpdateQuery } from 'mongoose';

import {
  ColorSwatchFailure,
  ColorSwatches,
  type IColorSwatch,
} from '@/models.js';
import { ColorSwatchStage, ColorSwatchStatus } from '@/types.js';
import { describePick, describeUpload, type Description } from './describe.js';
import { drawStill } from './draw.js';
import { finishFilm, makeFilm } from './film.js';
import { translateNames } from './name.js';
import * as notify from './notify.js';
import { persistStill, persistVideo, removeStored } from './persist.js';
import { publishColorSwatchUpdated } from './pubsub.js';
import { toResult } from './result.js';

const LOG = '[ColorSwatch]';
const REJECTED = /content.?policy|safety|blocked|prohibited/i;

export type ColorSwatchInput =
  { hex: string } | { image: Buffer; mime: string };

function describe(input: ColorSwatchInput): Promise<Description> {
  return 'hex' in input
    ? describePick(input.hex)
    : describeUpload(input.image, input.mime);
}

// Whether the color swatch was still being made, and so took the update.
async function save(
  id: Types.ObjectId,
  update: UpdateQuery<IColorSwatch>
): Promise<boolean> {
  const colorSwatch = await ColorSwatches.findOneAndUpdate(
    { _id: id, status: ColorSwatchStatus.Making },
    update,
    { returnDocument: 'after' }
  ).lean();

  if (!colorSwatch) {
    return false;
  }

  publishColorSwatchUpdated(toResult(colorSwatch));
  await notify.step(toResult(colorSwatch));

  return true;
}

// A color swatch removed while it's made keeps nothing: the files this step stored go too, and the run stops.
async function keep(
  id: Types.ObjectId,
  update: UpdateQuery<IColorSwatch>,
  stored: string[]
): Promise<boolean> {
  if (await save(id, update)) {
    return true;
  }

  console.log(`${LOG} ${id} is no longer being made, so its run stopped`);
  await Promise.all(stored.map(removeStored));

  return false;
}

export async function failColorSwatch(
  id: Types.ObjectId,
  error: unknown
): Promise<void> {
  const message = error instanceof Error ? error.message : String(error);

  console.error(`${LOG} ${id} was not made: ${message}`);

  await save(id, {
    status: ColorSwatchStatus.Failed,
    stage: null,
    failure: REJECTED.test(message)
      ? ColorSwatchFailure.Rejected
      : ColorSwatchFailure.Unavailable,
  });
}

// What the model said about the color, read back from the record.
function descriptionOf({
  hex,
  name,
  scene,
  motion,
  sound,
  tone,
}: IColorSwatch): Description | null {
  return hex && name && scene && motion && tone
    ? { hex, name, scene, motion, sound: sound ?? undefined, tone }
    : null;
}

/**
 * Names the color and saves what the model said, so the rest of the run needs
 * only the record. An upload's picture is read here and let go. Returns
 * whether the color swatch can go on.
 */
export async function nameColorSwatch(
  id: Types.ObjectId,
  input: ColorSwatchInput
): Promise<boolean> {
  try {
    const { hex, motion, name, scene, sound, tone } = await describe(input);

    await save(id, {
      stage: ColorSwatchStage.Drawing,
      hex,
      motion,
      name,
      scene,
      sound,
      tone,
    });

    return true;
  } catch (error) {
    await failColorSwatch(id, error);

    return false;
  }
}

/** Draws the still and makes the film, from the description on the record. */
export async function makeColorSwatch(id: Types.ObjectId): Promise<void> {
  const colorSwatch = await ColorSwatches.findOne({
    _id: id,
    status: ColorSwatchStatus.Making,
  }).lean();
  const description = colorSwatch ? descriptionOf(colorSwatch) : null;

  if (!colorSwatch || !description) {
    return;
  }

  try {
    const [still] = await Promise.all([
      drawStill(description.hex, description),
      translateNames(description.name)
        .then((names) => {
          return save(id, { names });
        })
        .catch((error: Error) => {
          console.warn(
            `${LOG} ${id} "${description.name}" was not translated: ${error.message}`
          );
        }),
    ]);

    const stored = await persistStill({ id: String(id), buffer: still.buffer });

    if (
      !(await keep(id, { stage: ColorSwatchStage.Animating, still: stored }, [
        stored,
      ]))
    ) {
      return;
    }

    const film = await makeFilm(String(id), still.buffer, description);
    const original = await persistVideo({ id: String(id), buffer: film });

    // The page plays Gemini's film, muted, while it's encoded.
    if (
      !(await keep(id, { stage: ColorSwatchStage.Encoding, video: original }, [
        original,
      ]))
    ) {
      return;
    }

    const { audio, video } = await finishFilm(String(id), film);

    if (
      !(await keep(
        id,
        { status: ColorSwatchStatus.Ready, stage: null, audio, video },
        [video, original]
      ))
    ) {
      return;
    }

    const seconds = Math.round(
      (Date.now() - colorSwatch.startedAt.getTime()) / 1000
    );

    console.log(
      `${LOG} ${id} "${description.name}" ${description.hex} ready in ${seconds}s`
    );

    // A failed encode stores Gemini's film again, under the same name, and it stays.
    if (video !== original) {
      await removeStored(original).catch((error: Error) => {
        console.error(
          `${LOG} ${id} left ${original} in storage: ${error.message}`
        );
      });
    }
  } catch (error) {
    await failColorSwatch(id, error);
  }
}

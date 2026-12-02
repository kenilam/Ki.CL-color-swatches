/**
 * Chooses the color swatches every visitor sees first on the page's index,
 * makes ready color swatches' films again, and removes color swatches.
 *
 * examples: each hex is a picked color whose color swatch is ready. They replace
 * the examples there were, up to five, and are listed in the order they were
 * made. A color swatch is made through the API, by picking its color on the page,
 * before it can be one.
 *
 * refilm: sets each color swatch's photograph moving again, with its own sound,
 * for the color swatches named, or every ready one. Each is one more paid film.
 *
 * remove: takes the color swatches named out of the database, with their files,
 * even one still being made. There's no undo.
 */
import '@/environment.js';

import mongoose from 'mongoose';

import { finishFilm, makeFilm } from '@/color-swatch/film.js';
import * as forget from '@/color-swatch/forget.js';
import { readStored } from '@/color-swatch/persist.js';
import * as database from '@/database.js';
import { ColorSwatches } from '@/models.js';
import { ColorSwatchSource, ColorSwatchStatus } from '@/types.js';

const USAGE =
  'Usage: swatch.ts examples <hex> [<hex> ...], up to five; swatch.ts refilm [<id> ...]; or swatch.ts remove <id> [<id> ...]';
const HEX = /^#[0-9a-f]{6}$/i;
const MAX_EXAMPLES = 5;

async function examples(database: string, hexes: string[]): Promise<void> {
  if (
    !hexes.length ||
    hexes.length > MAX_EXAMPLES ||
    !hexes.every((hex) => {
      return HEX.test(hex);
    })
  ) {
    throw new Error(USAGE);
  }

  const wanted = hexes.map((hex) => {
    return hex.toUpperCase();
  });
  const ready = await ColorSwatches.find({
    source: ColorSwatchSource.Pick,
    status: ColorSwatchStatus.Ready,
    hex: { $in: wanted },
  })
    .select('hex')
    .lean();
  const missing = wanted.filter((hex) => {
    return !ready.some((colorSwatch) => {
      return colorSwatch.hex === hex;
    });
  });

  if (missing.length) {
    throw new Error(
      `No ready swatch for ${missing.join(', ')} in ${database}. Pick those colors on the page first.`
    );
  }

  await ColorSwatches.updateMany({ example: true }, { example: false });
  await ColorSwatches.updateMany(
    { source: ColorSwatchSource.Pick, hex: { $in: wanted } },
    { example: true }
  );

  console.log(
    `${wanted.length} swatch(es) are the examples in ${database}: ${wanted.join(', ')}.`
  );
}

async function refilm(ids: string[]): Promise<void> {
  const colorSwatches = await ColorSwatches.find({
    status: ColorSwatchStatus.Ready,
    ...(ids.length ? { _id: { $in: ids } } : {}),
  })
    .select('hex name motion scene sound still')
    .lean();

  for (const colorSwatch of colorSwatches) {
    if (!colorSwatch.still || !colorSwatch.motion || !colorSwatch.scene) {
      console.log(
        `${colorSwatch.hex} has no photograph or motion, so it was left as it is.`
      );
      continue;
    }

    const id = String(colorSwatch._id);
    const film = await makeFilm(id, await readStored(colorSwatch.still), {
      motion: colorSwatch.motion,
      scene: colorSwatch.scene,
      sound: colorSwatch.sound ?? undefined,
    });
    const { audio, video } = await finishFilm(id, film);

    await ColorSwatches.updateOne({ _id: colorSwatch._id }, { audio, video });
    console.log(
      `${colorSwatch.hex} "${colorSwatch.name}" has a new film ${audio ? 'with' : 'without'} sound: ${video}`
    );
  }
}

async function remove(database: string, ids: string[]): Promise<void> {
  if (
    !ids.length ||
    !ids.every((id) => {
      return mongoose.isValidObjectId(id);
    })
  ) {
    throw new Error(USAGE);
  }

  const removed = await forget.colorSwatches({ _id: { $in: ids } });

  console.log(
    `${removed} of ${ids.length} color swatch(es) removed from ${database}, with their files.`
  );
}

async function run(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  const commands: Record<string, () => Promise<void>> = {
    examples: () => {
      return examples(mongoose.connection.name, rest);
    },
    refilm: () => {
      return refilm(rest);
    },
    remove: () => {
      return remove(mongoose.connection.name, rest);
    },
  };

  if (!command || !commands[command]) {
    throw new Error(USAGE);
  }

  await database.connect();
  await commands[command]();
}

run()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => {
    return mongoose.disconnect();
  });

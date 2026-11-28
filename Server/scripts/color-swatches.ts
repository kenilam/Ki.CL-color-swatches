/**
 * Chooses the color swatches every visitor sees first on the page's index, and
 * makes ready color swatches' films again.
 *
 * Run (MONGODB_DATABASE picks the database, as for the server):
 *   npx tsx Server/Scripts/color swatch.ts examples <hex> [<hex> ...]
 *   npx tsx Server/Scripts/color swatch.ts refilm [<id> ...]
 *   npx tsx Server/Scripts/color swatch.ts resound <id> [<id> ...]
 *
 * examples: each hex is a picked color whose color swatch is ready. They replace
 * the examples there were, up to five, and are listed in the order they were
 * made. A color swatch is made through the API, by picking its color on the page,
 * before it can be one.
 *
 * refilm: sets each color swatch's photograph moving again, with its own sound,
 * for the color swatches named, or every ready one. Each is one more paid film.
 *
 * resound: cleans the sound of the named color swatches' films again with the
 * current settings, from Gemini's original, keeping the picture. Nothing is
 * paid for. A film made before originals were kept has to be made again.
 */
import 'server/environment.js';

import mongoose from 'mongoose';

import { encodeSound } from 'server/color-swatch/encode.js';
import { makeFilm } from 'server/color-swatch/film.js';
import { persistVideo, readStored } from 'server/color-swatch/persist.js';
import * as database from 'server/database.js';
import { ColorSwatches } from 'server/models.js';
import { ColorSwatchSource, ColorSwatchStatus } from 'server/types.js';

const USAGE =
  'Usage: swatch.ts examples <hex> [<hex> ...], up to five; swatch.ts refilm [<id> ...]; or swatch.ts resound <id> [<id> ...]';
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

    const { audio, original, video } = await makeFilm(
      String(colorSwatch._id),
      await readStored(colorSwatch.still),
      {
        motion: colorSwatch.motion,
        scene: colorSwatch.scene,
        sound: colorSwatch.sound ?? undefined,
      }
    );

    await ColorSwatches.updateOne(
      { _id: colorSwatch._id },
      { audio, original, video }
    );
    console.log(
      `${colorSwatch.hex} "${colorSwatch.name}" has a new film ${audio ? 'with' : 'without'} sound: ${video}`
    );
  }
}

async function resound(ids: string[]): Promise<void> {
  if (!ids.length) {
    throw new Error(USAGE);
  }

  const colorSwatches = await ColorSwatches.find({
    _id: { $in: ids },
    original: { $ne: null },
  })
    .select('hex name original')
    .lean();

  for (const colorSwatch of colorSwatches) {
    const film = await encodeSound(
      await readStored(String(colorSwatch.original))
    );
    const video = await persistVideo({
      id: String(colorSwatch._id),
      buffer: film.buffer,
    });

    await ColorSwatches.updateOne(
      { _id: colorSwatch._id },
      { audio: film.audio, video }
    );
    console.log(
      `${colorSwatch.hex} "${colorSwatch.name}" has its sound cleaned again ${film.audio ? 'with' : 'without'} sound: ${video}`
    );
  }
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
    resound: () => {
      return resound(rest);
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

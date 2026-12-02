import { runProviderFailover } from '@/ai/failover.js';
import { buildLoopProviders } from '@/ai/video/index.js';
import { imageContentType } from '@/helpers/image-format.js';
import type { Description } from './describe.js';
import { encodeFilm } from './encode.js';
import { persistVideo } from './persist.js';
import { motionPrompt } from './prompt.js';

const LOG = '[ColorSwatch]';

function videoSeconds(): number {
  const value = Number(process.env.COLOR_SWATCH_VIDEO_SECONDS);
  return Number.isInteger(value) && value >= 3 && value <= 10 ? value : 8;
}

// Sets the still moving with its own sound, as Gemini makes it.
export async function makeFilm(
  id: string,
  still: Buffer,
  description: Pick<Description, 'motion' | 'scene' | 'sound'>
): Promise<Buffer> {
  const started = Date.now();
  const made = await runProviderFailover(
    buildLoopProviders({
      frame: still,
      mime: imageContentType(still),
      prompt: motionPrompt(description),
      seconds: videoSeconds(),
      resolution: process.env.COLOR_SWATCH_VIDEO_RESOLUTION?.trim() || '1080p',
    }),
    'video'
  );

  console.log(
    `${LOG} ${id} film ${made.generator} in ${Math.round((Date.now() - started) / 1000)}s`
  );

  return made.buffer;
}

// Encodes the film and stores it.
export async function finishFilm(
  id: string,
  film: Buffer
): Promise<{ audio: boolean; video: string }> {
  const started = Date.now();

  // The film is already paid for, so a failed re-encode keeps Gemini's file, played without its
  // sound, rather than failing the color swatch.
  const encoded = await encodeFilm(film).catch((error: Error) => {
    console.error(
      `${LOG} ${id} kept the film as Gemini made it: ${error.message}`
    );
    return { buffer: film, audio: false };
  });
  const encodedAt = Date.now();
  const video = await persistVideo({ id, buffer: encoded.buffer });

  console.log(
    `${LOG} ${id} film encoded in ${Math.round((encodedAt - started) / 1000)}s, stored in ${Math.round((Date.now() - encodedAt) / 1000)}s`
  );

  return { audio: encoded.audio, video };
}

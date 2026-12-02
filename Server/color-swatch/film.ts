import { runProviderFailover } from '@/ai/failover.js';
import { buildLoopProviders } from '@/ai/video/index.js';
import { imageContentType } from '@/helpers/image-format.js';
import type { Description } from './describe.js';
import { encodeFilm } from './encode.js';
import { persistOriginal, persistVideo } from './persist.js';
import { motionPrompt } from './prompt.js';

const LOG = '[ColorSwatch]';

function videoSeconds(): number {
  const value = Number(process.env.COLOR_SWATCH_VIDEO_SECONDS);
  return Number.isInteger(value) && value >= 3 && value <= 10 ? value : 8;
}

// Sets the still moving with its own sound, encodes the film and stores it.
export async function makeFilm(
  id: string,
  still: Buffer,
  description: Pick<Description, 'motion' | 'scene' | 'sound'>
): Promise<{ audio: boolean; original: string; video: string }> {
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
  const filmed = Date.now();

  // The film is already paid for, so a failed re-encode keeps Gemini's file, played without its
  // sound, rather than failing the color swatch.
  const film = await encodeFilm(made.buffer).catch((error: Error) => {
    console.error(
      `${LOG} ${id} kept the film as Gemini made it: ${error.message}`
    );
    return { buffer: made.buffer, audio: false };
  });

  const encoded = Date.now();
  const [original, video] = await Promise.all([
    persistOriginal({ id, buffer: made.buffer }),
    persistVideo({ id, buffer: film.buffer }),
  ]);

  console.log(
    `${LOG} ${id} film ${made.generator} in ${Math.round((filmed - started) / 1000)}s, encoded in ${Math.round((encoded - filmed) / 1000)}s, stored in ${Math.round((Date.now() - encoded) / 1000)}s`
  );

  return { audio: film.audio, original, video };
}

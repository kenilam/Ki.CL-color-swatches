import * as v from 'valibot';
import * as errors from '@/errors.js';

export const MAX_FILE_BYTES = 8 * 1024 * 1024;
export const MAX_FILE_SIZE = '8 MB';

export const UploadSchema = v.object({
  file: v.object({
    data: v.pipe(
      v.string(),
      v.minLength(1, 'empty'),
      v.maxLength(Math.ceil(MAX_FILE_BYTES / 3) * 4, 'too_large')
    ),
  }),
});

export const PickSchema = v.object({
  hex: v.pipe(
    v.string(),
    v.trim(),
    v.regex(/^#[0-9a-f]{6}$/i, 'color'),
    v.toUpperCase()
  ),
});

/** Each issue's message is its reason, which the remote turns into words. */
export function validate<T extends v.GenericSchema>(
  schema: T,
  input: unknown
): v.InferOutput<T> {
  const result = v.safeParse(schema, input);

  if (!result.success) {
    const reason = result.issues[0]?.message ?? 'invalid';

    throw errors.BadUserInput({
      reason,
      ...(reason === 'too_large' ? { size: MAX_FILE_SIZE } : {}),
    });
  }

  return result.output;
}

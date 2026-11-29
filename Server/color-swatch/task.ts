import { Types } from 'mongoose';

import type * as tasks from '@/tasks/index.js';
import { ColorSwatches } from '@/models.js';
import { ColorSwatchStage, ColorSwatchStatus } from '@/types.js';
import { makeColorSwatch, nameColorSwatch } from './run.js';

/**
 * A color swatch's run, from the queue. A picked color is named here first; an
 * upload was named in the request that sent the picture, so only the still
 * and the film are left.
 */
export async function runColorSwatchTask({
  id,
}: tasks.RunPayload): Promise<void> {
  if (typeof id !== 'string' || !Types.ObjectId.isValid(id)) {
    return;
  }

  const colorSwatch = await ColorSwatches.findOne({
    _id: id,
    status: ColorSwatchStatus.Making,
  })
    .select('stage hex')
    .lean();

  if (!colorSwatch) {
    return;
  }

  if (colorSwatch.stage === ColorSwatchStage.Naming) {
    const named = colorSwatch.hex
      ? await nameColorSwatch(colorSwatch._id, { hex: colorSwatch.hex })
      : false;

    if (!named) {
      return;
    }
  }

  await makeColorSwatch(colorSwatch._id);
}

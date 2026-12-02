import type { QueryFilter } from 'mongoose';

import type { Deleted } from '@/accounts.js';
import { ColorSwatches, type IColorSwatch } from '@/models.js';
import * as storage from '@/storage/index.js';

/**
 * Removes the color swatches the filter matches, with their files. Each file is
 * named after its own color swatch's id (`persist.ts`), so no other color swatch
 * points at it. The files go first, so a removal that fails halfway still finds
 * the records when it runs again. One still being made goes too: its run
 * deletes what it stores next once it finds the record gone (`run.ts`).
 */
export async function colorSwatches(
  filter: QueryFilter<IColorSwatch>
): Promise<number> {
  const found = await ColorSwatches.find(filter).select('still video').lean();

  if (!found.length) {
    return 0;
  }

  const names = found.flatMap(({ still, video }) => {
    return [still, video].filter((name) => {
      return name !== null;
    });
  });

  await Promise.all(names.map(storage.remove));

  const { deletedCount } = await ColorSwatches.deleteMany({
    _id: {
      $in: found.map(({ _id }) => {
        return _id;
      }),
    },
  });

  return deletedCount;
}

// Only uploads have an owner: a picked color is shared by everyone who picks it, so it stays.
export async function owner({ userGUID }: Deleted): Promise<void> {
  await colorSwatches({ ownerGUID: userGUID });
}

import type { Deleted } from 'server/accounts.js';
import { ColorSwatches } from 'server/models.js';
import * as storage from 'server/storage/index.js';

/**
 * Only uploads have an owner: a picked color is shared by everyone who picks
 * it, so it stays. Each file is named after its own color swatch's id
 * (`persist.ts`), so no other color swatch points at it. The files go first,
 * so a delete that fails halfway still finds the records on its retry.
 */
export async function owner({ userGUID }: Deleted): Promise<void> {
  const owned = await ColorSwatches.find({ ownerGUID: userGUID })
    .select('still video original')
    .lean();

  if (!owned.length) {
    return;
  }

  const names = owned.flatMap(({ still, video, original }) => {
    return [still, video, original].filter((name) => {
      return name !== null;
    });
  });

  await Promise.all(names.map(storage.remove));

  await ColorSwatches.deleteMany({
    _id: {
      $in: owned.map(({ _id }) => {
        return _id;
      }),
    },
  });
}

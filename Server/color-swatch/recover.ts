import type { QueryFilter } from 'mongoose';

import {
  ColorSwatchFailure,
  ColorSwatches,
  type IColorSwatch,
} from '@/models.js';
import { ColorSwatchStatus } from '@/types.js';
import * as notify from './notify.js';
import { publishColorSwatchUpdated } from './pubsub.js';
import { toResult } from './result.js';

const STALLED_MS = 10 * 60 * 1000;

// A restart ends a run halfway. Stalled runs are failed when next asked for, since another instance may still be working.
export async function recoverStalled(
  filter: QueryFilter<IColorSwatch>
): Promise<void> {
  const stalled = await ColorSwatches.find({
    ...filter,
    status: ColorSwatchStatus.Making,
    startedAt: { $lt: new Date(Date.now() - STALLED_MS) },
  })
    .select('_id')
    .lean();

  await Promise.all(
    stalled.map(async ({ _id }) => {
      const colorSwatch = await ColorSwatches.findOneAndUpdate(
        { _id, status: ColorSwatchStatus.Making },
        {
          status: ColorSwatchStatus.Failed,
          stage: null,
          failure: ColorSwatchFailure.Unavailable,
        },
        { returnDocument: 'after' }
      ).lean();

      if (colorSwatch) {
        publishColorSwatchUpdated(toResult(colorSwatch));
        await notify.step(toResult(colorSwatch));
      }
    })
  );
}

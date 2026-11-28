import { PubSub } from 'graphql-subscriptions';

import type { ColorSwatchResult } from './result.js';

export const colorSwatchPubSub = new PubSub<{
  COLOR_SWATCH_UPDATED: { colorSwatchUpdated: ColorSwatchResult };
}>();

export const COLOR_SWATCH_UPDATED = 'COLOR_SWATCH_UPDATED' as const;

/** The service runs one instance, so every subscriber is in this process. A subscriber that missed one catches up when it subscribes again. */
export function publishColorSwatchUpdated(colorSwatch: ColorSwatchResult): void {
  void colorSwatchPubSub.publish(COLOR_SWATCH_UPDATED, { colorSwatchUpdated: colorSwatch });
}

import { PubSub } from 'graphql-subscriptions';

import type { ColorSwatchResult } from './result.js';

export const colorSwatchPubSub = new PubSub<{
  COLOR_SWATCH_UPDATED: { colorSwatchUpdated: ColorSwatchResult };
}>();

export const COLOR_SWATCH_UPDATED = 'COLOR_SWATCH_UPDATED' as const;

// One instance, so every subscriber is in this process.
export function publishColorSwatchUpdated(colorSwatch: ColorSwatchResult): void {
  void colorSwatchPubSub.publish(COLOR_SWATCH_UPDATED, { colorSwatchUpdated: colorSwatch });
}

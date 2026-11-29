import * as notifications from '@/notify.js';
import { ColorSwatchStage, ColorSwatchStatus } from '@/types.js';
import { nameFor } from './name.js';
import type { ColorSwatchResult } from './result.js';

function messageOf({ failure, stage, status }: ColorSwatchResult) {
  if (status === ColorSwatchStatus.Failed) {
    return notifications.text('notification', {
      context: `failed_${failure ?? 'unavailable'}`,
    });
  }

  if (status === ColorSwatchStatus.Ready) {
    return notifications.text('notification', { context: 'ready' });
  }

  return notifications.text('notification', {
    context: (stage ?? ColorSwatchStage.Naming).toLowerCase(),
  });
}

function titleOf(colorSwatch: ColorSwatchResult) {
  const name = nameFor(colorSwatch);

  return name
    ? notifications.text('notification_title', { title: name })
    : notifications.text('experiment');
}

// A shared color picked while it's being made has several visitors waiting; the notifications service knows who.
export async function step(colorSwatch: ColorSwatchResult): Promise<void> {
  const words = {
    title: titleOf(colorSwatch),
    message: messageOf(colorSwatch),
  };
  const at = new Date();

  await notifications.watchers(colorSwatch, words, at);

  if (colorSwatch.startedBy) {
    await notifications.owner(colorSwatch.startedBy, colorSwatch, words, at);
  }
}

export async function join(
  ownerGUID: NonNullable<ColorSwatchResult['ownerGUID']>,
  colorSwatch: ColorSwatchResult
): Promise<void> {
  await notifications.owner(ownerGUID, colorSwatch, {
    title: titleOf(colorSwatch),
    message: messageOf(colorSwatch),
  });
}

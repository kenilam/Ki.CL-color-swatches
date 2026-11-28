import { notify, notifyWatchers, text } from 'server/notify.js';
import { ColorSwatchStage, ColorSwatchStatus } from 'server/types.js';
import { nameFor } from './name.js';
import type { ColorSwatchResult } from './result.js';

function messageOf({ failure, stage, status }: ColorSwatchResult) {
  if (status === ColorSwatchStatus.Failed) {
    return text('notification', { context: `failed_${failure ?? 'unavailable'}` });
  }

  if (status === ColorSwatchStatus.Ready) {
    return text('notification', { context: 'ready' });
  }

  return text('notification', { context: (stage ?? ColorSwatchStage.Naming).toLowerCase() });
}

function titleOf(colorSwatch: ColorSwatchResult) {
  const name = nameFor(colorSwatch);

  return name ? text('notification_title', { title: name }) : text('experiment');
}

// A shared color picked while it's being made has several visitors waiting; the notifications service knows who.
export async function notifyColorSwatch(colorSwatch: ColorSwatchResult): Promise<void> {
  const words = { title: titleOf(colorSwatch), message: messageOf(colorSwatch) };
  const at = new Date();

  await notifyWatchers(colorSwatch.id, words, at);

  if (colorSwatch.startedBy) {
    await notify(colorSwatch.startedBy, colorSwatch.id, words, at);
  }
}

export async function joinColorSwatch(ownerGUID: string, colorSwatch: ColorSwatchResult): Promise<void> {
  await notify(ownerGUID, colorSwatch.id, { title: titleOf(colorSwatch), message: messageOf(colorSwatch) });
}

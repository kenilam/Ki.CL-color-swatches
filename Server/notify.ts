import * as pubsub from '@google-cloud/pubsub';

import * as clientKey from '@/client-key.js';
import type { ColorSwatchResult } from '@/color-swatch/result.js';
import * as environment from '@/environment.js';

type Level = 'confirm' | 'error' | 'info';

export interface NotificationText {
  key: string;
  values: Record<string, unknown>;
}

interface Words {
  title: NotificationText;
  message: NotificationText;
}

const TOPIC = process.env.NOTIFICATIONS_TOPIC;
const LOCAL_URL = process.env.NOTIFICATIONS_URL;
const NAMESPACE = 'color-swatches';
const COLLECTION = 'color_swatches';

const LOOKS: Record<string, { level: Level; running: boolean }> = {
  notification_failed_rejected: { level: 'error', running: false },
  notification_failed_unavailable: { level: 'error', running: false },
  notification_ready: { level: 'confirm', running: false },
  notification_naming: { level: 'info', running: true },
  notification_drawing: { level: 'info', running: true },
  notification_animating: { level: 'info', running: true },
};

let topic: pubsub.Topic | undefined;

export function text(
  key: NotificationText['key'],
  values: NotificationText['values'] = {}
): NotificationText {
  return { key, values };
}

async function send(notice: Record<string, unknown>): Promise<void> {
  try {
    if (TOPIC) {
      topic ??= new pubsub.PubSub().topic(TOPIC);
      await topic.publishMessage({ json: notice });
      return;
    }

    // Locally, what Pub/Sub would push, straight to a local notifications service.
    if (LOCAL_URL) {
      await fetch(`${LOCAL_URL}/internal/notices`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          [clientKey.HEADER]: environment.KICL_CLIENT_KEY,
        },
        body: JSON.stringify({
          message: {
            data: Buffer.from(JSON.stringify(notice)).toString('base64'),
          },
        }),
      });
    }
  } catch (error) {
    // A notification is a courtesy; the work it reports carries on without it.
    console.error('[Notifications] could not send a notice', error);
  }
}

function step({ id }: ColorSwatchResult, { title, message }: Words, at: Date) {
  const context =
    typeof message.values.context === 'string'
      ? `_${message.values.context}`
      : '';

  return {
    source: `${COLLECTION}/${id}`,
    at: at.toISOString(),
    path: `/${id}`,
    ...(LOOKS[`${message.key}${context}`] ?? { level: 'info', running: false }),
    namespace: NAMESPACE,
    title,
    message,
  };
}

export async function owner(
  ownerGUID: NonNullable<ColorSwatchResult['ownerGUID']>,
  colorSwatch: ColorSwatchResult,
  words: Words,
  at = new Date()
) {
  await send({ owner: ownerGUID, ...step(colorSwatch, words, at) });
}

// Everyone waiting on it, whom only the notifications service knows.
export async function watchers(
  colorSwatch: ColorSwatchResult,
  words: Words,
  at = new Date()
) {
  await send(step(colorSwatch, words, at));
}

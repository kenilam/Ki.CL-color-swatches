import * as pubsub from '@google-cloud/pubsub';

/**
 * Tells Ki.CL-notifications that a color swatch moved on, through its Pub/Sub
 * topic; this service never reads or writes the notifications. Each step
 * describes itself: the page it links to, how it looks, whether it is still
 * running, and its words as keys in this experiment's own namespace.
 */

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

/** How each message looks, by its key with its context. */
const LOOKS: Record<string, { level: Level; running: boolean }> = {
  notification_failed_rejected: { level: 'error', running: false },
  notification_failed_unavailable: { level: 'error', running: false },
  notification_ready: { level: 'confirm', running: false },
  notification_naming: { level: 'info', running: true },
  notification_drawing: { level: 'info', running: true },
  notification_animating: { level: 'info', running: true },
};

let topic: pubsub.Topic | undefined;

export function text(key: string, values: Record<string, unknown> = {}): NotificationText {
  return { key, values };
}

async function send(notice: Record<string, unknown>): Promise<void> {
  try {
    if (TOPIC) {
      topic ??= new pubsub.PubSub().topic(TOPIC);
      await topic.publishMessage({ json: notice });
      return;
    }

    // Locally there's no topic: post what Pub/Sub would push to a local notifications service.
    if (LOCAL_URL) {
      await fetch(`${LOCAL_URL}/internal/notices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { data: Buffer.from(JSON.stringify(notice)).toString('base64') } }),
      });
    }
  } catch (error) {
    // A notification is a courtesy; the work it reports carries on without it.
    console.error('[Notifications] could not send a notice', error);
  }
}

function step(id: string, { title, message }: Words, at: Date) {
  const context = typeof message.values.context === 'string' ? `_${message.values.context}` : '';

  return {
    source: `${COLLECTION}/${id}`,
    at: at.toISOString(),
    path: `/experiments/color-swatches/${id}`,
    ...(LOOKS[`${message.key}${context}`] ?? { level: 'info', running: false }),
    namespace: NAMESPACE,
    title,
    message,
  };
}

/** One visitor's notification for a color swatch. */
export async function notify(ownerGUID: string, id: string, words: Words, at = new Date()): Promise<void> {
  await send({ owner: ownerGUID, ...step(id, words, at) });
}

/** Everyone already waiting on a color swatch, without this service knowing who they are. */
export async function notifyWatchers(id: string, words: Words, at = new Date()): Promise<void> {
  await send(step(id, words, at));
}

import { CloudTasksClient } from '@google-cloud/tasks';

import * as clientKey from '@/client-key.js';
import * as environment from '@/environment.js';
import * as language from '@/language.js';

export type Run = 'color-swatch';

export type RunPayload = Record<string, unknown>;

// Long enough for a color swatch that draws twice and waits on a slow film.
const DEADLINE_SECONDS = 900;

let client: CloudTasksClient | null = null;

function queueConfig() {
  const queue = process.env.RUNS_QUEUE;
  const url = process.env.RUNS_URL;
  const serviceAccountEmail = process.env.RUNS_SERVICE_ACCOUNT;

  return queue && url && serviceAccountEmail
    ? { queue, url, serviceAccountEmail }
    : null;
}

export function queued(): boolean {
  return queueConfig() !== null;
}

/**
 * Starts work that carries on after the request that asked for it. With a
 * queue configured, Cloud Tasks calls `/internal/runs/<run>` and the work runs
 * inside that request, so Cloud Run keeps a CPU on it. Without one, as in local
 * development, it runs in this process. Either way it keeps the request's
 * languages.
 */
export async function later(
  run: Run,
  payload: RunPayload,
  here: () => Promise<void>
): Promise<void> {
  const config = queueConfig();

  if (!config) {
    here().catch((error: Error) => {
      console.error(`[Runs] ${run} failed: ${error.message}`);
    });
    return;
  }

  client ??= new CloudTasksClient();

  const body = { ...payload, acceptLanguages: language.current() };

  await client.createTask({
    parent: config.queue,
    task: {
      dispatchDeadline: { seconds: DEADLINE_SECONDS },
      httpRequest: {
        httpMethod: 'POST',
        url: `${config.url}/internal/runs/${run}`,
        headers: {
          'Content-Type': 'application/json',
          [clientKey.HEADER]: environment.KICL_CLIENT_KEY,
        },
        body: Buffer.from(JSON.stringify(body)).toString('base64'),
        oidcToken: {
          serviceAccountEmail: config.serviceAccountEmail,
          audience: config.url,
        },
      },
    },
  });
}

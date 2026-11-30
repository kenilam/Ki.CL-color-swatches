import { AsyncLocalStorage } from 'node:async_hooks';
import type { IncomingHttpHeaders } from 'node:http';

import { GoogleAuth } from 'google-auth-library';

import * as clientKey from '@/client-key.js';
import * as environment from '@/environment.js';

// Ki.CL-i18n owns the languages; each answer is kept for a minute, and a failed one gives English and isn't kept.

export const SOURCE = 'en-US';

const TTL_MS = 60_000;
const TIMEOUT_MS = 3_000;
const AUDIENCE = 'ki-cl-subgraphs';
const I18N_URL = process.env.I18N_URL?.replace(/\/$/, '');

const storage = new AsyncLocalStorage<string[]>();
const answers = new Map<string, { value: unknown; at: number }>();
let auth: GoogleAuth | undefined;

async function ask<T>(
  path: `/internal/${string}`,
  init: RequestInit = {}
): Promise<T | undefined> {
  if (!I18N_URL) {
    return undefined;
  }

  const key = `${path}|${JSON.stringify(init.headers ?? {})}`;
  const kept = answers.get(key);

  if (kept && Date.now() - kept.at < TTL_MS) {
    return kept.value as T;
  }

  try {
    const headers = new Headers(init.headers);

    headers.set(clientKey.HEADER, environment.KICL_CLIENT_KEY);

    if (I18N_URL.startsWith('https://')) {
      auth ??= new GoogleAuth();
      const client = await auth.getIdTokenClient(AUDIENCE);

      headers.set(
        'X-Serverless-Authorization',
        `Bearer ${await client.idTokenProvider.fetchIdToken(AUDIENCE)}`
      );
    }

    const response = await fetch(`${I18N_URL}${path}`, {
      ...init,
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Ki.CL-i18n answered ${response.status}`);
    }

    const value = (await response.json()) as T;

    answers.set(key, { value, at: Date.now() });
    return value;
  } catch (error) {
    console.warn(
      '[Languages] Ki.CL-i18n did not answer:',
      error instanceof Error ? error.message : error
    );
    return undefined;
  }
}

export async function locales(): Promise<string[]> {
  return (await ask<{ locales: string[] }>('/internal/locales'))?.locales ?? [];
}

export async function accepted(
  header: IncomingHttpHeaders['accept-language']
): Promise<string[]> {
  if (!header) {
    return [SOURCE];
  }

  return (
    (
      await ask<{ acceptLanguages: string[] }>('/internal/accept-language', {
        headers: { 'Accept-Language': header },
      })
    )?.acceptLanguages ?? [SOURCE]
  );
}

export function current(): string[] {
  return storage.getStore() ?? [SOURCE];
}

export function within<T>(languages: string[], run: () => T): T {
  return storage.run(languages, run);
}

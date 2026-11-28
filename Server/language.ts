import { AsyncLocalStorage } from 'node:async_hooks';

import { GoogleAuth } from 'google-auth-library';

/**
 * Languages come from Ki.CL-i18n, which owns them. This service asks its
 * internal routes and keeps each answer for a minute; it never reads the
 * language collections. When Ki.CL-i18n can't answer, a request is in English
 * and that answer isn't kept.
 */

export const SOURCE = 'en-US';

const TTL_MS = 60_000;
const TIMEOUT_MS = 3_000;
const AUDIENCE = 'ki-cl-subgraphs';
const I18N_URL = process.env.I18N_URL?.replace(/\/$/, '');

const storage = new AsyncLocalStorage<string[]>();
const answers = new Map<string, { value: unknown; at: number }>();
let auth: GoogleAuth | undefined;

async function ask<T>(path: string, headers: Record<string, string> = {}): Promise<T | undefined> {
  if (!I18N_URL) {
    return undefined;
  }

  const key = `${path}|${JSON.stringify(headers)}`;
  const kept = answers.get(key);

  if (kept && Date.now() - kept.at < TTL_MS) {
    return kept.value as T;
  }

  try {
    if (I18N_URL.startsWith('https://')) {
      auth ??= new GoogleAuth();
      const client = await auth.getIdTokenClient(AUDIENCE);

      headers = { ...headers, 'X-Serverless-Authorization': `Bearer ${await client.idTokenProvider.fetchIdToken(AUDIENCE)}` };
    }

    const response = await fetch(`${I18N_URL}${path}`, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });

    if (!response.ok) {
      throw new Error(`Ki.CL-i18n answered ${response.status}`);
    }

    const value = (await response.json()) as T;

    answers.set(key, { value, at: Date.now() });
    return value;
  } catch (error) {
    console.warn('[Languages] Ki.CL-i18n did not answer:', error instanceof Error ? error.message : error);
    return undefined;
  }
}

/** Every language the site is translated into, complete or not; none when Ki.CL-i18n can't answer. */
export async function localeTags(): Promise<string[]> {
  return (await ask<{ locales: string[] }>('/internal/locales'))?.locales ?? [];
}

/** The languages a visitor's Accept-Language header means, best first, `en-US` last. */
export async function languagesFor(header: string | undefined): Promise<string[]> {
  if (!header) {
    return [SOURCE];
  }

  return (await ask<{ acceptLanguages: string[] }>('/internal/accept-language', { 'Accept-Language': header }))?.acceptLanguages ?? [SOURCE];
}

export function currentAcceptLanguages(): string[] {
  return storage.getStore() ?? [SOURCE];
}

export function withAcceptLanguages<T>(languages: string[], run: () => T): T {
  return storage.run(languages, run);
}

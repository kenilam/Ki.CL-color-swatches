import * as v from 'valibot';

import { runProviderFailover, UnusableReplyError } from 'server/AI/failover.js';
import { buildTextChatProviders } from 'server/AI/text/index.js';
import { currentAcceptLanguages, localeTags, SOURCE } from 'server/language.js';
import { parseModelJson } from 'server/helpers/parseModelJson.js';
import type { ColorSwatchResult } from './result.js';

const ENGLISH = new Intl.Locale(SOURCE).language;

const isEnglish = (language: string) => new Intl.Locale(language).language === ENGLISH;

const NamesSchema = v.record(v.string(), v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(60)));

// Translated once while it's made: a picked color is shared, and asking per read would put a model call behind every list.
export async function translateNames(name: string): Promise<Record<string, string>> {
  const languages = (await localeTags()).filter((language) => !isEnglish(language));

  if (!languages.length) {
    return {};
  }

  const providers = buildTextChatProviders({
    system: [
      'You translate the name of a color, as a paint chart prints it, into each language listed by its',
      'BCP 47 tag. Write it the way a paint maker in that language would name the color: short and',
      'natural, not word for word. Reply with ONLY valid JSON: an object with each tag as a key and the',
      'name as its value.',
    ].join(' '),
    user: `${name}\n${languages.join(', ')}`,
    // Reasoning tokens come out of the same budget before the JSON starts.
    maxTokens: 4_096,
    temperature: 0.2,
  });

  return runProviderFailover(
    providers.map((provider) => ({
      ...provider,
      run: async () => {
        const parsed = v.safeParse(NamesSchema, parseModelJson(await provider.run()));

        if (!parsed.success) {
          throw new UnusableReplyError(`The names of "${name}" could not be read`);
        }

        return Object.fromEntries(languages.flatMap((language) => {
          const translated = parsed.output[language];
          return translated ? [[language, translated]] : [];
        }));
      },
    })),
    'translation',
  );
}

export function nameFor({ name, names }: ColorSwatchResult): string | null {
  const [language = SOURCE] = currentAcceptLanguages();

  if (!name || isEnglish(language)) {
    return name;
  }

  return names[language] ?? name;
}

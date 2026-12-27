import { builtInFailureMessages, builtInMessages, builtInModuleMessages, builtInWebMessages } from '@tensorpass/aiconnect-react';
import { describe, expect, it } from 'vitest';
import { failureMessages, moduleMessages, pickerMessages, webMessages } from '../../src/ai/messages.pt-BR.ts';

// Flattens a message set into [path, text] pairs, calling the functions that build a text.
function leaves(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') return [[path, (value as (browser: string) => string)('Chrome')]];
  return Object.entries(value as object).flatMap(([key, child]) => leaves(child, `${path}.${key}`));
}

const placeholders = (text: string) => (text.match(/\{[a-z]+\}/g) ?? []).sort();

describe.each([
  ['picker', builtInMessages.en, pickerMessages],
  ['module', builtInModuleMessages.en, moduleMessages],
  ['web', builtInWebMessages.en, webMessages],
  ['failure', builtInFailureMessages.en, failureMessages],
])('%s messages in Portuguese', (_name, english, portuguese) => {
  const translated = new Map(leaves(portuguese));

  it('translates every key of the built in set', () => {
    for (const [path] of leaves(english)) {
      expect(translated.has(path), path).toBe(true);
    }
  });

  it('leaves no English text behind', () => {
    for (const [path, text] of leaves(english)) {
      if (path.endsWith('.dir') || text === '') continue;
      expect(translated.get(path), path).not.toBe(text);
    }
  });

  it('keeps every placeholder', () => {
    for (const [path, text] of leaves(english)) {
      expect(placeholders(translated.get(path) ?? ''), path).toEqual(placeholders(text));
    }
  });
});

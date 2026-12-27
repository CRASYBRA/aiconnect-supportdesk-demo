import type { ConnectionState } from '@tensorpass/aiconnect';
import type { ToolActivity } from '@tensorpass/aiconnect-react';
import { describe, expect, it } from 'vitest';
import { summarizeConnection } from '../../src/ai/connectionSummary.ts';
import { sourcesFromTools } from '../../src/ai/sources.ts';

const session = {} as never;

describe('summarizeConnection', () => {
  it.each<[string, ConnectionState, string, string]>([
    ['checking', { status: 'checking' }, 'info', 'Procurando'],
    ['connecting', { status: 'connecting' }, 'info', 'aprovação'],
    ['signing in', { status: 'signingIn', account: 'openrouter' }, 'info', 'OpenRouter'],
    ['wallet connected', { status: 'connected', providerName: 'Claude', model: 'm-1', session }, 'ok', 'modelo m-1'],
    ['wallet without model', { status: 'connected', providerName: 'Auto', session }, 'ok', 'AI Wallet'],
    ['web account', { status: 'connected', providerName: 'OpenRouter', account: 'openrouter', session }, 'ok', 'neste navegador'],
    ['disconnected', { status: 'disconnected' }, 'info', 'aprove este site'],
    ['error', { status: 'error', message: 'boom' }, 'warn', 'Tente de novo'],
    ['no wallet', { status: 'noWallet' }, 'info', 'Conecte sua IA'],
    ['free answers', { status: 'noWallet', free: { session, left: 2 } }, 'info', 'Restam 2.'],
    ['free answers, unknown count', { status: 'noWallet', free: { session, left: null } }, 'info', 'sem conta'],
    ['free answers used', { status: 'noWallet', free: { left: 0, ended: 'free_used' } }, 'warn', 'Conecte sua IA'],
    [
      'sign in failed',
      { status: 'noWallet', signInFailure: { account: 'openrouter', reason: 'declined', message: 'x' } },
      'warn',
      'tentar de novo',
    ],
  ])('describes the state: %s', (_name, state, tone, words) => {
    const summary = summarizeConnection(state);
    expect(summary.tone).toBe(tone);
    expect(`${summary.title} ${summary.text}`).toContain(words);
  });
});

describe('sourcesFromTools', () => {
  const activity = (result: string | null): ToolActivity => ({ call: { id: '1', name: 'search_faq', arguments: {} }, result });

  it('names each article once, from searches and single reads', () => {
    const tools = [
      activity(JSON.stringify({ found: true, articles: [{ id: 'backup' }, { id: 'pc-lento' }] })),
      activity(JSON.stringify({ found: true, article: { id: 'backup' } })),
    ];
    expect(sourcesFromTools(tools).map((article) => article.id)).toEqual(['backup', 'pc-lento']);
  });

  it('ignores running calls, failures, unknown ids and other shapes', () => {
    const tools = [null, 'Tool failed', '[1]', '{"articles":"x"}', '{"article":{"id":"nao-existe"}}'].map(activity);
    expect(sourcesFromTools(tools)).toEqual([]);
  });
});

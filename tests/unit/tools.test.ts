import { describe, expect, it } from 'vitest';
import { faqTools } from '../../src/ai/tools.ts';

const call = async (name: string, args: Record<string, unknown>) => JSON.parse((await faqTools.callTool(name, args)) as string);

describe('faqTools', () => {
  it('declares the two read only tools', async () => {
    const names = (await faqTools.listTools()).map((tool) => tool.name);
    expect(names).toEqual(['search_faq', 'get_article']);
  });

  it('returns matching articles with their steps and links as whole fields', async () => {
    const result = await call('search_faq', { busca: 'instalar office' });
    expect(result.found).toBe(true);
    expect(result.articles[0].id).toBe('office-instalar');
    expect(result.articles[0].steps.length).toBeGreaterThan(2);
    expect(result.articles[0].links[0].url).toMatch(/^https:/);
  });

  it('says explicitly when the knowledge base has no answer', async () => {
    const result = await call('search_faq', { busca: 'receita de bolo' });
    expect(result).toEqual({ found: false, articles: [], note: expect.stringContaining('chamado') });
  });

  it('reads one article by id and reports an unknown id', async () => {
    expect((await call('get_article', { artigo: 'backup' })).article.id).toBe('backup');
    expect((await call('get_article', { artigo: 'nope' })).found).toBe(false);
  });

  // Seen on free answers (tensorpass/aiconnect#1729): the argument arrives behind a tag and a line break.
  it('reads an argument that arrives with a stray value tag', async () => {
    expect((await call('get_article', { artigo: '<value#d5b6c149>\nbackup' })).article.id).toBe('backup');
    const result = await call('search_faq', { busca: '<value#d5b6c149>\ninstalar office</value>' });
    expect(result.articles[0].id).toBe('office-instalar');
  });

  it.each([[undefined], [42], [{}]])('treats a non text query (%s) as no match', async (query) => {
    expect((await call('search_faq', { busca: query })).found).toBe(false);
  });

  it('rejects an unknown tool', async () => {
    await expect(faqTools.callTool('delete_everything', {})).rejects.toThrow('Unknown tool');
  });
});

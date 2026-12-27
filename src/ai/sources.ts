import type { ToolActivity } from '@tensorpass/aiconnect-react';
import { z } from '../zod.ts';
import { articleById, type Article } from '../faq/articles.ts';

const FOUND = z.object({ id: z.string() });
const TOOL_RESULT = z.object({ articles: z.array(FOUND).optional(), article: FOUND.optional() });

function idsIn(result: string | null): string[] {
  try {
    const parsed = TOOL_RESULT.safeParse(JSON.parse(result ?? ''));
    if (!parsed.success) return [];
    const { articles = [], article } = parsed.data;
    return [...articles, ...(article ? [article] : [])].map((item) => item.id);
  } catch {
    // A tool that failed answers with plain text, which names no article.
    return [];
  }
}

/** The knowledge base articles the model read for one answer. The titles come from the page, not from the model. */
export function sourcesFromTools(tools: ToolActivity[]): Article[] {
  const ids = new Set(tools.flatMap(({ result }) => idsIn(result)));
  return [...ids].flatMap((id) => articleById(id) ?? []);
}

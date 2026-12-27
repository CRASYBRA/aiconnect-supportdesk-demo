import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import { articleById, categoryLabel, type Article } from '../faq/articles.ts';
import { searchArticles } from '../faq/search.ts';

// The tools of the visitor's model: any object with listTools and callTool is a tool source (React
// quickstart, "Try it without a server"). Both only read the knowledge base bundled with the page.
// The chat shows each argument by its name, so the names are Portuguese words too.

const DEFINITIONS: ToolDefinition[] = [
  {
    name: 'search_faq',
    description:
      'Busca na base de conhecimento do suporte os artigos sobre o problema do cliente. Use sempre antes de responder uma pergunta técnica.',
    inputSchema: {
      type: 'object',
      properties: { busca: { type: 'string', description: 'O problema do cliente em poucas palavras, em português.' } },
      required: ['busca'],
    },
  },
  {
    name: 'get_article',
    description: 'Lê um artigo da base de conhecimento pelo identificador devolvido por search_faq.',
    inputSchema: {
      type: 'object',
      properties: { artigo: { type: 'string', description: 'Identificador do artigo, como "impressora-offline".' } },
      required: ['artigo'],
    },
  },
];

const NO_MATCH =
  'Nenhum artigo da base trata deste assunto. Diga isso ao cliente, não invente passos e oriente a abrir um chamado.';

function toResult({ id, category, title, symptoms, steps, caution, escalateWhen, links = [] }: Article) {
  return { id, category: categoryLabel(category), title, symptoms, steps, caution, escalateWhen, links };
}

// Some models on the free answers put a tag such as <value#d5b6c149> around an argument
// (tensorpass/aiconnect#1729), which would turn an article id into an unknown one.
const STRAY_TAG = /<\/?value[^>]{0,40}>/gi;

const text = (value: unknown) => (typeof value === 'string' ? value.replace(STRAY_TAG, ' ').trim().slice(0, 300) : '');

export const faqTools: ToolSource = {
  listTools: async () => DEFINITIONS,
  async callTool(name, args) {
    if (name === 'search_faq') {
      const articles = searchArticles(text(args.busca), 2).map((hit) => toResult(hit.article));
      return JSON.stringify(articles.length ? { found: true, articles } : { found: false, articles, note: NO_MATCH });
    }
    if (name === 'get_article') {
      const article = articleById(text(args.artigo));
      return JSON.stringify(article ? { found: true, article: toResult(article) } : { found: false, note: NO_MATCH });
    }
    throw new Error(`Unknown tool ${name}`);
  },
};

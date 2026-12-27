import { ARTICLES, type Article } from './articles.ts';

export interface SearchHit {
  article: Article;
  score: number;
}

// Words that say nothing about the problem.
const STOPWORDS = new Set(
  ('a o as os um uma uns umas de do da dos das em no na nos nas por para pra com sem e ou que se meu minha meus minhas seu sua ' +
    'eu ele ela isso este esta esse essa como quando onde qual quais fazer faco faz esta estou ta ser ter tem nao sim ja mais muito ' +
    'muita ao aos mas me te lhe foi sao era vou vai pode posso preciso quero ajuda problema agora sobre apos depois antes ' +
    'computador pc aparece aparecendo ficou fica dia hoje ontem').split(' '),
);

// A customer's word -> other words the articles use for it. Keys and values are normalized stems.
const SYNONYMS: Record<string, string[]> = {
  devagar: ['lent'], travando: ['lent', 'trav'], internet: ['wifi', 'rede'], rede: ['wifi'], boot: ['inici'],
  liga: ['inici'], ligar: ['inici'], excel: ['office'], word: ['office'], apagu: ['recuper'], exclui: ['recuper'],
  sumiu: ['recuper'], copia: ['backup'], golpista: ['golpe'],
};

const TITLE = 5;
const KEYWORD = 4;
const SYMPTOM = 2;
const STEP = 1;
// A single word found only in the steps is not enough to call an article an answer.
const MINIMUM_SCORE = 4;

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/wi[\s-]?fi/g, 'wifi')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// A short stem, so "imprimir", "imprime" and "impressora" meet: the first five letters of a long word.
const stem = (word: string) => (word.length > 5 ? word.slice(0, 5) : word);

function words(text: string): string[] {
  return normalize(text).split(' ').filter((word) => word.length > 1 && !STOPWORDS.has(word));
}

const stems = (texts: string[]) => new Set(words(texts.join(' ')).map(stem));

const INDEX = ARTICLES.map((article) => ({
  article,
  fields: [
    [TITLE, stems([article.title])],
    [KEYWORD, stems(article.keywords)],
    [SYMPTOM, stems(article.symptoms)],
    [STEP, stems(article.steps)],
  ] as const,
}));

function queryTerms(query: string): string[][] {
  return words(query).map((word) => {
    const root = stem(word);
    return [root, ...(SYNONYMS[word] ?? SYNONYMS[root] ?? []).map(stem)];
  });
}

/** The articles that answer a question, best first. Empty when the knowledge base has nothing on it. */
export function searchArticles(query: string, limit = 3): SearchHit[] {
  const terms = queryTerms(query);
  if (terms.length === 0) return [];
  return INDEX.map(({ article, fields }) => {
    // Each word of the question counts once, in the strongest field that holds it or one of its synonyms.
    const score = terms.reduce((total, alternatives) => {
      const best = fields.find(([, set]) => alternatives.some((term) => set.has(term)));
      return total + (best ? best[0] : 0);
    }, 0);
    return { article, score };
  })
    .filter((hit) => hit.score >= MINIMUM_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

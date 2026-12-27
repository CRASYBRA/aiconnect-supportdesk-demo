import { describe, expect, it } from 'vitest';
import { ARTICLES, CATEGORIES } from '../../src/faq/articles.ts';
import { normalize, searchArticles } from '../../src/faq/search.ts';

const firstId = (query: string) => searchArticles(query)[0]?.article.id;

describe('normalize', () => {
  it('removes accents, case and punctuation', () => {
    expect(normalize('Não IMPRIME, e agora?')).toBe('nao imprime e agora');
  });
});

describe('searchArticles', () => {
  it.each([
    ['meu windows não inicia', 'windows-nao-inicia'],
    ['tela azul com código de erro', 'tela-azul'],
    ['impressora aparece offline', 'impressora-offline'],
    ['documento preso na fila de impressao', 'fila-impressao-travada'],
    ['computador muito lento', 'pc-lento'],
    ['como instalar o anydesk para suporte remoto', 'acesso-remoto'],
    ['ligaram do banco pedindo para instalar anydesk', 'golpe-acesso-remoto'],
    ['wifi conectado mas sem internet', 'wifi-sem-internet'],
    ['sinal do wi-fi fraco e caindo', 'wifi-fraco'],
    ['instalar o office 365 no computador novo', 'office-instalar'],
    ['word diz produto não licenciado', 'office-ativacao'],
    ['como fazer backup dos meus arquivos', 'backup'],
    ['apaguei um arquivo sem querer', 'recuperar-arquivos'],
  ])('finds the article for "%s"', (query, id) => {
    expect(firstId(query)).toBe(id);
  });

  it('returns nothing for an unrelated question', () => {
    expect(searchArticles('receita de bolo de cenoura')).toEqual([]);
  });

  it('returns nothing for a blank or stopword-only question', () => {
    expect(searchArticles('   ')).toEqual([]);
    expect(searchArticles('o que é de um para com')).toEqual([]);
  });

  it('limits the number of results', () => {
    expect(searchArticles('computador windows internet impressora', 2)).toHaveLength(2);
  });
});

describe('knowledge base', () => {
  it('covers every case of the brief with a unique id and complete fields', () => {
    const ids = ARTICLES.map((article) => article.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const category of CATEGORIES) {
      expect(ARTICLES.some((article) => article.category === category.id), category.id).toBe(true);
    }
    for (const article of ARTICLES) {
      expect(article.title.length).toBeGreaterThan(5);
      expect(article.steps.length).toBeGreaterThanOrEqual(3);
      expect(article.escalateWhen.length).toBeGreaterThan(10);
      for (const link of article.links ?? []) {
        expect(link.url).toMatch(/^https:\/\/([a-z0-9-]+\.)*(microsoft\.com|office\.com|anydesk\.com|teamviewer\.com)\//);
      }
    }
  });
});

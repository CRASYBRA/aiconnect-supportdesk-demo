import { useImperativeHandle, useState, type Ref } from 'react';
import { flushSync } from 'react-dom';
import type { TicketPrefill } from '../tickets/validation.ts';
import { ARTICLES, CATEGORIES, categoryLabel, type Article, type CategoryId } from './articles.ts';
import { searchArticles } from './search.ts';

export interface FaqHandle {
  /** Opens one article and takes the reader to it. */
  show: (id: string) => void;
}

type Filter = CategoryId | 'todas';

interface ItemProps {
  article: Article;
  onOpenTicket: (prefill: TicketPrefill) => void;
}

function ArticleItem({ article, onOpenTicket }: ItemProps) {
  return (
    <details id={`artigo-${article.id}`} className="article">
      <summary>
        <span className="tag">{categoryLabel(article.category)}</span>
        <span className="article-title">{article.title}</span>
      </summary>
      <div className="article-body">
        <h3>Sintomas</h3>
        <ul>
          {article.symptoms.map((symptom) => (
            <li key={symptom}>{symptom}</li>
          ))}
        </ul>
        <h3>Passo a passo</h3>
        <ol>
          {article.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {article.caution ? (
          <p className="caution">
            <strong>Atenção:</strong> {article.caution}
          </p>
        ) : null}
        {article.links ? (
          <ul className="links">
            {article.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="escalation">
          <p>
            <strong>Ainda precisa de ajuda?</strong> Chame um técnico se: {article.escalateWhen}
          </p>
          <button
            type="button"
            className="button button-small"
            onClick={() => onOpenTicket({ category: article.category, description: `${article.title}. ` })}
          >
            Abrir chamado
          </button>
        </div>
      </div>
    </details>
  );
}

interface Props {
  ref?: Ref<FaqHandle>;
  onOpenTicket: (prefill: TicketPrefill) => void;
}

export function FaqSection({ ref, onOpenTicket }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('todas');
  const found = query.trim() ? searchArticles(query, ARTICLES.length).map((hit) => hit.article) : ARTICLES;
  const visible = found.filter((article) => filter === 'todas' || article.category === filter);

  const clear = () => {
    setQuery('');
    setFilter('todas');
  };

  useImperativeHandle(ref, () => ({
    show(id) {
      // The article may be filtered out: draw the whole list before looking for it.
      flushSync(clear);
      const element = document.getElementById(`artigo-${id}`);
      if (!(element instanceof HTMLDetailsElement)) return;
      element.open = true;
      element.scrollIntoView({ block: 'start' });
      element.querySelector('summary')?.focus({ preventScroll: true });
    },
  }));

  return (
    <section id="base" className="section" aria-labelledby="base-titulo">
      <header className="section-header">
        <p className="eyebrow">Base de ajuda</p>
        <h2 id="base-titulo">Resolva você mesmo</h2>
        <p>Passo a passo dos problemas que mais chegam a um suporte. O assistente responde a partir destes mesmos textos.</p>
      </header>

      <div className="faq-tools">
        <label htmlFor="filtro">Pesquisar na base</label>
        <input
          id="filtro"
          type="search"
          value={query}
          maxLength={200}
          placeholder="Ex.: ativar Office"
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="chips" role="group" aria-label="Filtrar por categoria">
          {[{ id: 'todas' as const, label: 'Todas' }, ...CATEGORIES].map((category) => (
            <button
              key={category.id}
              type="button"
              className="chip"
              aria-pressed={filter === category.id}
              onClick={() => setFilter(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <p className="hint" role="status">
        {visible.length === 1 ? '1 artigo' : `${visible.length} artigos`}
      </p>

      {visible.length === 0 ? (
        <div className="empty card">
          <p>Nenhum artigo encontrado com esse filtro.</p>
          <button type="button" className="button button-ghost" onClick={clear}>
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="articles">
          {visible.map((article) => (
            <ArticleItem key={article.id} article={article} onOpenTicket={onOpenTicket} />
          ))}
        </div>
      )}
    </section>
  );
}

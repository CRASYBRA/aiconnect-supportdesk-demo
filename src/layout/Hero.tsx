import { useState, type FormEvent } from 'react';
import { searchArticles } from '../faq/search.ts';

const COMMON = [
  { id: 'windows-nao-inicia', label: 'Windows não inicia' },
  { id: 'impressora-offline', label: 'Impressora offline' },
  { id: 'pc-lento', label: 'PC lento' },
  { id: 'wifi-sem-internet', label: 'Wi-Fi sem internet' },
  { id: 'golpe-acesso-remoto', label: 'Pediram AnyDesk por telefone' },
];

interface Props {
  onAsk: (question: string) => void;
  onShowArticle: (id: string) => void;
}

export function Hero({ onAsk, onShowArticle }: Props) {
  const [query, setQuery] = useState('');
  const [missing, setMissing] = useState(false);
  const question = query.trim();
  const hits = searchArticles(question);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!question) {
      setMissing(true);
      return;
    }
    onAsk(question);
  };

  return (
    <section className="hero" aria-labelledby="inicio-titulo">
      <div className="hero-copy">
        <p className="eyebrow">Suporte de informática para casa e pequenas empresas</p>
        <h1 id="inicio-titulo">
          Seu computador parou? <em>A gente resolve junto.</em>
        </h1>
        <p className="lead">
          Encontre o passo a passo, pergunte à IA ou abra um chamado para um técnico. Comece contando o que aconteceu.
        </p>

        <form className="search" role="search" onSubmit={submit} noValidate>
          <label htmlFor="busca">Qual é o problema?</label>
          <div className="search-row">
            <input
              id="busca"
              type="search"
              value={query}
              maxLength={1000}
              placeholder="Ex.: a impressora aparece offline"
              aria-invalid={missing}
              aria-describedby={missing ? 'busca-erro' : 'busca-dica'}
              onChange={(event) => {
                setQuery(event.target.value);
                setMissing(false);
              }}
            />
            <button type="submit" className="button">
              Perguntar à IA
            </button>
          </div>
          {missing ? (
            <p id="busca-erro" className="field-error" role="alert">
              Escreva o problema antes de perguntar.
            </p>
          ) : (
            <p id="busca-dica" className="hint">
              Os artigos aparecem enquanto você digita, sem precisar de IA.
            </p>
          )}
        </form>

        <div aria-live="polite">
          {hits.length > 0 ? (
            <ul className="hits" aria-label="Artigos encontrados">
              {hits.map(({ article }) => (
                <li key={article.id}>
                  <button type="button" onClick={() => onShowArticle(article.id)}>
                    <span>{article.title}</span>
                    <span aria-hidden="true">Ver passos →</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : question.length > 3 ? (
            <p className="empty-note">Nenhum artigo com essas palavras. Tente perguntar à IA ou abra um chamado.</p>
          ) : null}
        </div>
      </div>

      <div className="triage card">
        <h2>Problemas mais comuns</h2>
        <ul>
          {COMMON.map((item, index) => (
            <li key={item.id}>
              <button type="button" onClick={() => onShowArticle(item.id)}>
                <span className="triage-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="fine-print">
          Ligaram pedindo acesso ao seu computador? <strong>Desligue.</strong> Depois veja o que fazer.
        </p>
      </div>
    </section>
  );
}

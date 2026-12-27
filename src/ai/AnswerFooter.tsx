import type { ChatTurn } from '@tensorpass/aiconnect-react';
import { SUPPORT_WHATSAPP } from '../config.ts';
import type { TicketPrefill } from '../tickets/validation.ts';
import { whatsappLink } from '../tickets/storage.ts';
import { sourcesFromTools } from './sources.ts';

interface Props {
  turn: ChatTurn;
  onOpenTicket: (prefill: TicketPrefill) => void;
  onShowArticle: (id: string) => void;
}

/**
 * What ends every turn of the chat. The page draws it, not the model, so no answer can leave out the way to a person.
 */
export function AnswerFooter({ turn, onOpenTicket, onShowArticle }: Props) {
  // Nothing to close yet while the model is still thinking or reading the knowledge base.
  if (!turn.answer && !turn.blocked && !turn.stopped && !turn.failed) return null;

  const sources = sourcesFromTools(turn.tools);
  const whatsapp = whatsappLink(SUPPORT_WHATSAPP, `Preciso de ajuda: ${turn.question}`);

  return (
    <div className="answer-footer">
      {turn.answer && !turn.blocked ? (
        sources.length > 0 ? (
          <div className="answer-sources">
            <span>Artigos consultados:</span>
            {sources.map((article) => (
              <button key={article.id} type="button" className="link-button" onClick={() => onShowArticle(article.id)}>
                {article.title}
              </button>
            ))}
          </div>
        ) : (
          <p className="answer-unsourced">
            Nenhum artigo da nossa base foi consultado. Confirme com um técnico antes de mexer no computador.
          </p>
        )
      ) : null}
      <div className="escalation">
        <p>
          <strong>Ainda precisa de ajuda?</strong> Um técnico continua a partir daqui.
        </p>
        <div className="escalation-actions">
          <button
            type="button"
            className="button button-small"
            onClick={() => onOpenTicket({ description: turn.question, category: sources[0]?.category })}
          >
            Abrir chamado
          </button>
          {whatsapp ? (
            <a className="button button-small button-ghost" href={whatsapp} target="_blank" rel="noopener noreferrer">
              Falar no WhatsApp
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

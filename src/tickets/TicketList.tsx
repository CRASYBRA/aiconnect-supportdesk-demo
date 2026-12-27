import { useState } from 'react';
import { CopyButton } from './CopyButton.tsx';
import { labelOf, ticketSummary, type Ticket } from './storage.ts';
import { TICKET_CATEGORIES, URGENCIES } from './validation.ts';

const DATE = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : DATE.format(date);
}

interface Props {
  tickets: Ticket[];
  onDelete: (id: string) => void;
}

export function TicketList({ tickets, onDelete }: Props) {
  // Deleting takes a second click on the same button, so one stray click loses nothing.
  const [asked, setAsked] = useState<string | null>(null);

  if (tickets.length === 0) {
    return <p className="empty-note">Nenhum chamado salvo neste navegador.</p>;
  }

  return (
    <ul className="tickets">
      {tickets.map((ticket) => (
        <li key={ticket.id}>
          <div className="ticket-head">
            <strong>{ticket.protocol}</strong>
            <span className="tag">{labelOf(TICKET_CATEGORIES, ticket.category)}</span>
          </div>
          <p className="ticket-meta">
            {formatDate(ticket.createdAt)} · {labelOf(URGENCIES, ticket.urgency)}
          </p>
          <p className="ticket-text">{ticket.description}</p>
          <div className="ticket-actions">
            <CopyButton text={ticketSummary(ticket)} label="Copiar" />
            <button
              type="button"
              className="button button-small button-ghost button-danger"
              aria-label={`${asked === ticket.id ? 'Confirmar exclusão do' : 'Excluir'} chamado ${ticket.protocol}`}
              onClick={() => {
                if (asked !== ticket.id) {
                  setAsked(ticket.id);
                  return;
                }
                setAsked(null);
                onDelete(ticket.id);
              }}
              onBlur={() => setAsked(null)}
            >
              {asked === ticket.id ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

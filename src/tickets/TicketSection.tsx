import { useRef, useState, type Ref } from 'react';
import { deleteTicket, loadTickets } from './storage.ts';
import { TicketForm, type TicketFormHandle } from './TicketForm.tsx';
import { TicketList } from './TicketList.tsx';

export function TicketSection({ formRef }: { formRef: Ref<TicketFormHandle> }) {
  const [tickets, setTickets] = useState(() => loadTickets());
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const refresh = () => setTickets(loadTickets());

  const remove = (id: string) => {
    const result = deleteTicket(id);
    setFailed(!result.ok);
    refresh();
    // The button that had the focus is gone: keep a keyboard visitor in the list.
    heading.current?.focus();
  };

  return (
    <section id="chamado" className="section" aria-labelledby="chamado-titulo">
      <header className="section-header">
        <p className="eyebrow">Fale com um técnico</p>
        <h2 id="chamado-titulo">Abrir chamado</h2>
        <p>
          Esta é uma demonstração: o chamado fica salvo <strong>só no seu navegador</strong> e nada é enviado a um
          servidor.
        </p>
      </header>
      <div className="ticket-grid">
        <TicketForm ref={formRef} onSaved={refresh} />
        <div className="card ticket-history">
          <h3 ref={heading} tabIndex={-1}>
            Seus chamados neste navegador
          </h3>
          {failed ? (
            <p className="field-error" role="alert">
              Não foi possível excluir: o navegador bloqueou o armazenamento.
            </p>
          ) : null}
          <TicketList tickets={tickets} onDelete={remove} />
        </div>
      </div>
    </section>
  );
}

import { AiChatInline, type AiModuleHandle } from '@tensorpass/aiconnect-react';
import type { Ref } from 'react';
import { SITE_KEY } from '../config.ts';
import type { TicketPrefill } from '../tickets/validation.ts';
import { AnswerFooter } from './AnswerFooter.tsx';
import { ConnectionPanel } from './ConnectionPanel.tsx';
import { GUARDS } from './guards.ts';
import { SUGGESTIONS, SYSTEM_PROMPT, TOOL_LABELS } from './systemPrompt.ts';
import { faqTools } from './tools.ts';

interface Props {
  chatRef: Ref<AiModuleHandle>;
  onOpenTicket: (prefill: TicketPrefill) => void;
  onShowArticle: (id: string) => void;
}

export function AssistantSection({ chatRef, onOpenTicket, onShowArticle }: Props) {
  return (
    <section id="assistente" className="section" aria-labelledby="assistente-titulo">
      <header className="section-header">
        <p className="eyebrow">Atendimento inicial</p>
        <h2 id="assistente-titulo">Assistente SupportDesk</h2>
        <p>Ele consulta a nossa base de ajuda e responde com a IA que você escolher.</p>
      </header>
      <div className="assistant-grid">
        <AiChatInline
          ref={chatRef}
          className="assistant-chat"
          system={SYSTEM_PROMPT}
          tools={faqTools}
          guards={GUARDS}
          title="Assistente SupportDesk"
          intro="Qual é o problema?"
          placeholder="Ex.: minha impressora não imprime"
          suggestions={SUGGESTIONS}
          toolLabels={TOOL_LABELS}
          renderToolResults={(turn) => (
            <AnswerFooter turn={turn} onOpenTicket={onOpenTicket} onShowArticle={onShowArticle} />
          )}
          footer={
            <p className="chat-note">
              Não envie senhas, CPF ou dados de banco. A IA pode errar.
              {SITE_KEY ? ' Respostas grátis vão para modelos cujos provedores podem usar o texto em treinamento.' : ''}
            </p>
          }
        />
        <ConnectionPanel />
      </div>
    </section>
  );
}

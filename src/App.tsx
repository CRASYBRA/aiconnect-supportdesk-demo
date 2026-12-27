import type { AiModuleHandle } from '@tensorpass/aiconnect-react';
import { useRef } from 'react';
import { AssistantSection } from './ai/AssistantSection.tsx';
import { FaqSection, type FaqHandle } from './faq/FaqSection.tsx';
import { Footer } from './layout/Footer.tsx';
import { Header } from './layout/Header.tsx';
import { Hero } from './layout/Hero.tsx';
import { PlansSection } from './plans/PlansSection.tsx';
import { StatusSection } from './status/StatusSection.tsx';
import type { TicketFormHandle } from './tickets/TicketForm.tsx';
import { TicketSection } from './tickets/TicketSection.tsx';
import type { TicketPrefill } from './tickets/validation.ts';

export function App() {
  const chat = useRef<AiModuleHandle>(null);
  const faq = useRef<FaqHandle>(null);
  const ticketForm = useRef<TicketFormHandle>(null);

  const ask = (question: string) => {
    document.getElementById('assistente')?.scrollIntoView({ block: 'start' });
    chat.current?.ask(question);
  };
  const showArticle = (id: string) => faq.current?.show(id);
  const openTicket = (prefill: TicketPrefill) => ticketForm.current?.prefill(prefill);

  return (
    <>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Hero onAsk={ask} onShowArticle={showArticle} />
        <AssistantSection chatRef={chat} onOpenTicket={openTicket} onShowArticle={showArticle} />
        <FaqSection ref={faq} onOpenTicket={openTicket} />
        <TicketSection formRef={ticketForm} />
        <StatusSection />
        <PlansSection onOpenTicket={openTicket} />
      </main>
      <Footer />
    </>
  );
}

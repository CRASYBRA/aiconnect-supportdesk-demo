import type { ChatTurn } from '@tensorpass/aiconnect-react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AnswerFooter } from '../../src/ai/AnswerFooter.tsx';
import { Footer } from '../../src/layout/Footer.tsx';
import { TicketForm } from '../../src/tickets/TicketForm.tsx';

// The page as a shop would set it up: with its site key and its real WhatsApp.
vi.mock('../../src/config.ts', () => ({
  SITE_KEY: 'tpk_test',
  SUPPORT_WHATSAPP: '5511987654321',
  REPOSITORY_URL: 'https://example.com/repo',
}));

const turn = (patch: Partial<ChatTurn>): ChatTurn => ({ question: 'Sem internet', answer: '', tools: [], ...patch });
const show = (value: ChatTurn) => render(<AnswerFooter turn={value} onOpenTicket={vi.fn()} onShowArticle={vi.fn()} />);

describe('AnswerFooter', () => {
  it('shows nothing while the model has not written yet', () => {
    expect(show(turn({})).container).toBeEmptyDOMElement();
  });

  it.each<Partial<ChatTurn>>([{ blocked: 'question' }, { stopped: true }, { failed: true }])(
    'offers a person when the answer did not happen (%o)',
    (patch) => {
      show(turn(patch));
      expect(screen.getByText('Ainda precisa de ajuda?')).toBeInTheDocument();
      expect(screen.queryByText(/Nenhum artigo/)).not.toBeInTheDocument();
    },
  );

  it('links to the WhatsApp of the shop with the question', () => {
    show(turn({ answer: 'Reinicie o modem.' }));
    expect(screen.getByRole('link', { name: 'Falar no WhatsApp' })).toHaveAttribute(
      'href',
      `https://wa.me/5511987654321?text=${encodeURIComponent('Preciso de ajuda: Sem internet')}`,
    );
  });
});

describe('Footer with a site key', () => {
  it('says what TensorPass hears about', () => {
    render(<Footer />);
    expect(screen.getByText(/O TensorPass é avisado quando esta página carrega/)).toBeInTheDocument();
  });
});

describe('TicketForm with a WhatsApp number', () => {
  it('says the ticket has not reached the shop yet and offers to send it', async () => {
    const user = userEvent.setup();
    const saved = vi.fn();
    render(<TicketForm onSaved={saved} />);
    await user.type(screen.getByLabelText('Seu nome'), 'Maria Souza');
    await user.type(screen.getByLabelText('WhatsApp'), '11987654321');
    await user.selectOptions(screen.getByLabelText('Categoria'), 'rede');
    await user.type(screen.getByLabelText('Descreva o problema'), 'Sem internet no escritório.');
    await user.click(screen.getByRole('button', { name: 'Salvar chamado' }));

    expect(screen.getByText(/ainda não chegou à loja/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Enviar pelo WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/5511987654321?text='),
    );
    expect(saved).toHaveBeenCalledOnce();
  });
});

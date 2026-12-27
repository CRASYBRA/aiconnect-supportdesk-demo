import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { failureMessages, moduleMessages, pickerMessages, webMessages } from '../../src/ai/messages.pt-BR.ts';
import { App } from '../../src/App.tsx';

interface WalletOptions {
  refuseDisconnect?: boolean;
}

// The page with a stand-in wallet: it answers one question after searching the knowledge base.
function installWallet({ refuseDisconnect = false }: WalletOptions = {}) {
  const link = { connected: true, providerName: 'Carteira de teste' };
  let calls = 0;
  const answer = (content: string, toolCalls?: object[]) => ({
    message: { role: 'assistant', content, ...(toolCalls ? { toolCalls } : {}) },
    finishReason: toolCalls ? 'toolCalls' : 'stop',
    model: 'modelo',
  });
  Object.assign(window, {
    aiwallet: {
      isAIWallet: true,
      name: 'AI Wallet',
      host: 'extension',
      onLink: () => () => undefined,
      async request(method: string, _params: unknown, onEvent?: (event: object) => void) {
        if (method === 'status') return link;
        if (method === 'disconnect') {
          if (refuseDisconnect) throw new Error('The wallet is locked');
          return { connected: false };
        }
        if (method !== 'chat') return link;
        calls += 1;
        if (calls === 1) return answer('', [{ id: 'a', name: 'search_faq', arguments: { busca: 'impressora offline' } }]);
        onEvent?.({ kind: 'text', delta: 'Confira os cabos.' });
        return answer('Confira os cabos.');
      },
    },
  });
}

function renderApp() {
  const user = userEvent.setup();
  render(
    <AiConnectProvider
      client={new AiConnect()}
      locale="en"
      messages={pickerMessages}
      moduleMessages={moduleMessages}
      webMessages={webMessages}
      failureMessages={failureMessages}
    >
      <App />
    </AiConnectProvider>,
  );
  return user;
}

const region = (name: string) => within(screen.getByRole('region', { name }));
const tickets = () => region('Abrir chamado');
const panel = () => within(screen.getByRole('complementary', { name: 'Sua IA' }));

async function fillTicket(user: ReturnType<typeof userEvent.setup>) {
  await user.type(tickets().getByLabelText('Seu nome'), 'Maria Souza');
  await user.type(tickets().getByLabelText('WhatsApp'), '11987654321');
  await user.selectOptions(tickets().getByLabelText('Categoria'), 'rede');
  await user.type(tickets().getByLabelText('Descreva o problema'), 'Sem internet no escritório.');
}

afterEach(() => {
  delete (window as { aiwallet?: unknown }).aiwallet;
  vi.restoreAllMocks();
});

describe('search and knowledge base', () => {
  it('lists articles while the visitor types and opens the chosen one', async () => {
    const user = renderApp();
    await user.type(screen.getByLabelText('Qual é o problema?'), 'impressora offline');
    const hits = screen.getByRole('list', { name: 'Artigos encontrados' });
    await user.click(within(hits).getByRole('button', { name: /Impressora aparece offline/ }));

    expect(document.getElementById('artigo-impressora-offline')).toHaveAttribute('open');
  });

  it('opens an article from the common problems list', async () => {
    const user = renderApp();
    const common = screen.getByRole('heading', { name: 'Problemas mais comuns' }).parentElement!;
    await user.click(within(common).getByRole('button', { name: 'PC lento' }));

    expect(document.getElementById('artigo-pc-lento')).toHaveAttribute('open');
  });

  it('asks for a question, and says when no article matches', async () => {
    const user = renderApp();
    await user.click(screen.getByRole('button', { name: 'Perguntar à IA' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Escreva o problema');

    await user.type(screen.getByLabelText('Qual é o problema?'), 'bitcoin');
    expect(screen.getByText(/Nenhum artigo com essas palavras/)).toBeInTheDocument();
  });

  it('filters by category and text, and clears the filters', async () => {
    const user = renderApp();
    const base = region('Resolva você mesmo');
    await user.click(base.getByRole('button', { name: 'Backup e arquivos' }));
    expect(base.getByRole('status')).toHaveTextContent('2 artigos');

    await user.type(base.getByLabelText('Pesquisar na base'), 'apaguei');
    expect(base.getByRole('status')).toHaveTextContent('1 artigo');

    await user.clear(base.getByLabelText('Pesquisar na base'));
    await user.type(base.getByLabelText('Pesquisar na base'), 'bitcoin');
    await user.click(base.getByRole('button', { name: 'Limpar filtros' }));
    expect(base.getByRole('status')).toHaveTextContent('13 artigos');
  });

  it('carries an article to the ticket form', async () => {
    const user = renderApp();
    const article = document.getElementById('artigo-backup')!;
    await user.click(within(article).getByText('Fazer backup dos arquivos'));
    await user.click(within(article).getByRole('button', { name: 'Abrir chamado' }));

    expect(tickets().getByLabelText('Categoria')).toHaveValue('backup');
    expect(tickets().getByLabelText('Descreva o problema')).toHaveValue('Fazer backup dos arquivos. ');
  });
});

describe('tickets', () => {
  it('shows every error and focuses the first field', async () => {
    const user = renderApp();
    await user.click(tickets().getByRole('button', { name: 'Salvar chamado' }));

    expect(tickets().getByRole('alert')).toHaveTextContent('Faltam corrigir 4 campos.');
    expect(tickets().getByLabelText('Seu nome')).toHaveFocus();

    await user.type(tickets().getByLabelText('Seu nome'), 'Maria');
    await user.type(tickets().getByLabelText('WhatsApp'), '11987654321');
    await user.selectOptions(tickets().getByLabelText('Categoria'), 'rede');
    expect(tickets().getByRole('alert')).toHaveTextContent('Falta corrigir 1 campo.');
  });

  it('saves, copies and deletes with a second click', async () => {
    const user = renderApp();
    const copy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await fillTicket(user);
    await user.click(tickets().getByRole('button', { name: 'Salvar chamado' }));

    expect(tickets().getByText(/salvo neste navegador/)).toBeInTheDocument();
    expect(tickets().getByText(/Nada foi enviado/)).toBeInTheDocument();
    await user.click(tickets().getByRole('button', { name: 'Copiar resumo' }));
    expect(copy).toHaveBeenCalledWith(expect.stringContaining('WhatsApp: (11) 98765-4321'));
    expect(tickets().getByRole('button', { name: 'Copiado' })).toBeInTheDocument();

    const remove = tickets().getByRole('button', { name: /^Excluir chamado/ });
    await user.click(remove);
    await user.tab();
    expect(remove).toHaveTextContent('Excluir');
    await user.click(remove);
    await user.click(tickets().getByRole('button', { name: /^Confirmar exclusão/ }));
    expect(tickets().getByText('Nenhum chamado salvo neste navegador.')).toBeInTheDocument();
    expect(tickets().getByRole('heading', { name: 'Seus chamados neste navegador' })).toHaveFocus();
  });

  it('shows the text to select when the browser refuses to copy', async () => {
    const user = renderApp();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await fillTicket(user);
    await user.click(tickets().getByRole('button', { name: 'Salvar chamado' }));
    await user.click(tickets().getByRole('button', { name: 'Copiar resumo' }));

    const fallback = tickets().getByLabelText<HTMLTextAreaElement>(/não deixou copiar/);
    expect(fallback.value).toContain('Maria Souza');
    await user.click(fallback);
  });

  it('reports a full storage and keeps what was typed', async () => {
    const user = renderApp();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await fillTicket(user);
    await user.click(tickets().getByRole('button', { name: 'Salvar chamado' }));

    expect(tickets().getByRole('alert')).toHaveTextContent('armazenamento deste navegador está cheio');
    expect(tickets().getByLabelText('Seu nome')).toHaveValue('Maria Souza');
  });

  it('reports a delete the browser refused', async () => {
    const user = renderApp();
    await fillTicket(user);
    await user.click(tickets().getByRole('button', { name: 'Salvar chamado' }));
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await user.click(tickets().getByRole('button', { name: /^Excluir chamado/ }));
    await user.click(tickets().getByRole('button', { name: /^Confirmar exclusão/ }));

    expect(tickets().getByRole('alert')).toHaveTextContent('Não foi possível excluir');
  });

  it('opens with a plan named', async () => {
    const user = renderApp();
    await user.click(screen.getByRole('button', { name: 'Tenho interesse no plano Casa' }));

    expect(tickets().getByLabelText('Descreva o problema')).toHaveValue('Tenho interesse no plano Casa (valor de exemplo).');
    expect(tickets().getByLabelText('Seu nome')).toHaveFocus();
  });
});

describe('status', () => {
  it('follows the network and reports a blocked storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderApp();
    const status = region('Status');
    expect(status.getByText('Bloqueado')).toBeInTheDocument();
    expect(status.getByText('Conectada')).toBeInTheDocument();

    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event('offline')));
    expect(status.getByText('Sem conexão')).toBeInTheDocument();
    online.mockRestore();
  });
});

describe('assistant', () => {
  it('without a wallet, keeps the question and shows how to connect', async () => {
    const user = renderApp();
    await user.type(screen.getByLabelText('Qual é o problema?'), 'minha impressora');
    await user.click(screen.getByRole('button', { name: 'Perguntar à IA' }));

    const chat = within(screen.getByRole('log'));
    await waitFor(() => expect(chat.getByText('minha impressora')).toBeInTheDocument());
    await waitFor(() => expect(panel().getByRole('status')).toHaveTextContent('Nenhuma IA conectada'));
    await user.click(panel().getByRole('button', { name: 'Conectar sua IA' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('answers from the knowledge base and ends with the way to a person', async () => {
    installWallet();
    const user = renderApp();
    await waitFor(() => expect(panel().getByRole('status')).toHaveTextContent('IA conectada'));
    await user.type(screen.getByLabelText('Qual é o problema?'), 'minha impressora está offline');
    await user.click(screen.getByRole('button', { name: 'Perguntar à IA' }));

    const chat = within(screen.getByRole('log'));
    await waitFor(() => expect(chat.getByText('Confira os cabos.')).toBeInTheDocument());
    expect(chat.getByText('Ainda precisa de ajuda?')).toBeInTheDocument();
    expect(chat.getByText('Artigos consultados:')).toBeInTheDocument();
    await user.click(chat.getByRole('button', { name: 'Impressora aparece offline' }));
    expect(document.getElementById('artigo-impressora-offline')).toHaveAttribute('open');

    await user.click(chat.getByRole('button', { name: 'Abrir chamado' }));
    expect(tickets().getByLabelText('Categoria')).toHaveValue('impressora');
  });

  it('disconnects the wallet', async () => {
    installWallet();
    const user = renderApp();
    await user.click(await panel().findByRole('button', { name: 'Desconectar' }));

    expect(await panel().findByRole('button', { name: 'Conectar sua IA' })).toBeInTheDocument();
  });

  it('says when the wallet could not disconnect', async () => {
    installWallet({ refuseDisconnect: true });
    const user = renderApp();
    await user.click(await panel().findByRole('button', { name: 'Desconectar' }));

    expect(await panel().findByRole('alert')).toHaveTextContent('Não foi possível desconectar');
  });
});

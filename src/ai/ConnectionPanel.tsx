import { useAiConnect } from '@tensorpass/aiconnect-react';
import { useState } from 'react';
import { WALLET_LINKS } from '../config.ts';
import { ACCOUNT_NAMES, summarizeConnection } from './connectionSummary.ts';

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function ConnectionPanel() {
  const { state, client, openPicker } = useAiConnect();
  const [failed, setFailed] = useState(false);
  const summary = summarizeConnection(state);
  const signIns = client.webAccounts.map((account) => ACCOUNT_NAMES[account]).join(' ou ');

  const disconnect = async () => {
    setFailed(false);
    try {
      // A web account signs out; the wallet forgets that it approved this site.
      await (state.status === 'connected' && state.account ? client.signOut() : client.disconnect());
    } catch {
      setFailed(true);
    }
  };

  return (
    <aside className="connection card" aria-labelledby="conexao-titulo">
      <h3 id="conexao-titulo">Sua IA</h3>
      <div role="status">
        <p className={`pill pill-${summary.tone}`}>{summary.title}</p>
        <p>{summary.text}</p>
      </div>
      {state.status === 'connected' ? (
        <button type="button" className="button button-ghost" onClick={() => void disconnect()}>
          Desconectar
        </button>
      ) : (
        <button type="button" className="button" onClick={openPicker}>
          Conectar sua IA
        </button>
      )}
      {failed ? (
        <p role="alert" className="field-error">
          Não foi possível desconectar. Tente de novo.
        </p>
      ) : null}

      <h4>Use seu ChatGPT, Claude ou Gemini</h4>
      <ol className="steps">
        <li>
          No computador, instale a extensão AI Wallet: <ExternalLink href={WALLET_LINKS.chrome}>Chrome, Edge, Brave e Opera</ExternalLink>{' '}
          ou <ExternalLink href={WALLET_LINKS.firefox}>Firefox</ExternalLink>.
        </li>
        <li>Na extensão, conecte a conta que você já usa: ChatGPT, Claude ou Gemini.</li>
        <li>Volte aqui, clique em "Conectar sua IA" e aprove este site.</li>
      </ol>
      <p>
        No celular, use o app TensorPass: <ExternalLink href={WALLET_LINKS.ios}>iPhone e iPad</ExternalLink> ou{' '}
        <ExternalLink href={WALLET_LINKS.android}>Android</ExternalLink>.
      </p>
      {signIns ? (
        <p>
          Sem a carteira, a janela de conexão oferece login com {signIns}. Nesse caso vale o plano ou o crédito dessa conta,
          não a sua assinatura do ChatGPT, Claude ou Gemini.
        </p>
      ) : null}
      <p className="fine-print">
        Esta página não tem servidor de IA nem chave de provedor, e a loja não paga por resposta. Com a AI Wallet, o site
        não vê suas chaves. No login direto, a chave fica guardada neste navegador, ao alcance dos scripts do site.
      </p>
    </aside>
  );
}

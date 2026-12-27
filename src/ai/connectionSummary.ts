import type { ConnectionState, FreeAnswersState } from '@tensorpass/aiconnect';

export type Tone = 'ok' | 'info' | 'warn';

export interface ConnectionSummary {
  tone: Tone;
  title: string;
  text: string;
}

export const ACCOUNT_NAMES = { openrouter: 'OpenRouter', tensorpass: 'TensorPass' } as const;

function withoutWallet(free: FreeAnswersState | undefined): ConnectionSummary {
  if (free?.ended) {
    return {
      tone: 'warn',
      title: 'Respostas grátis indisponíveis',
      text: 'Conecte sua IA para continuar. A busca na base de ajuda funciona sem IA.',
    };
  }
  if (free) {
    const count = free.left === null ? '' : ` Restam ${free.left}.`;
    return {
      tone: 'info',
      title: 'Respostas grátis disponíveis',
      text: `Você pode perguntar sem conta.${count} Para usar o seu próprio plano, conecte sua IA.`,
    };
  }
  return {
    tone: 'info',
    title: 'Nenhuma IA conectada',
    text: 'Conecte sua IA para conversar com o assistente. A busca na base de ajuda funciona sem IA.',
  };
}

/** The connection in the visitor's words. */
export function summarizeConnection(state: ConnectionState): ConnectionSummary {
  switch (state.status) {
    case 'checking':
      return { tone: 'info', title: 'Procurando sua carteira de IA', text: 'Isso leva um instante.' };
    case 'connecting':
      return { tone: 'info', title: 'Aguardando sua aprovação', text: 'Confirme este site na janela da AI Wallet.' };
    case 'signingIn':
      return {
        tone: 'info',
        title: 'Login em andamento',
        text: `Termine o login na janela do ${ACCOUNT_NAMES[state.account]}.`,
      };
    case 'connected':
      return {
        tone: 'ok',
        title: `IA conectada: ${state.providerName}`,
        text: state.account
          ? `As respostas usam a sua conta ${ACCOUNT_NAMES[state.account]}, conectada neste navegador.`
          : `As respostas usam a conta escolhida na AI Wallet${state.model ? ` (modelo ${state.model})` : ''}.`,
      };
    case 'disconnected':
      return {
        tone: 'info',
        title: 'AI Wallet encontrada',
        text: 'Clique em "Conectar sua IA" e aprove este site na carteira.',
      };
    case 'error':
      return {
        tone: 'warn',
        title: 'Não foi possível conectar',
        text: 'Tente de novo. Se continuar, abra a AI Wallet e confira se há uma conta conectada.',
      };
    case 'noWallet':
      return state.signInFailure
        ? { tone: 'warn', title: 'O login não foi concluído', text: 'Você pode tentar de novo quando quiser.' }
        : withoutWallet(state.free);
  }
}

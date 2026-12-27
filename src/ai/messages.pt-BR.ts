// AI Connect 0.1.27 ships its interface in en, fr, he, ar and zh. These four sets are the Portuguese
// (Brazil) text of the same interface, passed to AiConnectProvider. tests/unit/messages.test.ts fails
// when a release adds a key that is not translated here.

import type { FailureMessages, ModuleMessages, PickerMessages, WebAccountMessages } from '@tensorpass/aiconnect-react';

export const pickerMessages: PickerMessages = {
  dir: 'ltr',
  title: 'Conecte sua IA',
  close: 'Fechar',
  back: 'Voltar',
  help: 'Como funciona',
  aboutTitle: 'Sua IA, neste site',
  aboutPoints: [
    'Suas contas de IA ficam na extensão AI Wallet, no seu computador.',
    'Este site pede respostas à carteira e nunca vê suas chaves nem suas outras conversas.',
    'Você escolhe a conta de cada site e pode desligar o site pela carteira quando quiser.',
  ],
  checking: 'Procurando {wallet}',
  connectTitle: 'Use a sua própria IA aqui',
  connectText: '{wallet} responde neste site com o plano de IA que você já paga.',
  connectButton: 'Conectar {wallet}',
  waitingTitle: 'Continue no {wallet}',
  waitingText: 'A janela está aberta. Esta página continua sozinha.',
  installTitle: 'Use aqui seu plano ChatGPT, Claude ou Gemini',
  installText: (browser) =>
    `Adicione o AI Wallet ao ${browser ?? 'seu navegador'} e este site passa a responder com o plano de IA que você já paga: ChatGPT, Claude, Gemini, Grok e outros.`,
  addToBrowser: (browser) => `Adicionar ao ${browser}`,
  installButton: 'Instalar AI Wallet',
  safariAlreadyAdded:
    'Já adicionou? Clique em AI Wallet na barra do Safari e escolha Permitir Sempre em Todos os Sites.',
  phone: {
    appTitle: 'Use sua IA neste aparelho',
    appText:
      'O app TensorPass guarda suas contas de IA neste aparelho e responde aos sites que você aprovar. Instale o app e depois permita o AI Wallet no Safari para usar sua IA aqui.',
    appButton: 'Baixar o app TensorPass',
    switchTitle: 'Continue no Safari ou no AI Wallet',
    switchText: 'O AI Wallet responde a sites no Safari e no próprio app. Abra esta página em um dos dois.',
    appOnlyTitle: 'Continue no AI Wallet',
    appOnlyText: 'O AI Wallet responde a sites no próprio app. Abra esta página por lá.',
    safariButton: 'Abrir no Safari',
    appBrowserButton: 'Abrir no AI Wallet',
  },
  android: {
    title: 'Use sua IA neste celular',
    text: 'Este site responde pelo app TensorPass neste celular, com as suas contas de IA.',
    button: 'Usar TensorPass',
    blockedTitle: 'Permita que este site acesse o app TensorPass',
    blockedText:
      'Este navegador está impedindo o site de falar com apps do celular. No Chrome, toque em Mais, depois Controles do site, depois Permissões, e permita Apps no dispositivo. O botão Usar TensorPass volta aqui quando o site for permitido.',
    allowLine:
      'Quando o navegador pedir para este site acessar outros apps e serviços do aparelho, toque em Permitir.',
  },
  refusals: {
    declined: {
      title: 'Você recusou este site',
      text: 'Para usar sua IA aqui, conecte de novo e aprove o site no {wallet}.',
      action: 'Conectar de novo',
    },
    closed: {
      title: 'A janela do {wallet} foi fechada',
      text: 'Abra de novo para terminar de conectar este site.',
      action: 'Abrir {wallet}',
    },
    interrupted: {
      title: '{wallet} parou antes do fim',
      text: 'Abra de novo para terminar de conectar este site.',
      action: 'Abrir {wallet}',
    },
    failed: { title: '{wallet} não conseguiu conectar', text: '', action: 'Tentar de novo' },
  },
};

export const moduleMessages: ModuleMessages = {
  dir: 'ltr',
  title: 'Perguntar à IA',
  pageTitle: 'Modo IA',
  openChat: 'Abrir o chat',
  closeChat: 'Fechar o chat',
  approvalTitle: 'Aprovar esta ação?',
  approve: 'Aprovar',
  decline: 'Recusar',
  approveKind: 'Sempre aprovar nesta conversa',
  approvalAction: 'Esta ação',
  approvalWaiting: 'Aguardando você',
  approvalApproved: 'Aprovada',
  approvalDeclined: 'Recusada',
  approvalExpired: 'Não respondida a tempo',
  approvalUnanswered: 'Sem resposta',
  approvalBlocked: 'Ação bloqueada',
  allowAnyway: 'Permitir mesmo assim',
  approvalFellBack: 'Muitas ações foram bloqueadas. Agora esta conversa pergunta antes de cada ação.',
  approvalReadOnlyClaim: 'A ferramenta diz que só lê, mas esta chamada alteraria dados.',
  verifyTitle: 'Confirme esta ação com o segundo fator',
  verifyPasskey: 'Confirmar com passkey',
  verifyCodeLabel: 'Código',
  verifyCode: 'Confirmar',
  verifyChecking: 'Verificando',
  cosignWaiting: 'Aguardando aprovação de {name}',
  cosignApproved: 'Aprovada por {name}',
  cosignRefused: 'Recusada por {name}',
  cosignWithdraw: 'Retirar o pedido',
  cosignWithdrawn: 'Pedido retirado',
  intro: 'Qual é o problema no seu computador?',
  placeholder: 'Descreva o problema',
  searchPlaceholder: 'Pesquise ou pergunte',
  searchLabel: 'Perguntar ao site',
  suggestionsLabel: 'Perguntas sugeridas',
  send: 'Enviar',
  stop: 'Parar',
  stopped: 'Resposta interrompida',
  newChat: 'Nova conversa',
  close: 'Fechar',
  clear: 'Limpar',
  question: 'Sua pergunta',
  answersWith: 'Respostas de',
  accountMenu: 'Conta',
  signOutOf: 'Sair de {account}',
  thinking: 'Pensando',
  toolRunning: 'em andamento',
  toolDone: 'concluído',
  toolFailed: 'Falhou',
  toolStopped: 'interrompido',
  connect: 'Conectar sua IA',
  pendingText: 'Sua pergunta está pronta. Conecte sua IA para ver a resposta.',
  retry: 'Tentar de novo',
  guardQuestion:
    'Este chat responde dúvidas de suporte de informática. Descreva o problema do seu computador, impressora, rede ou programa.',
  guardAnswer: 'Esta resposta foi retida porque quebrou as regras do site. Tente perguntar de outro jeito.',
  attach: 'Anexar arquivos',
  attachDrop: 'Solte para anexar',
  attachRefusedType: 'Este tipo de arquivo não pode ser anexado. Escolha outro.',
  attachRefusedSize: 'Grande demais para anexar. Os arquivos de uma pergunta precisam somar menos de {size}.',
  attachRefusedCount: 'Arquivos demais. Limite por pergunta: {count}.',
  attachUnreadable: 'O navegador não conseguiu ler {name}. Anexe de novo ou escolha outro arquivo.',
  attachmentRemove: 'Remover {name}',
  attachmentReading: 'Lendo',
  imageUnread: 'Não lida por {account}',
  unreadPages: 'Imagens ou páginas não enviadas para {account}, que não as lê: {count}.',
  dictate: 'Ditar',
  dictating: 'Ouvindo',
  transcribing: 'Escrevendo sua fala',
  dictationCancel: 'Cancelar',
  dictationStop: 'Concluir',
  micDenied: 'Permita o microfone para este site na barra de endereço do navegador e tente de novo.',
  dictationFailed: 'O ditado não funcionou. Digite a pergunta ou tente de novo.',
  dictationLimit: 'Este site já usou os minutos de ditado de hoje. Digite a pergunta.',
  openImage: 'Abrir a imagem',
  imageOf: 'Imagem {index} de {count}',
  previousImage: 'Imagem anterior',
  nextImage: 'Próxima imagem',
  copyCode: 'Copiar código',
  codeCopied: 'Copiado',
  credit: 'Recursos de IA por TensorPass',
};

export const webMessages: WebAccountMessages = {
  offerTitle: 'Ou use uma conta aqui',
  signInWith: 'Entrar com {account}',
  signingInTitle: 'Continue na janela do {account}',
  signingInText: 'Faça o login por lá. Esta página continua sozinha.',
  cancel: 'Cancelar',
  answers: {
    tensorpass: 'Seu plano TensorPass responde',
    openrouter: 'Sua conta OpenRouter responde',
  },
  storedText:
    'Este site guarda o seu login neste navegador, e os scripts do site conseguem lê-lo. A extensão AI Wallet mantém as contas fora do alcance do site.',
  signOut: 'Sair',
  failures: {
    declined: 'Você cancelou o login no {account}.',
    failed: '{account} não concluiu o login. Tente de novo.',
    expired: 'O login no {account} demorou demais. Tente de novo.',
  },
  activeKey: {
    text: 'Você saiu deste site. Sua chave do {account} continua ativa até ser apagada.',
    link: 'Apagar a chave no {account}',
  },
  plan: {
    title: 'Sua conta TensorPass ainda não tem plano',
    text: 'Escolha um plano para receber a resposta aqui. Sua pergunta fica guardada e é respondida quando o plano estiver ativo.',
    weekTitle: 'Você usou as respostas grátis desta semana',
    weekText:
      'Escolha um plano para receber a resposta aqui. Sua pergunta fica guardada. As respostas grátis voltam na segunda-feira.',
    choose: 'Escolher {plan}',
    perMonth: '{price} por mês',
    waiting: 'Termine na aba do TensorPass. O chat responde quando o plano estiver ativo.',
    failed: 'O TensorPass não enviou os planos. Tente de novo.',
  },
  free: {
    intro: 'Este site responde suas primeiras perguntas de graça. Não precisa de login.',
    left: 'Restam {count} respostas grátis neste site',
    leftOne: 'Resta 1 resposta grátis neste site',
    title: 'Continue a conversa',
    used: 'Você usou as respostas grátis deste site. Entre com TensorPass para ter 5 respostas grátis por semana em todo site que o usa.',
    busy: 'As respostas grátis deste site estão pausadas por hoje. Entre com TensorPass para ter 5 respostas grátis por semana em todo site que o usa.',
    refused:
      'Respostas grátis não estão disponíveis aqui. Entre com TensorPass para ter 5 respostas grátis por semana em todo site que o usa.',
    continueWith: 'Continuar com TensorPass',
    ownAi: 'Ou use a sua própria IA',
  },
};

export const failureMessages: FailureMessages = {
  codes: {
    plan_inactive: 'Seu plano TensorPass não está ativo. Escolha um plano no {wallet} para continuar usando.',
    plan_budget_spent:
      'Seu plano TensorPass usou o orçamento deste mês. Mude para um plano maior no {wallet} ou espere o próximo mês.',
    plan_level_not_included:
      'Seu plano TensorPass não inclui este nível de inteligência. Escolha outro nível no {wallet} ou mude para um plano maior.',
    free_used: 'Você usou as respostas grátis deste site. Entre com uma conta para continuar perguntando.',
    free_busy: 'As respostas grátis estão pausadas neste site por hoje. Entre com uma conta para continuar.',
    free_refused: 'Respostas grátis não estão disponíveis aqui. Entre com uma conta para continuar.',
    free_week_used: 'Você usou as respostas grátis desta semana. Escolha um plano TensorPass para continuar.',
    account_signed_out: '{account} desconectou você. Entre de novo no {account} pelo {wallet} e tente outra vez.',
    account_key_invalid: 'Sua chave de API do {account} foi recusada. Troque a chave no {wallet} e tente de novo.',
    account_no_credit:
      'Sua conta {account} está sem crédito. Adicione crédito no {account} ou escolha outra conta no {wallet}.',
    account_limit:
      '{account} atingiu o limite de uso por agora. Tente mais tarde ou escolha outra conta no {wallet}.',
    conversation_too_long:
      'Esta conversa ficou maior do que {account} consegue ler. Comece uma nova ou envie menos arquivos.',
    provider_down: '{account} não está respondendo agora. Tente de novo em instantes.',
    provider_unreachable: 'Não foi possível alcançar {account}. Verifique sua internet e tente de novo.',
    model_unavailable: '{account} não oferece este modelo. Escolha outro modelo para este site no {wallet}.',
    provider_refused:
      '{account} não conseguiu responder. Tente de novo ou escolha outra conta no {wallet}.',
    answer_interrupted: 'A resposta parou antes do fim. Pergunte de novo para receber a resposta completa.',
    site_busy: 'Este site está fazendo perguntas demais de uma vez. Espere um pouco e tente de novo.',
    site_daily_limit:
      'Este site já usou a IA permitida por hoje. Aumente o limite diário nas configurações do {wallet} ou tente amanhã.',
    site_dictation_limit:
      'Este site usou os minutos de ditado de hoje. Digite a pergunta ou aumente o limite nas configurações do {wallet}.',
    wallet_locked: '{wallet} está bloqueado. Desbloqueie e tente de novo.',
    wallet_not_set_up: '{wallet} ainda não foi configurado. Abra o {wallet}, configure e tente de novo.',
    no_account: '{wallet} ainda não tem conta de IA. Adicione uma no {wallet} e tente de novo.',
    account_removed:
      'A conta que respondia foi removida do {wallet}. Pergunte de novo para usar outra conta.',
    site_not_connected: 'Este site ainda não está conectado à sua IA. Conecte e tente de novo.',
    approval_needed: '{wallet} precisa da sua aprovação para este site. Clique em Conectar sua IA para aprovar.',
    site_declined: 'Você recusou este site no {wallet}. Conecte de novo para aprovar.',
    wallet_window_closed: 'A janela do {wallet} fechou antes do fim. Conecte de novo para terminar.',
    wallet_stopped: '{wallet} parou antes do fim. Tente de novo.',
    answer_stopped: 'A resposta foi interrompida no {wallet}. Pergunte de novo quando quiser.',
    wallet_updated: '{wallet} foi atualizado. Recarregue esta página para continuar usando.',
    wallet_error: '{wallet} não conseguiu responder. Tente de novo em instantes.',
    dictation_unavailable:
      '{account} não faz ditado. Digite a pergunta ou escolha no {wallet} uma conta com ditado.',
    site_tools_failed: 'As ferramentas deste site não estão respondendo. Tente de novo em instantes.',
    tool_images_unsupported:
      '{account} não vê as imagens que as ferramentas do site retornaram. No {wallet}, escolha um modelo que leia imagens e tente de novo.',
  },
  local: {
    approval_needed: 'O TensorPass precisa da sua aprovação para este site. Toque na notificação para aprovar.',
    wallet_window_closed: 'O TensorPass fechou antes do fim. Toque em Usar TensorPass de novo para terminar.',
    wallet_stopped: 'O TensorPass parou de responder neste celular. Abra o app e tente de novo.',
  },
  web: {
    plan_inactive: 'Seu plano TensorPass não está ativo. Escolha um plano para continuar usando.',
    plan_budget_spent:
      'Seu plano TensorPass usou o orçamento deste mês. Mude para um plano maior ou espere o próximo mês.',
    plan_level_not_included:
      'Seu plano TensorPass não inclui este nível de inteligência. Mude para um plano maior para usá-lo.',
    account_signed_out: '{account} desconectou você. Conecte sua IA de novo para entrar.',
    account_no_credit:
      'Sua conta {account} está sem crédito. Adicione crédito em https://openrouter.ai/settings/credits ou saia para conectar outra conta.',
    account_limit: '{account} atingiu o limite de uso por agora. Tente mais tarde.',
    model_unavailable: '{account} não oferece o modelo que este site usa. Conecte outra conta ou tente mais tarde.',
    provider_refused: '{account} não conseguiu responder. Tente de novo em instantes.',
    dictation_unavailable: '{account} não faz ditado. Digite a pergunta.',
    tool_images_unsupported:
      '{account} não vê as imagens que as ferramentas do site retornaram. Faça uma pergunta que não precise de imagens.',
  },
  generic: 'Algo deu errado. Tente de novo em instantes.',
};

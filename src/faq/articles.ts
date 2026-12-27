// The support knowledge base. The AI answers from these articles only (see ai/tools.ts), and the page
// searches the same list without any AI. The texts follow standard troubleshooting procedures: a shop
// that adopts this should review them against its own cases.

export const CATEGORIES = [
  { id: 'windows', label: 'Windows não inicia' },
  { id: 'impressora', label: 'Impressora' },
  { id: 'desempenho', label: 'PC lento' },
  { id: 'remoto', label: 'Acesso remoto' },
  { id: 'rede', label: 'Wi-Fi e rede' },
  { id: 'office', label: 'Microsoft 365' },
  { id: 'backup', label: 'Backup e arquivos' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export interface ArticleLink {
  label: string;
  url: string;
}

export interface Article {
  id: string;
  category: CategoryId;
  title: string;
  symptoms: string[];
  /** Other words a customer uses for this problem. The search reads them; the page does not show them. */
  keywords: string[];
  steps: string[];
  caution?: string;
  escalateWhen: string;
  links?: ArticleLink[];
}

export const ARTICLES: Article[] = [
  {
    id: 'windows-nao-inicia',
    category: 'windows',
    title: 'Windows não inicia ou fica na tela preta',
    symptoms: ['O computador liga, mas o Windows não carrega', 'Fica preso no logotipo ou reinicia sozinho', 'Tela preta depois de ligar'],
    keywords: ['windows', 'ligar', 'liga', 'iniciar', 'inicia', 'boot', 'tela preta', 'logo', 'reiniciando', 'reparo'],
    steps: [
      'Desconecte pendrives, HDs externos e outros acessórios USB. Confira o cabo do monitor e a entrada selecionada nele.',
      'Desligue segurando o botão de energia por 10 segundos, espere um minuto e ligue de novo.',
      'Se continuar, abra o ambiente de recuperação: desligue pelo botão assim que o logotipo aparecer, duas vezes seguidas. Na terceira vez o Windows abre o Reparo Automático.',
      'Escolha Solução de Problemas > Opções Avançadas > Reparo de Inicialização.',
      'Se o reparo falhar, tente Desinstalar Atualizações ou Restauração do Sistema no mesmo menu.',
    ],
    caution: 'O Windows pode pedir a chave de recuperação do BitLocker. Ela fica na sua conta Microsoft. Não formate nem reinstale antes de salvar os arquivos.',
    escalateWhen: 'O computador não dá sinal de energia, faz barulho de clique no disco, cheira a queimado ou o reparo não resolve.',
    links: [{ label: 'Chaves de recuperação do BitLocker', url: 'https://account.microsoft.com/devices/recoverykey' }],
  },
  {
    id: 'tela-azul',
    category: 'windows',
    title: 'Tela azul com código de erro',
    symptoms: ['Tela azul seguida de reinício', 'Mensagem "Seu dispositivo encontrou um problema"'],
    keywords: ['tela azul', 'bsod', 'codigo', 'erro', 'stop', 'travou', 'reinicia'],
    steps: [
      'Anote o código de parada que aparece na tela (por exemplo, MEMORY_MANAGEMENT).',
      'Remova peças ou acessórios instalados recentemente e instale as atualizações pendentes do Windows Update.',
      'Abra o Terminal como administrador e rode "sfc /scannow" e depois "DISM /Online /Cleanup-Image /RestoreHealth".',
      'Teste a memória: pressione Win+R, digite "mdsched.exe" e reinicie para verificar.',
    ],
    escalateWhen: 'A tela azul volta várias vezes, o teste de memória acusa erro ou você não consegue chegar à área de trabalho.',
    links: [{ label: 'Suporte do Windows', url: 'https://support.microsoft.com/pt-br/windows' }],
  },
  {
    id: 'impressora-offline',
    category: 'impressora',
    title: 'Impressora aparece offline',
    symptoms: ['O Windows mostra a impressora como offline', 'O documento não sai e nada acontece'],
    keywords: ['impressora', 'offline', 'imprimir', 'imprime', 'impressao', 'nao imprime', 'desconectada'],
    steps: [
      'Confira se a impressora está ligada, sem aviso no painel, com papel e tinta ou toner.',
      'No USB, ligue o cabo direto no computador, sem hub. No Wi-Fi, confirme que impressora e computador estão na mesma rede.',
      'Abra Configurações > Bluetooth e dispositivos > Impressoras e scanners, escolha a impressora e abra a fila. Se existir a opção "Usar impressora offline", desmarque.',
      'Desligue a impressora e o roteador por 30 segundos e ligue novamente.',
      'Se ainda falhar, remova a impressora e instale o driver atual do site do fabricante.',
    ],
    escalateWhen: 'A impressora não aparece na rede mesmo após reiniciar, mostra código de erro no painel ou várias máquinas param de imprimir.',
  },
  {
    id: 'fila-impressao-travada',
    category: 'impressora',
    title: 'Documento preso na fila de impressão',
    symptoms: ['A fila não esvazia', 'O documento fica "excluindo" ou "imprimindo" para sempre'],
    keywords: ['fila', 'impressao', 'spooler', 'preso', 'travado', 'cancelar', 'documento', 'impressora'],
    steps: [
      'Na fila de impressão, cancele todos os documentos e espere um minuto.',
      'Pressione Win+R, digite "services.msc", localize "Spooler de Impressão" e clique em Parar.',
      'Abra a pasta C:\\Windows\\System32\\spool\\PRINTERS e apague os arquivos que estiverem dentro dela (não apague a pasta).',
      'Volte aos serviços, inicie o "Spooler de Impressão" e imprima uma página de teste.',
    ],
    caution: 'Esses passos exigem uma conta de administrador. Em computador da empresa, peça autorização antes.',
    escalateWhen: 'O spooler para sozinho ou a fila volta a travar em todo documento.',
  },
  {
    id: 'pc-lento',
    category: 'desempenho',
    title: 'Computador muito lento',
    symptoms: ['Demora para ligar e abrir programas', 'Trava com várias janelas abertas', 'Disco sempre em 100%'],
    keywords: ['lento', 'lentidao', 'devagar', 'travando', 'trava', 'demora', 'computador', 'pc', 'notebook', 'memoria', 'disco'],
    steps: [
      'Abra o Gerenciador de Tarefas (Ctrl+Shift+Esc) e veja quais programas usam mais CPU, memória e disco.',
      'Na aba de aplicativos de inicialização, desative o que não precisa abrir junto com o Windows.',
      'Em Configurações > Sistema > Armazenamento, apague arquivos temporários e mantenha pelo menos 15% do disco livre.',
      'Rode o Windows Update e uma verificação completa na Segurança do Windows.',
      'Se o computador usa HD mecânico, trocar por SSD costuma ser o maior ganho de velocidade.',
    ],
    caution: 'Evite programas "limpadores" e "aceleradores" baixados de anúncios: muitos instalam vírus.',
    escalateWhen: 'Há superaquecimento, desligamentos, barulho no disco ou você quer avaliar um upgrade de SSD ou memória.',
  },
  {
    id: 'acesso-remoto',
    category: 'remoto',
    title: 'Suporte remoto com AnyDesk ou TeamViewer',
    symptoms: ['O técnico pediu para instalar um programa de acesso remoto', 'Preciso de atendimento sem levar o computador à loja'],
    keywords: ['anydesk', 'teamviewer', 'acesso remoto', 'remoto', 'suporte remoto', 'conectar', 'codigo', 'instalar'],
    steps: [
      'Só faça isso depois de abrir um chamado e combinar o horário com um técnico que você conhece.',
      'Baixe o programa apenas do site oficial (links abaixo).',
      'Abra o programa e informe ao técnico o número de identificação mostrado na tela. Nunca informe senhas de banco.',
      'Aceite a conexão e acompanhe tudo. Você pode encerrar a sessão a qualquer momento.',
      'No fim, feche o programa. Se não for usar de novo, desinstale ou desative o acesso sem supervisão.',
    ],
    caution: 'Quem controla o seu computador pode ver e mexer em tudo. Feche aplicativos de banco e documentos pessoais antes.',
    escalateWhen: 'A conexão falha, o antivírus bloqueia o programa ou você tem dúvida se o contato é mesmo da loja.',
    links: [
      { label: 'Baixar AnyDesk (site oficial)', url: 'https://anydesk.com/pt/downloads' },
      { label: 'Baixar TeamViewer (site oficial)', url: 'https://www.teamviewer.com/pt-br/download/' },
    ],
  },
  {
    id: 'golpe-acesso-remoto',
    category: 'remoto',
    title: 'Ligaram pedindo para instalar AnyDesk: é golpe?',
    symptoms: ['Alguém se apresenta como banco ou "suporte da Microsoft" e pede acesso ao seu computador ou celular'],
    keywords: ['golpe', 'banco', 'ligaram', 'ligacao', 'fraude', 'anydesk', 'teamviewer', 'microsoft', 'pix', 'roubo'],
    steps: [
      'Desligue. Banco e Microsoft não ligam pedindo para instalar programa de acesso remoto.',
      'Se já instalou, desconecte o aparelho da internet agora (desligue o Wi-Fi ou tire o cabo).',
      'Ligue para o banco pelo número impresso no cartão, usando outro aparelho, e peça o bloqueio.',
      'Desinstale o programa e troque as senhas a partir de outro aparelho.',
      'Guarde prints e números e registre um boletim de ocorrência.',
    ],
    escalateWhen: 'Você chegou a instalar o programa ou informar qualquer dado: um técnico precisa verificar o aparelho antes de voltar a usar o banco nele.',
  },
  {
    id: 'wifi-sem-internet',
    category: 'rede',
    title: 'Wi-Fi conectado, mas sem internet',
    symptoms: ['O ícone mostra "Sem internet"', 'Sites não abrem em um ou em todos os aparelhos'],
    keywords: ['wifi', 'wi-fi', 'internet', 'rede', 'sem internet', 'conectado', 'roteador', 'modem', 'conexao'],
    steps: [
      'Teste outro aparelho na mesma rede. Se nenhum navegar, o problema é o modem, o roteador ou a operadora.',
      'Desligue modem e roteador da tomada por 30 segundos, ligue o modem, espere 2 minutos e ligue o roteador.',
      'Se só um computador falha, abra o Terminal como administrador e rode "ipconfig /release", "ipconfig /renew" e "ipconfig /flushdns".',
      'Ainda no computador com falha, use Configurações > Rede e Internet > Configurações de rede avançadas > Redefinição de rede.',
    ],
    caution: 'A redefinição de rede apaga as redes Wi-Fi salvas. Tenha a senha em mãos antes.',
    escalateWhen: 'A luz de sinal do modem fica vermelha ou apagada (abra chamado na operadora) ou a falha é em vários aparelhos da empresa.',
  },
  {
    id: 'wifi-fraco',
    category: 'rede',
    title: 'Sinal do Wi-Fi fraco ou caindo',
    symptoms: ['A internet cai em alguns cômodos', 'Conexão lenta longe do roteador'],
    keywords: ['wifi', 'wi-fi', 'sinal', 'fraco', 'caindo', 'cai', 'lenta', 'alcance', 'roteador', 'mesh', 'repetidor'],
    steps: [
      'Coloque o roteador no alto e no centro do imóvel, longe de micro-ondas, espelhos, aquários e paredes grossas.',
      'Perto do roteador use a rede de 5 GHz. Longe dele, a de 2,4 GHz alcança mais.',
      'Atualize o firmware do roteador pelo painel do fabricante.',
      'Se ainda houver áreas sem sinal, um sistema mesh costuma ser melhor que repetidor simples.',
    ],
    escalateWhen: 'Você precisa cobrir vários andares, um escritório com muitos aparelhos ou instalar cabeamento.',
  },
  {
    id: 'office-instalar',
    category: 'office',
    title: 'Instalar o Microsoft 365 (Office)',
    symptoms: ['Comprei o Office e não sei instalar', 'Computador novo sem Word e Excel'],
    keywords: ['office', 'microsoft 365', '365', 'word', 'excel', 'powerpoint', 'outlook', 'instalar', 'instalacao'],
    steps: [
      'Desinstale versões antigas do Office que não vai usar (Configurações > Aplicativos).',
      'Entre na conta Microsoft que fez a compra ou na conta do trabalho (link abaixo).',
      'Em serviços e assinaturas, escolha instalar os aplicativos e execute o arquivo baixado.',
      'Abra o Word, vá em Arquivo > Conta e entre com a mesma conta para ativar.',
    ],
    caution: 'Não use "ativadores" nem chaves baratas de origem desconhecida: trazem vírus e a licença pode ser bloqueada.',
    escalateWhen: 'Você não sabe qual conta fez a compra, a instalação para com código de erro ou precisa configurar o e-mail da empresa.',
    links: [{ label: 'Serviços e assinaturas da conta Microsoft', url: 'https://account.microsoft.com/services' }],
  },
  {
    id: 'office-ativacao',
    category: 'office',
    title: 'Office pede ativação ou mostra "produto não licenciado"',
    symptoms: ['Faixa vermelha no Word ou Excel', 'Programas só permitem leitura'],
    keywords: ['ativacao', 'ativar', 'licenca', 'licenciado', 'nao licenciado', 'assinatura', 'word', 'excel', 'office'],
    steps: [
      'Em Arquivo > Conta, confira qual conta está conectada. Saia e entre com a conta que tem a assinatura.',
      'Verifique se a assinatura está ativa em serviços e assinaturas (link abaixo).',
      'Confira se a data e a hora do computador estão corretas.',
      'Feche todos os programas do Office, instale as atualizações e abra de novo.',
    ],
    escalateWhen: 'A assinatura está ativa e o aviso continua, ou a conta é administrada pela empresa.',
    links: [{ label: 'Serviços e assinaturas da conta Microsoft', url: 'https://account.microsoft.com/services' }],
  },
  {
    id: 'backup',
    category: 'backup',
    title: 'Fazer backup dos arquivos',
    symptoms: ['Quero proteger fotos e documentos', 'Vou formatar ou trocar de computador'],
    keywords: ['backup', 'copia', 'seguranca', 'salvar', 'onedrive', 'hd externo', 'nuvem', 'arquivos', 'fotos', 'formatar'],
    steps: [
      'Siga a regra 3-2-1: três cópias, em dois tipos de mídia, uma delas fora de casa ou na nuvem.',
      'Para a nuvem, ative o backup das pastas Área de Trabalho, Documentos e Imagens no OneDrive.',
      'Para HD externo, use o Histórico de Arquivos (no Painel de Controle) e deixe o backup automático.',
      'Teste: abra alguns arquivos da cópia antes de apagar ou formatar qualquer coisa.',
    ],
    caution: 'Sincronização não é backup completo: o que é apagado em um lugar pode ser apagado no outro.',
    escalateWhen: 'É o backup de uma empresa, há sistema com banco de dados ou você não sabe o que precisa ser copiado.',
  },
  {
    id: 'recuperar-arquivos',
    category: 'backup',
    title: 'Recuperar arquivo apagado',
    symptoms: ['Apaguei um arquivo ou pasta sem querer', 'Os documentos sumiram'],
    keywords: ['apaguei', 'apagado', 'excluido', 'exclui', 'recuperar', 'sumiu', 'sumiram', 'lixeira', 'perdi', 'arquivo'],
    steps: [
      'Procure na Lixeira do Windows e na lixeira do OneDrive ou do serviço de nuvem que você usa.',
      'Se havia backup, clique na pasta com o botão direito > Propriedades > Versões Anteriores.',
      'Pare de usar o disco onde o arquivo estava: gravar coisas novas pode sobrescrevê-lo.',
      'Não instale programas de recuperação no mesmo disco.',
    ],
    escalateWhen: 'O arquivo é importante e não está na lixeira nem no backup, ou o disco faz barulho ou não é reconhecido.',
  },
];

export function articleById(id: string): Article | undefined {
  return ARTICLES.find((article) => article.id === id);
}

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((category) => category.id === id)!.label;
}

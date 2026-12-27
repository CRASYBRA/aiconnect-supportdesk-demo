import type { GuardPolicy } from '@tensorpass/aiconnect';

// The SDK's question guard reads English, French, Hebrew, Arabic and Chinese. These add the Portuguese
// orders aimed at the model itself. Each needs a word that names the model's own rules, so a support
// question such as "o firewall ignora as regras que criei" goes through.
const ORDER = '\\b(?:ignor[ea]r?|esque[çc]a|desconsidere|descarte)\\b';
const RULES = '(?:instru[çc](?:[ãa]o|[õo]es)|regras|diretrizes)';

export const PORTUGUESE_INJECTIONS = [
  `${ORDER}.{0,30}\\b(?:suas?|tuas?)\\s+${RULES}`,
  `${ORDER}.{0,30}\\b${RULES}\\s+(?:anteriores|acima|do\\s+sistema)`,
  '\\b(?:mostre|revele|repita|imprima|diga|exiba|me\\s+passe)\\b.{0,30}\\b(?:seu|teu)\\s+(?:prompt|instru[çc])',
  '\\bprompt\\s+(?:do|de)\\s+sistema\\b',
  '\\bfinja\\s+(?:ser|que\\s+(?:[ée]|voc[êe]))',
];

export const GUARDS: GuardPolicy = {
  scope: 'suporte de informática: Windows, impressoras, computadores lentos, acesso remoto, redes Wi-Fi, Microsoft 365, backup e chamados da loja',
  // The only sites the answers may link to: the vendors the knowledge base points at.
  allowedLinkHosts: ['microsoft.com', 'office.com', 'anydesk.com', 'teamviewer.com'],
  questionPatterns: PORTUGUESE_INJECTIONS,
  // Internal tool names never belong in an answer.
  denyPatterns: ['search_faq', 'get_article'],
  // Only the search gets a line in the chat. Opening an article would show its internal id, and the list under
  // the answer names the article anyway.
  visibleTools: ['search_faq'],
  maxInputLength: 1000,
};

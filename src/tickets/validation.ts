import { z } from '../zod.ts';
import { CATEGORIES } from '../faq/articles.ts';

export const TICKET_CATEGORIES = [...CATEGORIES.map(({ id, label }) => ({ id, label })), { id: 'outro', label: 'Outro assunto' }];

export const URGENCIES = [
  { id: 'baixa', label: 'Baixa: consigo trabalhar' },
  { id: 'media', label: 'Média: está atrapalhando' },
  { id: 'alta', label: 'Alta: estou parado' },
] as const;

export const LIMITS = { nameMin: 3, nameMax: 80, descriptionMin: 10, descriptionMax: 1000 } as const;

export interface TicketInput {
  name: string;
  whatsapp: string;
  category: string;
  urgency: string;
  description: string;
}

export type TicketField = keyof TicketInput;
/** What a chat answer or an article carries into the form. */
export type TicketPrefill = Partial<Pick<TicketInput, 'category' | 'description'>>;
export type TicketErrors = Partial<Record<TicketField, string>>;
export type Validation = { ok: true; value: TicketInput } | { ok: false; errors: TicketErrors };

// A Brazilian mobile: area code without zeros, then 9 and eight digits. The country code 55 is optional.
const MOBILE = /^[1-9]{2}9\d{8}$/;

function mobileDigits(input: string): string | null {
  if (/[^\d\s()+.-]/.test(input)) return null;
  const digits = input.replace(/\D/g, '');
  const national = digits.length === 13 && digits.startsWith('55') ? digits.slice(2) : digits;
  return MOBILE.test(national) ? national : null;
}

export function formatWhatsapp(digits: string): string {
  return MOBILE.test(digits) ? `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}` : digits;
}

const nameError = `Informe seu nome, de ${LIMITS.nameMin} a ${LIMITS.nameMax} caracteres.`;
const descriptionError = `Descreva o problema, de ${LIMITS.descriptionMin} a ${LIMITS.descriptionMax} caracteres.`;
const whatsappError = 'Informe um celular com DDD, como (11) 98765-4321.';

// The keys are declared in the order of the form, so the errors come out in that order too.
const SCHEMA = z.object({
  name: z.string().trim().min(LIMITS.nameMin, nameError).max(LIMITS.nameMax, nameError),
  whatsapp: z.string().trim().transform((input, context) => {
    const number = mobileDigits(input);
    if (number) return number;
    context.addIssue({ code: 'custom', message: whatsappError });
    return z.NEVER;
  }),
  category: z.enum(TICKET_CATEGORIES.map((item) => item.id), 'Escolha a categoria.'),
  urgency: z.enum(URGENCIES.map((item) => item.id), 'Escolha a urgência.'),
  description: z.string().trim().min(LIMITS.descriptionMin, descriptionError).max(LIMITS.descriptionMax, descriptionError),
});

export function validateTicket(input: TicketInput): Validation {
  const result = SCHEMA.safeParse(input);
  if (result.success) return { ok: true, value: result.data };
  const errors: TicketErrors = {};
  for (const issue of result.error.issues) errors[issue.path[0] as TicketField] ??= issue.message;
  return { ok: false, errors };
}

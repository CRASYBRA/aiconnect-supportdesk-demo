import { z } from '../zod.ts';
import { formatWhatsapp, TICKET_CATEGORIES, URGENCIES, type TicketInput } from './validation.ts';

// Tickets live in this browser only. There is no server, and the page says so.
export const TICKETS_KEY = 'supportdesk:tickets';

export interface Ticket extends TicketInput {
  id: string;
  protocol: string;
  createdAt: string;
}

export type StorageResult = { ok: true } | { ok: false; reason: 'quota' | 'unavailable' };

// What is in localStorage may be old, edited by hand or written by another script: read it through a schema.
const STORED_TICKET = z.object({
  id: z.string(),
  protocol: z.string(),
  createdAt: z.string(),
  name: z.string(),
  whatsapp: z.string(),
  category: z.string(),
  urgency: z.string(),
  description: z.string(),
});

/** The browser's localStorage, or null when the browser blocks it. */
export function browserStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const isTicket = (value: unknown): value is Ticket => STORED_TICKET.safeParse(value).success;

export function createTicket(input: TicketInput, now = new Date()): Ticket {
  const id = crypto.randomUUID();
  const date = now.toISOString().slice(0, 10).replaceAll('-', '');
  return { ...input, id, protocol: `SD-${date}-${id.slice(0, 4).toUpperCase()}`, createdAt: now.toISOString() };
}

export function loadTickets(storage = browserStorage()): Ticket[] {
  try {
    const stored: unknown = JSON.parse(storage?.getItem(TICKETS_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isTicket) : [];
  } catch {
    return [];
  }
}

function write(tickets: Ticket[], storage: Storage | null): StorageResult {
  if (!storage) return { ok: false, reason: 'unavailable' };
  try {
    storage.setItem(TICKETS_KEY, JSON.stringify(tickets));
    return { ok: true };
  } catch (error) {
    const full = error instanceof DOMException && error.name === 'QuotaExceededError';
    return { ok: false, reason: full ? 'quota' : 'unavailable' };
  }
}

export function saveTicket(ticket: Ticket, storage = browserStorage()): StorageResult {
  return write([ticket, ...loadTickets(storage)], storage);
}

export function deleteTicket(id: string, storage = browserStorage()): StorageResult {
  return write(loadTickets(storage).filter((ticket) => ticket.id !== id), storage);
}

export const labelOf = (list: readonly { id: string; label: string }[], id: string) =>
  list.find((item) => item.id === id)?.label ?? id;

export function ticketSummary(ticket: Ticket): string {
  return [
    `Chamado ${ticket.protocol}`,
    `Nome: ${ticket.name}`,
    `WhatsApp: ${formatWhatsapp(ticket.whatsapp)}`,
    `Categoria: ${labelOf(TICKET_CATEGORIES, ticket.category)}`,
    `Urgência: ${labelOf(URGENCIES, ticket.urgency)}`,
    `Problema: ${ticket.description}`,
  ].join('\n');
}

export function whatsappLink(number: string | null, message: string): string | null {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}

import { describe, expect, it } from 'vitest';
import { createTicket, deleteTicket, loadTickets, saveTicket, ticketSummary, TICKETS_KEY, whatsappLink } from '../../src/tickets/storage.ts';

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, value),
  };
}

const INPUT = { name: 'João Lima', whatsapp: '21987654321', category: 'rede', urgency: 'alta', description: 'Sem internet no escritório.' } as const;
const NOW = new Date('2026-12-27T15:00:00Z');

describe('ticket storage', () => {
  it('builds a ticket with a protocol that carries the date', () => {
    const ticket = createTicket(INPUT, NOW);
    expect(ticket.protocol).toMatch(/^SD-20261227-[0-9A-F]{4}$/);
    expect(ticket.createdAt).toBe(NOW.toISOString());
  });

  it('saves the newest first and deletes by id', () => {
    const storage = memoryStorage();
    const first = createTicket(INPUT, NOW);
    const second = createTicket(INPUT, NOW);
    expect(saveTicket(first, storage)).toEqual({ ok: true });
    expect(saveTicket(second, storage)).toEqual({ ok: true });
    expect(loadTickets(storage).map((ticket) => ticket.id)).toEqual([second.id, first.id]);
    expect(deleteTicket(second.id, storage)).toEqual({ ok: true });
    expect(loadTickets(storage)).toEqual([first]);
  });

  it('ignores data that is not a list of tickets', () => {
    expect(loadTickets(memoryStorage({ [TICKETS_KEY]: 'not json' }))).toEqual([]);
    expect(loadTickets(memoryStorage({ [TICKETS_KEY]: '{"a":1}' }))).toEqual([]);
    expect(loadTickets(memoryStorage({ [TICKETS_KEY]: '[null,{"id":1},"x"]' }))).toEqual([]);
  });

  it('reports a full storage instead of pretending it saved', () => {
    const storage = { ...memoryStorage(), setItem: () => { throw new DOMException('full', 'QuotaExceededError'); } };
    expect(saveTicket(createTicket(INPUT, NOW), storage)).toEqual({ ok: false, reason: 'quota' });
  });

  it('reports a storage the browser blocks', () => {
    expect(saveTicket(createTicket(INPUT, NOW), null)).toEqual({ ok: false, reason: 'unavailable' });
    expect(deleteTicket('x', null)).toEqual({ ok: false, reason: 'unavailable' });
    expect(loadTickets(null)).toEqual([]);
  });

  it('writes a summary and a WhatsApp link only for a configured number', () => {
    const ticket = createTicket(INPUT, NOW);
    expect(ticketSummary(ticket)).toContain(ticket.protocol);
    expect(ticketSummary(ticket)).toContain('(21) 98765-4321');
    expect(whatsappLink(null, 'oi')).toBeNull();
    expect(whatsappLink('5511987654321', 'olá mundo')).toBe('https://wa.me/5511987654321?text=ol%C3%A1%20mundo');
  });
});

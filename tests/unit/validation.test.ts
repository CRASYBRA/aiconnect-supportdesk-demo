import { describe, expect, it } from 'vitest';
import { formatWhatsapp, validateTicket } from '../../src/tickets/validation.ts';

const VALID = {
  name: 'Maria Souza', whatsapp: '(11) 98765-4321', category: 'impressora', urgency: 'media',
  description: 'A impressora aparece offline desde ontem.',
};

describe('validateTicket', () => {
  it('accepts a complete ticket and normalizes it', () => {
    const result = validateTicket({ ...VALID, name: '  Maria Souza  ' });
    expect(result).toEqual({ ok: true, value: { ...VALID, whatsapp: '11987654321' } });
  });

  it.each(['11987654321', '+55 11 98765-4321', '5511987654321'])('accepts the number %s', (whatsapp) => {
    expect(validateTicket({ ...VALID, whatsapp }).ok).toBe(true);
  });

  it.each(['', '12345', '(00) 98765-4321', '(11) 8765-4321', 'abc11987654321', '+1 415 555 2671'])(
    'refuses the number "%s"',
    (whatsapp) => {
      expect(validateTicket({ ...VALID, whatsapp })).toMatchObject({ ok: false, errors: { whatsapp: expect.any(String) } });
    },
  );

  it('reports every empty field at once', () => {
    const result = validateTicket({ name: '', whatsapp: '', category: '', urgency: '', description: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors)).toEqual(['name', 'whatsapp', 'category', 'urgency', 'description']);
    }
  });

  it('refuses values outside the lists and texts outside the limits', () => {
    const result = validateTicket({ ...VALID, name: 'x'.repeat(81), category: 'hack', urgency: 'now', description: 'x'.repeat(1001) });
    expect(result).toMatchObject({ ok: false, errors: { name: expect.any(String), category: expect.any(String), urgency: expect.any(String), description: expect.any(String) } });
  });

  it('formats a stored number for reading', () => {
    expect(formatWhatsapp('11987654321')).toBe('(11) 98765-4321');
    expect(formatWhatsapp('123')).toBe('123');
  });
});

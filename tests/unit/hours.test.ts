import { describe, expect, it } from 'vitest';
import { isOpen } from '../../src/status/businessHours.ts';

// São Paulo is UTC-3 all year since 2019.
describe('isOpen (example business hours in São Paulo)', () => {
  it.each([
    ['2026-12-28T12:00:00Z', true],
    ['2026-12-28T11:59:00Z', false],
    ['2026-12-28T20:59:00Z', true],
    ['2026-12-28T21:00:00Z', false],
    ['2026-12-26T15:59:00Z', true],
    ['2026-12-26T16:00:00Z', false],
    ['2026-12-27T15:00:00Z', false],
  ])('%s -> %s', (iso, open) => {
    expect(isOpen(new Date(iso))).toBe(open);
  });
});

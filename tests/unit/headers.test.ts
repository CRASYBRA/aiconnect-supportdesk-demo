import { LOCAL_CONNECT_SOURCES } from '@tensorpass/aiconnect/local-connection';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECURITY_HEADERS } from '../../security-headers.ts';

describe('security headers', () => {
  it('lets the page reach every address AI Connect calls', () => {
    const csp = SECURITY_HEADERS['Content-Security-Policy'];
    for (const source of ["'self'", 'https://openrouter.ai', 'https://plan.tensorpass.app', ...LOCAL_CONNECT_SOURCES]) {
      expect(csp).toContain(source);
    }
  });

  it('serves on Vercel the same headers the local preview tests', () => {
    const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
    const served = Object.fromEntries(vercel.headers[0].headers.map((header: { key: string; value: string }) => [header.key, header.value]));
    expect(served).toEqual(SECURITY_HEADERS);
  });
});

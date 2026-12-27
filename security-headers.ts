import { LOCAL_CONNECT_SOURCES } from '@tensorpass/aiconnect/local-connection';

// The addresses AI Connect calls from the browser (README, "Content Security Policy"): the two web account
// providers and, on an Android phone, the TensorPass app on the phone's own loopback ports.
const CONNECT_SOURCES = ["'self'", 'https://openrouter.ai', 'https://plan.tensorpass.app', ...LOCAL_CONNECT_SOURCES];

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  // React and the AI Connect modules set style attributes.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src ${CONNECT_SOURCES.join(' ')}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const SECURITY_HEADERS = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
};

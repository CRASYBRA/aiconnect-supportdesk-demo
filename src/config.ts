/** Public TensorPass site key. Without it the page still works: wallet and OpenRouter, no free answers. */
export const SITE_KEY: string | undefined = import.meta.env.VITE_TENSORPASS_SITE_KEY?.trim() || undefined;

const digits = (value: string | undefined) => value?.replace(/\D/g, '') ?? '';

/** The shop's real WhatsApp, or null. The demo never shows an invented number. */
export const SUPPORT_WHATSAPP: string | null = digits(import.meta.env.VITE_SUPPORT_WHATSAPP).length >= 12
  ? digits(import.meta.env.VITE_SUPPORT_WHATSAPP)
  : null;

export const REPOSITORY_URL = 'https://github.com/CRASYBRA/aiconnect-supportdesk-demo';

export const WALLET_LINKS = {
  chrome: 'https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge',
  firefox: 'https://addons.mozilla.org/en-US/firefox/addon/ai-wallet/',
  ios: 'https://apps.apple.com/app/tensorpass/id6840627315',
  android: 'https://play.google.com/store/apps/details?id=app.tensorpass.aiwallet',
} as const;

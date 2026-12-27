import { expect, test as base, type Page } from '@playwright/test';

// A stand-in for the AI Wallet extension, used by these tests only. It implements window.aiwallet as
// https://tensorpass.app/docs/protocol/wallet-provider describes it and answers from a script, so no AI
// provider is ever called. The site's code never sees this file.

export type Reply =
  | { text: string }
  | { search: string }
  | { errorCode: string }
  /** Streams this text and then waits until the visitor stops the answer. */
  | { hang: string };

export interface WalletScript {
  approved?: boolean;
  onConnect?: 'approve' | 'decline';
  replies?: Reply[];
}

export interface ChatCall {
  messages: { role: string; content: string }[];
  tools: { name: string }[];
}

export async function installWallet(page: Page, script: WalletScript = {}) {
  await page.addInitScript((wallet: WalletScript) => {
    const link = { connected: true, providerName: 'Carteira de teste', model: 'modelo-simulado' };
    const chats: unknown[] = [];
    Object.assign(window, { __chats: chats });
    let approved = wallet.approved ?? false;
    let turn = 0;

    const fail = (code: string, extra: object = {}) => Object.assign(new Error(code), { code, ...extra });

    const provider = {
      isAIWallet: true,
      name: 'AI Wallet',
      host: 'extension',
      onLink: () => () => undefined,
      async request(
        method: string,
        params: unknown,
        onEvent?: (event: object) => void,
        signal?: AbortSignal,
      ): Promise<unknown> {
        if (method === 'status') return approved ? link : { connected: false };
        if (method === 'disconnect') {
          approved = false;
          return { connected: false };
        }
        if (method === 'connect') {
          if (wallet.onConnect === 'decline') throw fail('site_declined', { reason: 'declined' });
          approved = true;
          return link;
        }
        if (method !== 'chat') throw new Error(`unexpected method ${method}`);

        chats.push(structuredClone(params));
        const reply = wallet.replies?.[turn++] ?? { text: 'Resposta simulada.' };
        if ('errorCode' in reply) throw fail(reply.errorCode);
        onEvent?.({ kind: 'start', providerName: link.providerName, model: link.model });
        const done = (content: string, toolCalls?: object[]) => ({
          message: { role: 'assistant', content, ...(toolCalls ? { toolCalls } : {}) },
          finishReason: toolCalls ? 'toolCalls' : 'stop',
          model: link.model,
        });
        if ('search' in reply) {
          return done('', [{ id: `call-${turn}`, name: 'search_faq', arguments: { busca: reply.search } }]);
        }
        const text = 'hang' in reply ? reply.hang : reply.text;
        for (const piece of text.match(/.{1,12}/gs) ?? []) {
          await new Promise((resolve) => setTimeout(resolve, 5));
          onEvent?.({ kind: 'text', delta: piece });
        }
        if ('hang' in reply) {
          await new Promise((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)));
        }
        return done(text);
      },
    };
    Object.defineProperty(window, 'aiwallet', { value: Object.freeze(provider) });
  }, script);
}

export const chatCalls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __chats: ChatCall[] }).__chats);

// The SDK's own warning while the site has no key. It is expected in this build and nothing else is.
const EXPECTED_WARNING = /this page has no TensorPass site key/;

/**
 * Every test fails on a console error or warning, on a policy violation, on an uncaught exception, and on a
 * request that leaves the page's own origin (which is also blocked, so the tests can never reach a real service).
 */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      page.on('console', (message) => {
        const type = message.type();
        if ((type === 'error' || type === 'warning') && !EXPECTED_WARNING.test(message.text())) {
          problems.push(`console ${type}: ${message.text()}`);
        }
      });
      page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
      // Something the policy blocked does not always reach the console: the browser's own event does.
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          // eslint-disable-next-line no-console -- the console is how the test hears about it
          console.error(`CSP violation: ${event.violatedDirective} ${event.blockedURI}`);
        });
      });
      await page.route(
        (url) => url.origin !== new URL(baseURL!).origin,
        (route) => {
          problems.push(`outside request: ${route.request().url()}`);
          return route.abort();
        },
      );
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const chatBox = (page: Page) => page.getByPlaceholder('Ex.: minha impressora não imprime');
export const assistant = (page: Page) => page.locator('#assistente');

export async function ask(page: Page, question: string) {
  await chatBox(page).fill(question);
  // The button, not Enter: on a phone, Enter starts a new line.
  await assistant(page).getByRole('button', { name: 'Enviar' }).click();
}

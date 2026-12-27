# SupportDesk AI

**Live demo: <https://aiconnect-supportdesk-demo.vercel.app>**

A support website in Brazilian Portuguese for a small IT shop, with an AI assistant that runs on **each visitor's own AI account** through [TensorPass AI Connect](https://github.com/tensorpass/aiconnect).

Built as a demonstration for a Support Specialist application. The shop, its plans, prices and opening hours are fictional, and the page says so.

![Home page: a search box and the five most common problems](docs/screenshots/home.png)

## What it does

| Area | Behaviour |
| --- | --- |
| Search | Articles appear while the visitor types. No AI and no account needed. |
| Assistant | A chat that searches the knowledge base through two tools before it answers. Under each answer: the articles it read, and a way to reach a person. |
| Knowledge base | 13 articles in 7 categories: Windows not booting, printers, slow PC, AnyDesk/TeamViewer and phone scams, Wi-Fi, Microsoft 365, backup. |
| Tickets | Name, WhatsApp, category, urgency and description, validated with field errors. Saved in the visitor's browser only, with an honest "nothing was sent" message. |
| Status | Only what the page can really check: the visitor's connection, local storage, the AI connection. Shop hours are labelled as an example. |
| Plans | Three example plans that prefill the ticket form. |

There are no testimonials, no invented customer numbers and no invented phone number.

## Why AI Connect

A small shop cannot predict what a public AI chat will cost, and it should not have to guard an API key in a static site.

- **The visitor's own AI answers.** With the AI Wallet browser extension or the TensorPass phone app, the visitor uses the ChatGPT, Claude, Gemini or other account they already have.
- **The site pays nothing per answer.** There is no server that calls a model.
- **The site holds no provider key.** With the wallet, the page never sees one. With a direct web sign-in (OpenRouter, or TensorPass when a site key is set), the token is kept in the visitor's own browser, within reach of the page's scripts. The page says this to the visitor.

Which path a visitor gets:

| Visitor | What answers |
| --- | --- |
| Has AI Wallet or the TensorPass app | The account they chose in the wallet |
| No wallet, site has a site key | Free answers from TensorPass (3 per 24 hours per visitor), then Sign in with TensorPass or OpenRouter |
| No wallet, no site key | Sign in with OpenRouter, or install the wallet |

![The connect step shown to a visitor without a wallet](docs/screenshots/no-wallet.png)

> Without a site key. With one, the visitor gets the free answers first and Sign in with TensorPass is offered too.

## The assistant

![An answer with the knowledge base lookup, its sources and the escalation card](docs/screenshots/assistant.png)

> This screenshot uses the **test wallet** of the end-to-end suite: the answer is the text of the article, played back by the test. It shows the interface, not the quality of a real model.

- **Tools in the browser.** `search_faq` and `get_article` read the bundled knowledge base. A tool source is any object with `listTools` and `callTool`, so there is no MCP server to run (React quickstart, "Try it without a server").
- **Sources come from tool results, not from the model's words.** The links under an answer are the articles the tools returned. If none was read, the page says the answer did not come from the knowledge base.
- **Every answer ends with "Ainda precisa de ajuda?"**, including stopped, failed and blocked ones. The page draws that card, so it does not depend on the model remembering to write it.
- **Guards.** A topic scope, Portuguese prompt-injection patterns (the built-in question guard does not read Portuguese), an allowlist of link hosts and a length limit. These reduce misuse. They do not guarantee what a model writes.

## Architecture

A static Vite + React + TypeScript site. No backend, no database, no analytics of its own.

```text
Browser
├── React app (index.html)
│   ├── faq/        knowledge base (typed data) and accent-insensitive search
│   ├── ai/         AiConnect client, chat, tools, guards, PT-BR texts
│   ├── tickets/    zod validation, localStorage, form and list
│   └── status/, plans/, layout/, styles/
└── callback.html   finishes a sign-in without loading the app

AI requests leave the browser through the SDK only:
  AI Wallet extension / TensorPass app  ──►  the visitor's provider
  or a web sign-in / free answers       ──►  openrouter.ai, plan.tensorpass.app
```

The production build is served with a Content-Security-Policy that allows scripts, fonts and styles from the site itself and connections to TensorPass, OpenRouter and the TensorPass app's local ports. The policy lives in `security-headers.ts` (used by `vite preview`) and `vercel.json`, and a test fails if the two drift apart.

## Run it locally

Requirements: Node.js 24.15 or later (the build alone works from 22.12).

```bash
npm ci
cp .env.example .env.local   # optional, see the next section
npm run dev                  # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serves the build with the production security headers |
| `npm run lint` | ESLint with no warnings allowed |
| `npm run test:coverage` | Unit and component tests |
| `npx playwright install chromium` | Once, before the end-to-end tests |
| `npm run e2e` | Builds, serves and tests the site on desktop and mobile viewports |
| `npm run check` | Lint, tests with coverage, build and end-to-end in a row |

`SCREENSHOTS=1 npm run e2e -- screenshots` (bash) regenerates the images of this README. `E2E_BASE_URL=https://your-site npm run e2e` runs the end-to-end suite against a published copy that has no site key.

## Site key, step by step

The site works without a key. The key turns on the free answers and Sign in with TensorPass. It is **public** (like a publishable key), works on one domain and on `localhost`, and can be revoked. Full reference: [Site key](https://tensorpass.app/docs/quickstart/site-key).

1. **Deploy first**, so you know the domain, for example `my-supportdesk.vercel.app`.
2. **Create the key**, one of two ways:
   - Web: open <https://plan.tensorpass.app/sites>, sign in (Google, GitHub, email code or passkey), type the domain, press **Next**, create and copy the key.
   - Terminal: `npx @tensorpass/aiconnect site-key my-supportdesk.vercel.app` opens the sign-in in your browser and prints the key.
3. **Give it to the build.** Locally, in `.env.local`:
   ```bash
   VITE_TENSORPASS_SITE_KEY=tpk_your_key
   ```
   On Vercel: Project → Settings → Environment Variables, same name.
4. **Rebuild or redeploy.** Vite writes the value into the files at build time.
5. **Check it** by hand, in a normal browser without the wallet: ask a question and look for the free answer count. Automated browsers get no free answers, by design.

With a key, the SDK also tells TensorPass when the page loads and when a visitor connects an AI account (it is how the Explore list works). The footer of the page says so.

Optional: `VITE_SUPPORT_WHATSAPP` (digits with country and area code) shows WhatsApp links. Left empty, the page shows none.

> TensorPass's Explore list does not include shared hosts such as `vercel.app`. The key still works for the chat. A listing needs a domain of your own.

## Testing

- 117 unit and component tests (Vitest, Testing Library), about 99% line coverage and 93% branch coverage.
- 29 end-to-end scenarios, each on a desktop and a Pixel 7 viewport (Playwright, against the production build): the no-wallet path, a grounded answer with tool calls, connect and disconnect, a declined approval, a provider outage, stopping an answer, a blocked injection and a blocked link, search, ticket validation and storage errors, keyboard use, reduced motion, no horizontal scroll from 320 px up, and automated WCAG 2.2 AA checks (axe).
- An end-to-end test fails on any console error, unexpected warning, Content-Security-Policy violation, or request to another origin.

The AI in these tests is a stand-in for `window.aiwallet`. No test calls a real model.

## Lessons learned

1. **A strict CSP can break only in production.** Vite inlined a 2 kB font subset as a `data:` URL, which `font-src 'self'` blocked. The development server never showed it. The fix was `assetsInlineLimit: 0`, not a looser policy.
2. **A Portuguese product needs all four message sets.** The SDK has no Portuguese locale. Replacing only the chat strings leaves English in the connect window and the error messages.
3. **Tool argument names are user interface.** The chat shows them in the activity line, so they are Portuguese words (`busca`, `artigo`).
4. **Manual chunking can undo lazy loading.** Grouping the SDK into one chunk pulled parts it loads on demand into the first load.
5. **A policy violation can be silent.** `zod` tries `new Function` to parse faster. The policy refuses it, `zod` catches the error, the console stays clean and every test passed, yet the browser reported a violation. The tests now listen for `securitypolicyviolation`, and `z.config({ jitless: true })` stops the attempt.
6. **Mobile is a different flow.** On touch devices Enter inserts a new line, and a visitor without a wallet is offered the phone app instead of the extension. Testing only a desktop viewport would miss both.

![Ticket form on success: saved in this browser, nothing was sent](docs/screenshots/ticket-saved.png)

<p>
  <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="260">
  <img src="docs/screenshots/mobile-assistant.png" alt="Assistant on a phone" width="260">
</p>

The phone picture of the assistant uses the test wallet too.

## Honest limitations

- **The real AI path is not covered by automated tests.** It was checked by hand: a free answer on the live site, in Brave on Windows, searched the knowledge base, opened the article and answered in Portuguese with its steps. The wallet and the sign-in paths have not been tried with a real account.
- **The model can be wrong.** The system prompt and the guards ask it to answer from the articles. They cannot force it.
- **No backend.** A ticket stays in the visitor's browser. The shop receives nothing unless the visitor copies it or, with a WhatsApp number configured, sends it.
- **The knowledge base was written for this demo** around common support cases. It is not an export of a real ticket history, and a technician should review it before real use.
- **Free answers** go to free models whose providers may train on the text. The page warns visitors about this when a site key is set.
- **Free answers and tool arguments.** An argument can arrive wrapped in a stray tag ([tensorpass/aiconnect#1729](https://github.com/tensorpass/aiconnect/issues/1729)). The tools strip it, but the activity line may still show it.
- **Browsers.** Automated tests run in Chromium (desktop and emulated Pixel 7). Not tested on Firefox, Safari, real phones or by hand with a screen reader.
- **Weight.** The main script is about 170 kB gzipped, plus 68 kB for React. A lighter first load would mean loading the chat only when the visitor reaches it.

## License

[MIT](LICENSE)

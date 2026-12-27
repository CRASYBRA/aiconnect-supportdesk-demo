import { articleById } from '../src/faq/articles.ts';
import { ask, assistant, expect, installWallet, test } from './fixtures.ts';

// Regenerates the images of the README: SCREENSHOTS=1 npm run e2e -- screenshots
// The chat answer comes from the test wallet, and the README says so next to the image.
test.skip(!process.env.SCREENSHOTS, 'run with SCREENSHOTS=1 to regenerate the README images');
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const FOLDER = 'docs/screenshots';
// The header follows the scroll: in the picture of one section it would cover the section.
const STILL_HEADER = '.topbar { position: static !important; }';

// The words of the article the picture names as its source, so the two cannot disagree.
const ANSWER = articleById('impressora-offline')!
  .steps.slice(0, 4)
  .map((step, index) => `${index + 1}. ${step}`)
  .join('\n');

test('home', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.screenshot({ path: `${FOLDER}/${isMobile ? 'mobile-home' : 'home'}.png` });
});

test('assistant', async ({ page, isMobile }) => {
  await installWallet(page, { approved: true, replies: [{ search: 'impressora offline' }, { text: ANSWER }] });
  await page.goto('/');
  await ask(page, 'Minha impressora aparece offline');
  await expect(assistant(page).getByRole('button', { name: 'Parar' })).toBeHidden();
  await expect(assistant(page).getByText('ligue novamente.')).toBeVisible();
  await assistant(page).screenshot({ path: `${FOLDER}/${isMobile ? 'mobile-assistant' : 'assistant'}.png`, style: STILL_HEADER });
});

test('without a wallet', async ({ page, isMobile }) => {
  test.skip(isMobile, 'one image is enough');
  await page.goto('/');
  await ask(page, 'Meu computador está muito lento');
  await expect(assistant(page).getByRole('button', { name: 'Entrar com OpenRouter' })).toBeVisible();
  await assistant(page).screenshot({ path: `${FOLDER}/no-wallet.png`, style: STILL_HEADER });
});

test('ticket', async ({ page, isMobile }) => {
  test.skip(isMobile, 'one image is enough');
  await page.goto('/');
  await page.getByRole('button', { name: 'Salvar chamado' }).click();
  await page.locator('#chamado').screenshot({ path: `${FOLDER}/ticket-errors.png`, style: STILL_HEADER });
  await page.getByLabel('Seu nome').fill('Cliente Exemplo');
  await page.getByLabel('WhatsApp', { exact: true }).fill('(11) 98765-4321');
  await page.getByLabel('Categoria', { exact: true }).selectOption('impressora');
  await page.getByLabel('Descreva o problema').fill('A impressora aparece offline desde ontem. Já reiniciei o computador.');
  await page.getByRole('button', { name: 'Salvar chamado' }).click();
  await page.locator('#chamado').screenshot({ path: `${FOLDER}/ticket-saved.png`, style: STILL_HEADER });
});

test('whole page', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.screenshot({ path: `test-results/full-${isMobile ? 'mobile' : 'desktop'}.png`, fullPage: true });
});

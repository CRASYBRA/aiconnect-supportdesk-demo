import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { ask, assistant, expect, installWallet, test } from './fixtures.ts';

const TICKETS = '#chamado';

async function fillTicket(page: Page) {
  await page.getByLabel('Seu nome').fill('Maria Souza');
  await page.getByLabel('WhatsApp', { exact: true }).fill('(11) 98765-4321');
  await page.getByLabel('Categoria', { exact: true }).selectOption('impressora');
  await page.getByLabel('Descreva o problema').fill('A impressora aparece offline desde ontem.');
}

async function accessibilityProblems(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return result.violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(' | ')}`);
}

test('is served in Portuguese, under the production security headers', async ({ page }) => {
  const response = await page.goto('/');

  expect(response!.headers()['content-security-policy']).toContain("script-src 'self'");
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('[lang="en"]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu computador parou?');
});

test('the sign in return page loads cleanly', async ({ page }) => {
  const response = await page.goto('/callback.html');

  expect(response!.ok()).toBe(true);
  await page.waitForLoadState('networkidle');
});

test('the search finds articles without any AI', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Qual é o problema?').fill('minha impressora não imprime');
  await page.getByRole('list', { name: 'Artigos encontrados' }).getByRole('button', { name: /Impressora aparece offline/ }).click();

  await expect(page.locator('#artigo-impressora-offline')).toHaveAttribute('open', '');
});

test('the search asks for a question before sending it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Perguntar à IA' }).click();

  await expect(page.getByRole('alert')).toHaveText('Escreva o problema antes de perguntar.');
});

test('the knowledge base filters by category and text, and says when nothing matches', async ({ page }) => {
  await page.goto('/');
  const base = page.locator('#base');
  await base.getByRole('button', { name: 'Impressora', exact: true }).click();
  await expect(base.locator('details')).toHaveCount(2);

  await base.getByLabel('Pesquisar na base').fill('bitcoin');
  await expect(base.getByText('Nenhum artigo encontrado com esse filtro.')).toBeVisible();
  await base.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(base.locator('details')).toHaveCount(13);
});

test('the form shows every error and focuses the first one', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Salvar chamado' }).click();

  await expect(page.locator(TICKETS).getByRole('alert')).toHaveText('Faltam corrigir 4 campos.');
  await expect(page.getByLabel('Seu nome')).toBeFocused();
  await expect(page.getByLabel('Seu nome')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Seu nome')).toHaveAccessibleDescription('Informe seu nome, de 3 a 80 caracteres.');
});

test('a ticket is kept in this browser, survives a reload and can be deleted', async ({ page }) => {
  await page.goto('/');
  await fillTicket(page);
  await page.getByRole('button', { name: 'Salvar chamado' }).click();

  const section = page.locator(TICKETS);
  await expect(section.getByRole('status').filter({ hasText: 'salvo neste navegador' })).toBeVisible();
  await expect(section.getByText('Nada foi enviado', { exact: false })).toBeVisible();
  await expect(page.getByLabel('Seu nome')).toHaveValue('');

  await page.reload();
  const saved = section.getByRole('listitem').filter({ hasText: 'A impressora aparece offline desde ontem.' });
  await expect(saved).toContainText(/SD-\d{8}-[0-9A-F]{4}/);

  await saved.getByRole('button', { name: /^Excluir chamado/ }).click();
  await expect(saved).toBeVisible();
  await saved.getByRole('button', { name: /^Confirmar exclusão/ }).click();
  await expect(section.getByText('Nenhum chamado salvo neste navegador.')).toBeVisible();
});

test('a blocked storage is reported instead of a false success', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await page.goto('/');
  await fillTicket(page);
  await page.getByRole('button', { name: 'Salvar chamado' }).click();

  await expect(page.locator(TICKETS).getByRole('alert')).toContainText('armazenamento deste navegador está cheio');
  await expect(page.getByLabel('Seu nome')).toHaveValue('Maria Souza');
});

test('a plan button opens the form with the plan named', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Tenho interesse no plano Casa' }).click();

  await expect(page.getByLabel('Descreva o problema')).toHaveValue('Tenho interesse no plano Casa (valor de exemplo).');
  await expect(page.getByLabel('Categoria', { exact: true })).toHaveValue('outro');
});

test('the status reports the connection going down', async ({ page, context }) => {
  await page.goto('/');
  const internet = page.locator('#status .check').filter({ hasText: 'Sua internet' });
  await expect(internet).toContainText('Conectada');

  await context.setOffline(true);
  await expect(internet).toContainText('Sem conexão');
  await context.setOffline(false);
  await expect(internet).toContainText('Conectada');
});

test('the keyboard reaches the content, the search and an article', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Qual é o problema?')).toBeFocused();

  const summary = page.locator('#artigo-pc-lento summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#artigo-pc-lento')).toHaveAttribute('open', '');
});

// From the narrowest phone to a small laptop, on top of the two viewports of the projects.
for (const width of [320, 360, 768, 1024]) {
  test(`nothing overflows sideways at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.screenshot({ path: testInfo.outputPath('view.png') });
  });
}

test('animations are turned off for a visitor who asks for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const duration = await page.locator('.hero-copy > h1').evaluate((element) => getComputedStyle(element).animationName);
  expect(duration).toBe('none');
});

test.describe('accessibility (axe, WCAG 2.2 AA)', () => {
  // Entrance animations fade the text in: measure contrast on the final page.
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('the page as it loads', async ({ page }) => {
    await page.goto('/');
    expect(await accessibilityProblems(page)).toEqual([]);
  });

  test('with an answer, an open article and form errors', async ({ page }) => {
    await installWallet(page, {
      approved: true,
      replies: [{ search: 'impressora offline' }, { text: '1. Confira os cabos.' }],
    });
    await page.goto('/');
    await ask(page, 'Minha impressora aparece offline');
    await expect(assistant(page).getByText('Ainda precisa de ajuda?')).toBeVisible();
    await page.locator('#artigo-backup summary').click();
    await page.getByRole('button', { name: 'Salvar chamado' }).click();

    expect(await accessibilityProblems(page)).toEqual([]);
  });

  test('with the connect window open', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('complementary', { name: 'Sua IA' }).getByRole('button', { name: 'Conectar sua IA' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    expect(await accessibilityProblems(page)).toEqual([]);
  });
});

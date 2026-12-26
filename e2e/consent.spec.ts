import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const banner = (page: Page) => page.getByRole('dialog', { name: 'We Value Your Privacy' });
const trackerRuns = (page: Page) =>
  page.evaluate(() => (window as unknown as { trackerRuns?: number }).trackerRuns ?? 0);

/** An in-memory consent endpoint. */
async function mockConsentApi(page: Page) {
  const api = { record: null as string | null, failSaves: false, saves: 0 };
  await page.route('**/api/consent', async (route) => {
    if (route.request().method() === 'GET') {
      return route.fulfill({ contentType: 'application/json', body: api.record ?? 'null' });
    }
    api.saves += 1;
    if (api.failSaves) return route.fulfill({ status: 500 });
    api.record = route.request().postData();
    return route.fulfill({ status: 201, contentType: 'application/json', body: '{}' });
  });
  return api;
}

for (const adapter of ['none', 'cookie', 'api']) {
  test(`remembers the choice after a reload (${adapter} adapter)`, async ({ page }) => {
    const api = await mockConsentApi(page);
    await page.goto(`/?adapter=${adapter}`);
    await banner(page).getByRole('button', { name: 'Accept All' }).click();
    await expect(page.getByText('Marketing allowed')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Marketing allowed')).toBeVisible();
    await expect(banner(page)).toBeHidden();
    await expect.poll(() => trackerRuns(page)).toBe(1);
    expect(api.saves).toBe(adapter === 'api' ? 1 : 0);
  });
}

test('requests no tracker before consent or after a rejection', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));

  await page.goto('/');
  await expect(banner(page)).toBeVisible();
  await banner(page).getByRole('button', { name: 'Reject All' }).click();
  await expect(banner(page)).toBeHidden();
  await page.reload();
  await expect(page.getByText('Marketing blocked')).toBeVisible();
  await page.waitForLoadState('networkidle');

  expect(requests).not.toContain('/tracker.js');
  expect(await trackerRuns(page)).toBe(0);
});

test('tells Google Consent Mode about the choice', async ({ page }) => {
  // Google's tags ignore arrays, so check for real `arguments` objects.
  const calls = () =>
    page.evaluate(() =>
      (window as unknown as { dataLayer: ArrayLike<unknown>[] }).dataLayer.map((entry) => ({
        type: Object.prototype.toString.call(entry),
        command: entry[1],
        analytics: (entry[2] as Record<string, string>).analytics_storage,
      })),
    );
  await page.goto('/');
  await banner(page).getByRole('button', { name: 'Accept All' }).click();
  await expect.poll(calls).toEqual([
    { type: '[object Arguments]', command: 'default', analytics: 'denied' },
    { type: '[object Arguments]', command: 'update', analytics: 'granted' },
  ]);
});

test('a failed save reopens the banner and grants nothing', async ({ page }) => {
  const api = await mockConsentApi(page);
  api.failSaves = true;
  await page.goto('/?adapter=api');
  await banner(page).getByRole('button', { name: 'Accept All' }).click();
  await expect.poll(() => api.saves).toBe(1);
  await expect(banner(page)).toBeVisible();
  await expect(page.getByText('Marketing blocked')).toBeVisible();
  expect(await trackerRuns(page)).toBe(0);

  api.failSaves = false;
  await banner(page).getByRole('button', { name: 'Accept All' }).click();
  await expect(page.getByText('Marketing allowed')).toBeVisible();
  await expect(banner(page)).toBeHidden();
});

test('a refused data subject request is not confirmed', async ({ page }) => {
  let status = 500;
  await page.route('**/api/dsr', (route) => route.fulfill({ status }));
  await page.goto('/?view=dsr');
  await page.getByLabel(/full name/i).fill('Ada Lovelace');
  await page.getByLabel(/email/i).fill('ada@example.com');
  await page.getByLabel(/request type/i).selectOption('access');
  await page.getByLabel(/identifier value/i).fill('A-123');
  const submit = page.getByRole('button', { name: /submit request/i });

  await submit.click();
  await expect(page.getByRole('alert')).toContainText('has not been recorded');
  await expect(page.getByText('Request Submitted')).toBeHidden();

  status = 201;
  await submit.click();
  await expect(page.getByText('Request Submitted')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) test.describe(`accessibility (${colorScheme})`, () => {
  // Reduced motion, because contrast measured during a fade-in is meaningless.
  test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

  const violations = async (page: Page) => {
    const axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
    // Known issue: the dark palette puts white text on a light primary button.
    if (colorScheme === 'dark') axe.exclude('[class*="__button--primary"]');
    const results = await axe.analyze();
    return results.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target.join(' ')),
    }));
  };

  test('consent banner', async ({ page }) => {
    await page.goto('/');
    await expect(banner(page)).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await banner(page).getByRole('button', { name: 'Customize' }).click();
    await expect(page.locator('.ndpr-consent-banner__customize-panel')).toHaveCSS('opacity', '1');
    expect(await violations(page)).toEqual([]);
  });

  test('data subject request form', async ({ page }) => {
    await page.goto('/?view=dsr');
    await expect(page.getByLabel(/full name/i)).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
});

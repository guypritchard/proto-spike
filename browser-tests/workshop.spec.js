import { test, expect } from '@playwright/test';

test('workshop edits safely, provides fallback and resets on a narrow viewport', async ({ page, context }) => {
  await context.grantPermissions([]);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/gallery/');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } }));
  await page.getByLabel('Label', { exact: true }).fill('<img src=x onerror=alert(1)>');
  await expect(page.locator('[data-ux-id="workshop-preview"] button')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(page.locator('[data-ux-id="workshop-preview"] img')).toHaveCount(0);
  await page.getByRole('button', { name: 'Copy JSX' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Could not copy JSX' })).toBeVisible();
  await expect(page.getByLabel('Generated JSX')).toHaveValue(/<img src=x/);
  await page.getByRole('button', { name: 'Copy agent brief' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Could not copy agent brief' })).toBeVisible();
  await expect(page.getByLabel('Agent handoff brief')).toHaveValue(/actual host/);
  await page.getByLabel('Starting control').selectOption('SegmentedControl');
  await page.getByLabel('Options (comma separated)').fill('One, Two');
  await expect(page.locator('[data-ux-id="workshop-preview"]').getByRole('radio')).toHaveCount(2);
  await page.getByRole('button', { name: 'Reset defaults' }).click();
  await expect(page.getByLabel('Label', { exact: true })).toHaveValue('Review draft');
});

test('workshop reports successful clipboard writes only after completion', async ({ page }) => {
  await page.goto('/gallery/');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: text => { window.copiedWorkshopText = text; return Promise.resolve(); } } }));
  await page.getByRole('button', { name: 'Copy agent brief' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'agent brief copied.' })).toBeVisible();
  expect(await page.evaluate(() => window.copiedWorkshopText)).toContain('actual host');
});

test('new examples support native keyboard and caller-controlled navigation', async ({ page }) => {
  await page.goto('/gallery/');
  const example = page.locator('#more-controls');
  await example.getByText('Why prototype?').focus();
  await page.keyboard.press('Enter');
  await expect(example.getByText('Discuss the idea before committing to a design.')).toBeVisible();
  await example.getByRole('radio', { name: 'Compact' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(example.getByRole('radio', { name: 'Spacious' })).toBeChecked();
  await example.getByRole('button', { name: 'Next' }).click();
  await expect(example.getByText('Page 2 of 3')).toBeVisible();
});

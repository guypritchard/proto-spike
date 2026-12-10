import { test, expect } from '@playwright/test';

test('production gallery works under the repository base', async ({ page }) => {
  const failed = [];
  page.on('response', response => {
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
  });
  await page.goto('/proto-spike/');
  await expect(page).toHaveURL(/\/proto-spike\/gallery\/$/);
  await page.goto('/proto-spike/gallery/#workshop');
  await expect(page.locator('#workshop')).toBeInViewport();
  await page.getByLabel('Starting control').selectOption('TextInput');
  await page.locator('#workshop').getByLabel('Label', { exact: true }).fill('Review title');
  await expect(page.locator('[data-ux-id="workshop-preview"]').getByLabel('Review title')).toBeVisible();
  await expect(page.getByLabel('Generated JSX')).toHaveValue(/Review title/);
  await expect(page.locator('link[rel="stylesheet"]')).not.toHaveCount(0);
  const overview = page.getByRole('tab', { name: 'Overview' });
  await overview.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Details' })).toBeFocused();
  await page.getByRole('button', { name: 'Open dialog' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByLabel('Enable review').check();
  const host = page.locator('#ux-proposal-discussion-host');
  await expect(host).toHaveCount(1);
  await expect(host.locator('link[rel="stylesheet"]')).toHaveCount(1);
  await host.getByRole('button', { name: 'UX notes 0', exact: true }).click();
  await host.getByRole('button', { name: 'Pick elements', exact: true }).click();
  await page.keyboard.press('Escape');
  expect(failed).toEqual([]);
});

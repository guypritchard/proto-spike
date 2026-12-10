import { test, expect } from '@playwright/test';

test('direct links scroll to their gallery section after rendering', async ({ page }) => {
  await page.goto('/gallery/#forms');
  const section = page.locator('#forms');
  await expect(section).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test('gallery controls validate, tabs use keyboard and native dialog restores focus', async ({ page }) => {
  await page.goto('/gallery/');
  await page.getByRole('button', { name: 'Save project' }).click();
  await expect(page.getByText('Enter a project name.', { exact: true })).toBeVisible();
  await page.getByLabel('Project name').fill('Prototype');
  await page.getByRole('button', { name: 'Save project' }).click();
  await expect(page.getByText('Saved locally for this demo.')).toBeVisible();
  const overview = page.getByRole('tab', { name: 'Overview' });
  await overview.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Details' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('arrow keys');
  const opener = page.getByRole('button', { name: 'Open dialog' });
  await opener.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(opener).toBeFocused();
});

test('narrow gallery and opt-in review picking', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/gallery/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByLabel('Enable review').check();
  const host = page.locator('#ux-proposal-discussion-host');
  await expect(host).toHaveCount(1);
  await page.getByLabel('Project name').scrollIntoViewIfNeeded();
  await host.getByRole('button', { name: 'UX notes 0', exact: true }).click();
  await host.getByRole('button', { name: 'Pick elements', exact: true }).click();
  const box = await page.getByLabel('Project name').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(host.getByRole('button', { name: 'Write note', exact: true })).toBeEnabled();
  await page.keyboard.press('Escape');
});

test('controls stylesheet leaves unrelated proposed tab panels alone', async ({ page }) => {
  await page.goto('/gallery/');
  const padding = await page.evaluate(() => {
    const region = document.createElement('section');
    region.setAttribute('data-ux-proposed', '');
    region.innerHTML = '<div role="tabpanel">Host panel</div>';
    document.body.append(region);
    const result = getComputedStyle(region.firstElementChild).padding;
    region.remove();
    return result;
  });
  expect(padding).toBe('0px');
});

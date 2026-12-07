import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const key = 'ux-proposal-discussions.v1.browser-fixture';
const overlay = page => page.locator('#ux-proposal-discussion-host');
const button = (page, name) => overlay(page).getByRole('button', { name, exact: true });

async function enable(page) {
  await page.goto('/browser-fixture/');
  await page.getByRole('button', { name: 'Enable overlay' }).click();
  await expect(overlay(page)).toHaveCount(1);
}
async function pick(page, names) {
  await button(page, 'UX notes 0').click();
  await button(page, 'Pick elements').click();
  for (const name of names) {
    const box = await page.locator(`[data-ux-id="${name}"]`).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }
  await button(page, 'Write note').click();
}

test('StrictMode, normal host actions, rerender and disable', async ({ page }) => {
  await page.goto('/browser-fixture/');
  await expect(overlay(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'alpha' }).click();
  await expect(page.getByTestId('count')).toHaveText('1');
  await page.getByRole('button', { name: 'Enable overlay' }).click();
  await expect(overlay(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Rerender 0' }).click();
  await page.getByRole('button', { name: 'alpha' }).click();
  await expect(page.getByTestId('count')).toHaveText('2');
  await page.getByRole('button', { name: 'Disable overlay' }).click();
  await expect(overlay(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'alpha' }).click();
  await expect(page.getByTestId('count')).toHaveText('3');
});

test('multi-target notes stay local, follow stable anchors, reload, reply and export', async ({ page }) => {
  const external = [];
  page.on('request', request => {
    if (!request.url().startsWith('http://127.0.0.1:4173/') && !request.url().startsWith('blob:')) external.push(request.url());
  });
  await enable(page);
  await pick(page, ['alpha', 'beta']);
  await expect(page.getByTestId('count')).toHaveText('0');
  await overlay(page).getByLabel('Discussion note').fill('Fixture note');
  await button(page, 'Save note').click();
  await expect(overlay(page).getByText('Fixture note', { exact: true })).toBeVisible();
  await button(page, 'Close').click();
  const pins = overlay(page).locator('.ux-pin');
  await expect(pins).toHaveCount(2);
  await overlay(page).getByRole('button', { name: 'Open UX note 1 on alpha' }).click();
  await expect(overlay(page).getByText('Fixture note', { exact: true })).toBeVisible();
  await button(page, 'Close').click();
  await page.getByRole('button', { name: 'Reorder' }).click();
  await expect(pins).toHaveCount(2);
  const pin = overlay(page).getByRole('button', { name: 'Open UX note 1 on alpha' });
  await expect.poll(async () => Math.abs((await pin.boundingBox()).x - (await page.locator('[data-ux-id="alpha"]').boundingBox()).x)).toBeLessThan(100);
  await page.getByRole('button', { name: 'Toggle targets' }).click();
  await expect(pins).toHaveCount(0);
  await page.getByRole('button', { name: 'Toggle targets' }).click();
  await expect(pins).toHaveCount(2);
  await page.getByRole('link', { name: 'Navigate' }).click();
  await expect(pins).toHaveCount(0);
  await page.evaluate(() => { location.hash = ''; });
  await expect(pins).toHaveCount(2);
  await page.reload();
  await page.getByRole('button', { name: 'Enable overlay' }).click();
  await expect(pins).toHaveCount(2);
  await overlay(page).getByRole('button', { name: 'Open UX note 1 on beta' }).click();
  await overlay(page).getByLabel('Add a reply').fill('Fixture reply');
  await button(page, 'Add reply').click();
  await expect(overlay(page).getByText('Fixture reply')).toBeVisible();
  await button(page, 'All notes').click();
  const downloadPromise = page.waitForEvent('download');
  await button(page, 'Export JSON').click();
  const data = JSON.parse(await readFile(await (await downloadPromise).path(), 'utf8'));
  expect(data.threads[0].targets.map(target => target.selector)).toEqual(['[data-ux-id=alpha]', '[data-ux-id=beta]']);
  expect(data.threads[0].entries.map(entry => entry.text)).toEqual(['Fixture note', 'Fixture reply']);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([key]);
  expect(external).toEqual([]);
});

test('keyboard picking, cancellation and composition at narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await enable(page);
  await button(page, 'UX notes 0').focus();
  await page.keyboard.press('Enter');
  await button(page, 'Pick elements').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(button(page, 'Pick elements')).toBeVisible();
  await button(page, 'Pick elements').click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  await expect(button(page, 'Write note')).toBeEnabled();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await overlay(page).getByLabel('Discussion note').fill('Keyboard note');
  await button(page, 'Save note').click();
  await expect(overlay(page).getByText('Keyboard note')).toBeVisible();
  await button(page, 'All notes').click();
  await button(page, 'Export JSON').focus();
  const downloadPromise = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  expect(JSON.parse(await readFile(await (await downloadPromise).path(), 'utf8')).threads[0].entries[0].text).toBe('Keyboard note');
});

test('storage write failure displays warning and retains draft', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () { throw new Error('Storage unavailable'); };
  });
  await enable(page);
  await pick(page, ['alpha']);
  await overlay(page).getByLabel('Discussion note').fill('Unsaved fixture draft');
  await button(page, 'Save note').click();
  await expect(overlay(page).getByText(/Could not save/)).toBeVisible();
  await expect(overlay(page).getByLabel('Discussion note')).toHaveValue('Unsaved fixture draft');
});

test('storage read failure is shown without losing the current draft', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = function () { throw new Error('Storage unavailable'); };
  });
  await enable(page);
  await pick(page, ['alpha']);
  await overlay(page).getByLabel('Discussion note').fill('Draft when reads fail');
  await button(page, 'Save note').click();
  await expect(overlay(page).getByText(/Saved notes could not be loaded/)).toBeVisible();
  await expect(overlay(page).getByLabel('Discussion note')).toHaveValue('Draft when reads fail');
});

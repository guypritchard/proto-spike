import { test, expect } from '@playwright/test';

for (const width of [375, 1280]) {
  test(`prototype panel preserves host interactions and picking at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/gallery/#prototype-panel');
    const panel = page.locator('[data-ux-id="appearance-panel"]');
    const input = panel.getByLabel('Accent color');
    const submit = panel.getByRole('button', { name: 'Save appearance' });
    await input.fill('#ff0000');
    await submit.click();
    await expect(panel.locator('p[role="status"]')).toHaveText('Saved color: #ff0000');
    await input.fill('#00ff00');
    await page.getByLabel('Enable review').check();
    const host = page.locator('#ux-proposal-discussion-host');
    await host.getByRole('button', { name: 'UX notes 0', exact: true }).click();
    await host.getByRole('button', { name: 'Pick elements', exact: true }).click();
    await panel.scrollIntoViewIfNeeded();
    const panelBox = await panel.boundingBox();
    await page.mouse.click(panelBox.x + 5, panelBox.y + 5);
    await submit.scrollIntoViewIfNeeded();
    const box = await submit.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(host.getByRole('button', { name: 'Write note', exact: true })).toBeEnabled();
    await expect(panel.locator('p[role="status"]')).toHaveText('Saved color: #ff0000');
    await page.keyboard.press('Escape');
    await submit.click();
    await expect(panel.locator('p[role="status"]')).toHaveText('Saved color: #00ff00');
  });
}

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

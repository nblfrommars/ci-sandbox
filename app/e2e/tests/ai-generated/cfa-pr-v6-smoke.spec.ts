import { expect, test } from '@playwright/test';

test('cfa generated pr smoke: counter is visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('counter-button')).toBeVisible();
});

import { test, expect } from '@playwright/test';

test('reset clears the incremented counter', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Count is 0', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Count is 1', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reset', exact: true })).toBeVisible();
  const reset = page.getByRole('button', { name: 'Reset', exact: true });
  await expect(reset, 'Staging confirmed the button named Reset is visible').toBeVisible({ timeout: 2000 });
  await reset.click();
  await expect(page.getByRole('button', { name: 'Count is 0', exact: true })).toBeVisible();
});


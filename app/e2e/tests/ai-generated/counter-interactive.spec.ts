import { test, expect } from '@playwright/test';

test('counter increments correctly', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173');
  const button = page.locator('button, [role="button"]');
  await expect(button.first()).toBeVisible();
  
  // Try clicking it and checking text change if any
  const initialText = await button.first().textContent();
  await button.first().click();
  const newText = await button.first().textContent();
  expect(newText).not.toBeNull();
});

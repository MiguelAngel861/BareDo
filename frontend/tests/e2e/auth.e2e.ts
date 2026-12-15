import { expect, test } from '@playwright/test';

test('register, logout, and login with existing user', async ({ page }) => {
  const username = `e2e_user_${Date.now()}`;
  const password = 'E2eTest123!';

  await page.goto('/register');
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.fill('#confirm-password', password);
  await page.click('#submit-btn');
  await expect(page).toHaveURL('/');
  await expect(page.locator('#auth-status')).toContainText(username);

  await page.click('#logout-btn');
  await expect(page).toHaveURL('/login');

  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('#submit-btn');

  await expect(page).toHaveURL('/');
  await expect(page.locator('#auth-status')).toContainText(username);
});

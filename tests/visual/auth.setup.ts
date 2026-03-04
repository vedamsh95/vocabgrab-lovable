import { expect, test } from '@playwright/test';

const authStatePath = 'tests/visual/.auth/user.json';

test('authenticate for protected visual routes', async ({ page }) => {
  const email = process.env.VISUAL_AUTH_EMAIL;
  const password = process.env.VISUAL_AUTH_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Protected visual tests require VISUAL_AUTH_EMAIL and VISUAL_AUTH_PASSWORD.',
    );
  }

  await page.goto('/login', { waitUntil: 'domcontentloaded' });

  await page.getByRole('textbox', { name: /email/i }).fill(email);
  await page.getByRole('textbox', { name: /password/i }).fill(password);

  await Promise.all([
    page.waitForURL((url) => !url.pathname.startsWith('/login')),
    page.getByRole('button', { name: /sign in/i }).click(),
  ]);

  await expect(page).not.toHaveURL(/\/login/);

  await page.context().storageState({ path: authStatePath });
});

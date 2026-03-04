import { test, expect } from '@playwright/test';

const publicRoutes = ['/', '/login', '/auth/reset-password'];

const protectedRoutes = [
  '/dashboard',
  '/library',
  '/study',
  '/reading',
  '/import',
  '/analytics',
  '/profile',
  '/roleplay',
  '/prosody',
  '/blueprints',
  '/cheat-codes',
  '/bloom',
  '/admin',
  '/onboarding',
];

const useAuthenticatedSet = process.env.VISUAL_INCLUDE_PROTECTED === '1';
const routesToCapture = useAuthenticatedSet ? [...publicRoutes, ...protectedRoutes] : publicRoutes;

const slug = (route: string) => {
  if (route === '/') return 'root';
  return route.replace(/^\//, '').replace(/[^a-zA-Z0-9-]/g, '-');
};

test.describe('visual regression route snapshots', () => {
  test.beforeEach(async ({ page }) => {
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation: none !important;
          transition: none !important;
          caret-color: transparent !important;
        }
      `,
    });
  });

  for (const route of routesToCapture) {
    test(`captures ${route}`, async ({ page }, testInfo) => {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);

      const routeSlug = slug(route);
      const snapshotName = `${routeSlug}-${testInfo.project.name}-base.png`;
      await expect(page).toHaveScreenshot(snapshotName, { fullPage: true });
    });
  }
});

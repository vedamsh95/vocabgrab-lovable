import {
  defineConfig,
  devices,
  type PlaywrightTestConfig,
} from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
const includeProtected = process.env.VISUAL_INCLUDE_PROTECTED === '1';
const authStatePath = 'tests/visual/.auth/user.json';

const visualProjects: NonNullable<PlaywrightTestConfig['projects']> = [
  {
    name: 'mobile-portrait',
    use: {
      ...devices['Desktop Chrome'],
      browserName: 'chromium' as const,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      storageState: includeProtected ? authStatePath : undefined,
    },
  },
  {
    name: 'mobile-landscape',
    use: {
      ...devices['Desktop Chrome'],
      browserName: 'chromium' as const,
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      storageState: includeProtected ? authStatePath : undefined,
    },
  },
  {
    name: 'tablet-portrait',
    use: {
      ...devices['Desktop Chrome'],
      browserName: 'chromium' as const,
      viewport: { width: 768, height: 1024 },
      storageState: includeProtected ? authStatePath : undefined,
    },
  },
  {
    name: 'tablet-landscape',
    use: {
      ...devices['Desktop Chrome'],
      browserName: 'chromium' as const,
      viewport: { width: 1024, height: 768 },
      storageState: includeProtected ? authStatePath : undefined,
    },
  },
  {
    name: 'desktop',
    use: {
      ...devices['Desktop Chrome'],
      browserName: 'chromium' as const,
      viewport: { width: 1440, height: 900 },
      storageState: includeProtected ? authStatePath : undefined,
    },
  },
];

const projects: NonNullable<PlaywrightTestConfig['projects']> = includeProtected
  ? [
      {
        name: 'setup',
        testMatch: /auth\.setup\.ts/,
        use: {
          ...devices['Desktop Chrome'],
          browserName: 'chromium' as const,
        },
      },
      ...visualProjects.map((project) => ({
        ...project,
        dependencies: ['setup'],
      })),
    ]
  : visualProjects;

export default defineConfig({
  testDir: './tests/visual',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
      animations: 'disabled',
    },
  },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
    video: 'off',
    screenshot: 'only-on-failure',
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4173',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
  projects,
});

# Visual Regression Route Set

Use this route set for screenshot diff checks once visual regression tooling is enabled.

## Required Routes
- /dashboard
- /library
- /study
- /reading
- /import
- /analytics
- /profile
- /roleplay
- /prosody
- /blueprints
- /cheat-codes
- /bloom
- /admin
- /login
- /auth/reset-password
- /onboarding

## Required Viewports
- Mobile portrait: 390x844
- Mobile landscape: 844x390
- Tablet portrait: 768x1024
- Tablet landscape: 1024x768
- Desktop: 1440x900

## Capture States
- Base route loaded (no overlays)
- One representative modal/sheet open (if route supports overlays)
- Input-focused state for input-heavy routes (`/roleplay`, `/prosody`, `/import`)

## Naming Convention
`{routeSlug}-{viewport}-{state}.png`

Examples:
- `dashboard-desktop-base.png`
- `roleplay-mobile-portrait-sheet-open.png`
- `import-mobile-portrait-input-focused.png`

## Playwright Execution

- Install browser dependency:
	- `npm run visual:install`
- Capture / update baseline snapshots:
	- `npm run visual:update`
- Run diff checks against baseline:
	- `npm run visual:test`

### Protected Route Coverage

By default, visual tests capture public routes only (`/`, `/login`, `/auth/reset-password`).

To include protected routes, first capture an authenticated storage state:

- `VISUAL_AUTH_EMAIL=you@example.com VISUAL_AUTH_PASSWORD=your-password npm run visual:auth`

Then include protected routes when updating or checking snapshots:

- `VISUAL_INCLUDE_PROTECTED=1 npm run visual:update`
- `VISUAL_INCLUDE_PROTECTED=1 npm run visual:test`

You can run the full protected flows (auth setup + visual command) with:

- `VISUAL_AUTH_EMAIL=you@example.com VISUAL_AUTH_PASSWORD=your-password npm run visual:protected:update`
- `VISUAL_AUTH_EMAIL=you@example.com VISUAL_AUTH_PASSWORD=your-password npm run visual:protected:test`

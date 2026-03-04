# Release Readiness Checklist

Use this gate before any production release.

## Build + Quality Gates
- [ ] CI workflow `CI Quality Gates` is green on latest commit
- [ ] `lint` passes
- [ ] `typecheck` passes
- [ ] `build` passes

## UI/UX Validation
- [ ] `docs/baseline/phase4-qa-matrix-log.md` completed for target release scope
- [ ] No unresolved P0/P1 findings in `docs/baseline/findings.md`
- [ ] Overlay interactions verified (escape-close, focus trap, scroll lock)
- [ ] Keyboard stress checks completed for input-heavy routes

## Visual Regression (Interim Manual Gate)
- [x] Playwright baseline snapshots generated for public routes (`/`, `/login`, `/auth/reset-password`)
- [ ] Protected-route snapshots generated with `VISUAL_INCLUDE_PROTECTED=1` (when auth/session is available)
- [ ] Priority route screenshots captured (desktop + mobile)
- [ ] Route list covered:
  - `/dashboard`
  - `/library`
  - `/study`
  - `/reading`
  - `/import`
  - `/roleplay`
  - `/prosody`
  - `/blueprints`
  - `/cheat-codes`
  - `/profile`
- [ ] Any visual drift reviewed and signed off

### Commands
- Install browser runtime: `npm run visual:install`
- Update baselines: `npm run visual:update`
- Run diff checks: `npm run visual:test`
- Auth setup only (for protected routes): `VISUAL_AUTH_EMAIL=... VISUAL_AUTH_PASSWORD=... npm run visual:auth`
- Update protected baselines: `VISUAL_AUTH_EMAIL=... VISUAL_AUTH_PASSWORD=... npm run visual:protected:update`
- Run protected diffs: `VISUAL_AUTH_EMAIL=... VISUAL_AUTH_PASSWORD=... npm run visual:protected:test`

## Platform Validation
- [ ] Web Chrome pass
- [ ] Web Safari pass
- [ ] Web Firefox pass
- [ ] Android Capacitor pass
- [ ] iOS Capacitor pass

## Release Decision
- [ ] Go / No-Go approved
- [ ] Release notes prepared
- [ ] Rollback plan confirmed

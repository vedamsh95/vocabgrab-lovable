# Baseline Findings Log (Phase 0)

Track pre-refactor defects and observations here.

## Format
- Route:
- Shell (current/target):
- Device + Platform:
- Repro steps:
- Expected:
- Actual:
- Severity: High / Medium / Low
- Evidence:
  - Screenshot:
  - Video:

---

## Entries

### Entry 001
- Route: /dashboard
- Shell (current/target): Current mixed / Standard App Shell
- Device + Platform: TBD
- Repro steps: TBD
- Expected: Header and body maintain stable scroll boundaries.
- Actual: TBD
- Severity: TBD
- Evidence:
  - Screenshot: TBD
  - Video: TBD

### Entry 002
- Route: /dashboard
- Shell (current/target): Standard App Shell / Standard App Shell
- Device + Platform: Desktop web (macOS)
- Repro steps:
  1. Open `/dashboard`.
  2. Scroll using the outer page scrollbar.
  3. Scroll near the bottom content cards on smaller viewport heights.
- Expected:
  - Only one primary scrollbar (content region) is present.
  - Header remains fixed relative to shell (does not move with page scroll).
  - Last content is fully visible above fixed bottom navigation.
- Actual:
  - Two scrollbars are visible (outer page + inner content).
  - Header moves when outer page is scrolled.
  - Bottom content is partially obstructed by bottom nav.
- Severity: High
- Evidence:
  - Screenshot: Chat attachment (2026-03-04)
  - Video: TBD

### Entry 003
- Route: Global overlay primitives (`AppModal`, `AppDrawer`)
- Shell (current/target): Shared primitive layer / Shared primitive layer
- Device + Platform: Static verification + build/lint checks (macOS CLI)
- Repro steps:
  1. Open any modal/drawer route (Roleplay, Reading sheets, Lessons modals, Import syntax modal).
  2. Press `Escape` while overlay is open.
  3. Use `Tab`/`Shift+Tab` to traverse controls.
  4. Open nested overlays and close in reverse order.
- Expected:
  - Top-most overlay closes on `Escape`.
  - Focus remains trapped within active overlay while open.
  - Background page does not scroll while overlays are open.
  - Focus returns to previous trigger/control on close.
- Actual:
  - Implemented in shared hook `useOverlayA11y` and consumed by `AppModal` + `AppDrawer`.
  - Build passes with no TypeScript errors after integration.
  - Lint returns warnings only (no blocking errors).
- Severity: Medium (manual cross-browser/device behavior still pending)
- Evidence:
  - Screenshot: N/A (code-level pass)
  - Video: N/A

### Entry 004
- Route: Project-wide (automated quality gate pass)
- Shell (current/target): N/A
- Device + Platform: Local CLI (macOS)
- Repro steps:
  1. Run `npm run build`.
  2. Run `npm run lint`.
- Expected:
  - Build completes successfully.
  - Lint has no errors; warnings documented for follow-up.
- Actual:
  - `npm run build` succeeded.
  - `npm run lint` succeeded with 0 warnings / 0 errors.
- Severity: Low
- Evidence:
  - Screenshot: Terminal output (2026-03-04)
  - Video: N/A

### Entry 005
- Route: Phase 4 QA matrix execution scaffold
- Shell (current/target): N/A
- Device + Platform: Documentation artifact
- Repro steps:
  1. Open `docs/baseline/phase4-qa-matrix-log.md`.
  2. Execute route checks by device/platform matrix.
  3. Link defects back to this findings log.
- Expected:
  - Structured log exists for consistent QA execution and handoff.
- Actual:
  - Added matrix log with route checklist, keyboard stress table, safe-area/orientation table, and exit summary fields.
- Severity: Low
- Evidence:
  - Screenshot: N/A
  - Video: N/A

### Entry 006
- Route: Phase 4 QA matrix expected-behavior reference
- Shell (current/target): Standard + Immersive + Auth/Admin coverage
- Device + Platform: Documentation artifact
- Repro steps:
  1. Open `docs/baseline/phase4-qa-matrix-log.md`.
  2. Use "Route Expectations (Quick Reference)" while executing matrix checks.
  3. Assign severity with the included "Failure Severity Guide".
- Expected:
  - Testers have route-specific expected outcomes for consistent PASS/FAIL decisions.
- Actual:
  - Added per-route baseline expectations and severity rubric to QA matrix log.
- Severity: Low
- Evidence:
  - Screenshot: N/A
  - Video: N/A

### Entry 007
- Route: Phase 5 CI and release-gate setup
- Shell (current/target): N/A
- Device + Platform: Repository configuration
- Repro steps:
  1. Open `.github/workflows/ci.yml`.
  2. Verify jobs for `lint`, `typecheck`, and `build`.
  3. Open `docs/release-readiness-checklist.md`.
- Expected:
  - Automated CI gates exist and release checklist is documented.
- Actual:
  - Added CI workflow with 3 quality-gate jobs.
  - Added release-readiness checklist with QA, visual, and platform gates.
- Severity: Low
- Evidence:
  - Screenshot: N/A
  - Video: N/A

### Entry 008
- Route: Phase 5 visual regression route definition
- Shell (current/target): N/A
- Device + Platform: Documentation artifact
- Repro steps:
  1. Open `docs/visual-regression-routes.md`.
  2. Confirm required route, viewport, and state matrix.
- Expected:
  - Screenshot-diff scope is explicitly defined for all priority routes.
- Actual:
  - Added visual regression route set + viewport/state requirements.
- Severity: Low
- Evidence:
  - Screenshot: N/A
  - Video: N/A

### Entry 009
- Route: Automated visual regression pipeline (Playwright)
- Shell (current/target): N/A
- Device + Platform: Local CLI baseline generation (Chromium)
- Repro steps:
  1. Run `npm run visual:install`.
  2. Run `npm run visual:update`.
  3. Run `npm run visual:test`.
- Expected:
  - Baselines are generated and diff checks pass.
- Actual:
  - Visual tooling added with CI job and Playwright config.
  - Baselines generated under `tests/visual/routes.spec.ts-snapshots/`.
  - Visual diff run passed (15/15).
- Severity: Low
- Evidence:
  - Screenshot: Terminal output (2026-03-04)
  - Video: N/A

## Phase 4 Environment Notes

- Full device/platform matrix (Android/iOS Capacitor, Safari/Firefox manual UX) cannot be executed from this CLI-only environment.
- Next required step for checklist closure: run the manual matrix from `docs/responsive-qa-runbook.md` on physical/simulated devices and append per-route outcomes here.

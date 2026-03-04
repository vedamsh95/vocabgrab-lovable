# Phase 4 Manual Test Script

This script is the fastest execution order for the Phase 4 matrix.

## Prerequisites
- Run app locally (`npm run dev`) and sign in with a test account.
- Keep these docs open:
  - docs/baseline/phase4-qa-matrix-log.md
  - docs/baseline/findings.md
  - docs/baseline/phase4-findings-entry-templates.md

## Pass 1 — Desktop Chrome Smoke (Priority Routes)
1. /dashboard
2. /library
3. /study
4. /reading
5. /import
6. /roleplay
7. /prosody
8. /blueprints
9. /cheat-codes
10. /profile

For each route, verify all 7 route checklist items from the matrix log.

## Pass 2 — Keyboard Stress (Mobile)
Focus routes:
- /roleplay
- /prosody
- /reading
- /import

For each route:
1. Open input/composer.
2. Type enough text to force scrolling.
3. Toggle keyboard open/close 3x.
4. Rotate while keyboard is open.
5. Confirm CTA remains reachable.

## Pass 3 — Safe-area + Orientation
Focus routes:
- /reading
- /roleplay
- /prosody

Devices:
- iOS notch device
- Android gesture-nav device

For each route:
1. Portrait check for top/bottom inset.
2. Landscape check for clipped controls.
3. Open one overlay/sheet and verify stack order.

## Defect Logging Rules
- Add one findings entry per distinct defect pattern.
- Include route + device + platform + exact repro.
- Use severity guide in matrix log:
  - P0 blocker
  - P1 major usability failure
  - P2 non-blocking inconsistency

## Exit Rule
- Advance to next phase only when P0/P1 count is 0 or accepted explicitly.

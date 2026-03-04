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

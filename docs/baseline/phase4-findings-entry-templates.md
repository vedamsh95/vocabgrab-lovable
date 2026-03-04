# Phase 4 Findings Entry Templates

Copy one block per defect into `docs/baseline/findings.md` and fill the placeholders.

## Severity Reminder
- High: blocker / major task failure (P0/P1)
- Medium: significant issue with workaround
- Low: non-blocking inconsistency

---

## Template Block

```md
### Entry XXX
- Route: /route
- Shell (current/target): Current / Target
- Device + Platform: Device | Platform | Orientation
- Repro steps:
  1. 
  2. 
  3. 
- Expected:
  - 
- Actual:
  - 
- Severity: High / Medium / Low
- Evidence:
  - Screenshot: path-or-N/A
  - Video: path-or-N/A
```

---

## Route-Specific Starters

### /dashboard
- Primary checks: single scroll owner, bottom dock clearance, header stability.

### /library
- Primary checks: list/grid scroll owner, modal layering above shell.

### /study
- Primary checks: tab/header consistency, no double-scroll on desktop.

### /reading
- Primary checks: reader overlay clipping, mobile sheet stacking, safe-area top/bottom.

### /import
- Primary checks: input CTA visibility with keyboard, syntax modal focus/escape behavior.

### /analytics
- Primary checks: chart visibility and layout persistence across orientation.

### /profile
- Primary checks: drawer/modal layering and close interactions.

### /roleplay
- Primary checks: composer keyboard clearance, lessons/settings/walkie sheet layering.

### /prosody
- Primary checks: recording CTA reachability with keyboard and orientation changes.

### /blueprints
- Primary checks: module player overlap and modal clipping.

### /cheat-codes
- Primary checks: player overlays, focus trap and scroll lock.

### /bloom
- Primary checks: top HUD interaction, feed scroll ownership, dock overlap.

### /admin
- Primary checks: table/form scroll owner, admin dialog stacking.

### /login
- Primary checks: keyboard obstruction, safe-area inset handling.

### /auth/reset-password
- Primary checks: keyboard obstruction and submit CTA visibility.

### /onboarding
- Primary checks: step controls visible and interactive in portrait/landscape.

---

## Fast Logging Workflow
1. Execute route test from `phase4-manual-test-script.md`.
2. If defect found, copy Template Block and fill immediately.
3. Add `Entry XXX` number sequentially in `findings.md`.
4. Add `Findings Ref` back to row in `phase4-qa-matrix-log.md`.

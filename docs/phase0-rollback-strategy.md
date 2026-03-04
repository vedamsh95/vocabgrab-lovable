# Phase 0/1 Rollback Strategy

## Objective
Enable safe rollback if shell migration introduces critical regressions.

## Rollback levels

### Level 1 — Route-level rollback (preferred)
- Revert only the affected route migration PR.
- Keep shell primitives intact.
- Use when regression is route-specific.

### Level 2 — Shell primitive rollback
- Revert shell primitive introduction PR.
- Restore previous layout wrapper usage.
- Use when regression impacts multiple routes.

### Level 3 — Hotfix containment
- Keep new shell but disable newly migrated route usage temporarily.
- Route users to stable legacy route variant if available.

## Release controls
- Use incremental rollout per route group.
- Do not migrate all high-traffic routes in one release.

## Trigger criteria (rollback required)
- Critical overlap blocks navigation or primary CTA
- Keyboard covers required chat/form input on Android/iOS
- Content becomes unreachable due to scroll lock
- Overlay clipping blocks required interactions

## Rollback procedure
1. Identify failing release and impacted routes.
2. Apply Level 1 rollback if scoped; else Level 2.
3. Validate with quick regression matrix:
   - `/dashboard`, `/study`, `/roleplay`, `/bloom`, `/library`
4. Publish incident note with:
   - root cause
   - rollback level used
   - preventive action

## Pre-rollback checklist
- Confirm issue reproducible in clean session
- Confirm issue not due to stale cache/build mismatch
- Capture evidence (screenshot/video + route + platform)

## Post-rollback actions
- Open follow-up fix task mapped to checklist item
- Add automated or manual QA case to prevent recurrence

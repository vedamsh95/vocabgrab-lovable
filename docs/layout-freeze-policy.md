# Layout Freeze Policy (Phase 0)

## Purpose
Prevent scope drift and regressions while shell migration is in progress.

## Policy window
- Start: Phase 0 approval
- End: completion of Phase 2 (Standard App Shell migration)

## In-scope changes allowed
- Shell primitives and layout contract implementation
- Route migrations explicitly listed in the phased plan
- Bug fixes directly related to overlap/scroll/safe-area/keyboard behavior

## Out-of-scope changes (deferred)
- New route-level UI architecture patterns
- New global navigation patterns
- New modal/sheet frameworks outside approved stack
- Cosmetic-only page refactors unrelated to shell migration

## PR gating rules
- Every layout-affecting PR must:
  - Reference a checklist item in `layout_redesign.md`
  - Reference route-to-shell assignment in `docs/route-shell-mapping.md`
  - Include before/after screenshots (or video for interactive flows)
  - Confirm overlay portal usage for new overlays

## Exceptions
- Emergency production fixes allowed with explicit note:
  - Why exception is needed
  - Why deferred to post-Phase 2 is unsafe

## Ownership
- Layout migration lead: project maintainer
- Reviewer: at least one additional engineer for shell-level changes

## Exit condition
- Freeze lifts after Phase 2 is completed and signed off.

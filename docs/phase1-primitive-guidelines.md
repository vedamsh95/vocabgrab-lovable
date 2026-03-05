# Phase 1 Primitive Guidelines (Logic-Safe)

This document defines how UI primitives are adopted without breaking business logic.

Companion policy: `docs/hybrid-ui-standardization-policy.md`

## Logic Preservation Rules (Mandatory)

- Never delete/rename/modify existing `useState`, `useEffect`, custom hooks, API calls, or fetch logic during primitive migration.
- Preserve all event handlers 1:1 (`onClick`, `onSubmit`, `onChange`, etc.).
- Preserve existing data flow/prop structures; if a primitive differs, add adapter mapping only.
- Migrate in controlled batches and validate errors after each batch.

## Available Primitives

- `AppButton`
- `AppCard`
- `AppSection`
- `AppTabs`
- `AppHeader`
- `AppEmptyState`

## `AppButton` Contract

Path: `src/components/Common/AppButton.tsx`

### Variants
- `primary`
- `secondary`
- `ghost`
- `chip`
- `unstyled` (for style-preserving migrations)

### Notes
- For ref-based positioning/focus behavior, use forwarded refs directly on `AppButton`.
- Use `unstyled` when replacing legacy buttons to preserve exact existing classes.
- `selected` is available for stateful secondary/chip-like controls.

## Size Contracts

Standardized size props are available on shared primitives:

- `AppCard`: `sm | md | lg`
- `AppHeader`: `sm | md | lg`
- `AppSection`: `sm | md | lg`
- `AppTabs`: `sm | md | lg`
- `AppEmptyState`: `sm | md | lg`

Use these as defaults and apply justified exceptions per `docs/hybrid-ui-standardization-policy.md`.

## Migration Pattern

1. Map logic first (state/hooks/handlers/data flow).
2. Replace only the visual host element (`button` -> `AppButton`).
3. Keep handlers and props unchanged.
4. Run file-level error checks.
5. Proceed to next file/batch.

## Allowed vs Forbidden

### Allowed
- UI element swaps (`button` to `AppButton`) with identical handlers.
- ClassName preservation during first-pass standardization.
- Non-breaking adapter props.

### Forbidden
- Changing handler behavior while doing primitive migration.
- Rewriting store interactions/API calls in UI-only standardization passes.
- Multi-concern refactors (logic + styling + data flow in one pass).

## Phase 1 Completion Criteria

- All core primitives exist and are importable.
- At least two production consumers are migrated safely.
- No TypeScript or runtime regressions introduced by primitive adoption.

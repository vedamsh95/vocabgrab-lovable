# Hybrid UI Standardization Policy

This policy prevents the app from becoming visually generic while still reducing UI drift.

## Core Principle

Standardize **behavior and contracts**, not visual personality.

- Keep page-specific visual patterns that already work well.
- Standardize interaction semantics, accessibility, spacing rhythm, and component APIs.
- Prefer adding reusable variants over forcing one global look.

## What Must Be Standardized

- Component APIs (`variant`, `size`, `selected`, etc.)
- Accessibility behavior (focus states, keyboard interactions, roles)
- Overlay behavior (escape-close, scroll lock, focus trap)
- Token usage (theme colors, spacing, typography scale)
- QA/CI gates (lint/type/build/visual checks)

## What Can Stay Context-Specific

- Visual tone per page/module (e.g., mission cards, dashboard accents)
- CTA emphasis hierarchy by route context
- Section-specific composition patterns when they are intentional and tested

## Variant-First Rule

When a page has a style worth keeping:

1. Do **not** replace it with a generic default.
2. Extract it into a named reusable variant.
3. Reuse that variant where appropriate.

Examples:
- `AppButton`: `secondary`, `chip`, route-tuned class compositions
- `AppCard`: contextual padding/radius via `size` + class composition

## Migration Rule (Safe)

For existing screens:

- First pass: preserve current visuals (`unstyled` or equivalent host swap)
- Second pass: map preserved visuals into shared variants
- Third pass: remove duplicate local styles once variant adoption is stable

Never run a “flatten all styles to one default” migration.

## Size Rule

Use shared sizes as defaults, not hard constraints.

- Target: 80–90% use standard size tokens
- Allow 10–20% justified exceptions for context (mobile touch targets, hero CTAs, dense chips)
- If an exception repeats, promote it to a formal size/variant

## PR Checklist (Required)

- [ ] Does this keep or improve existing UX quality on the touched page?
- [ ] If visual style changed, is it intentional and documented?
- [ ] If a custom style is reused, was it extracted into a variant?
- [ ] Are accessibility behaviors preserved?
- [ ] Do typecheck and visual checks pass?

## Anti-Patterns

- Forcing all buttons/cards/tabs to one visual style globally
- Replacing polished local UI with generic defaults “for consistency”
- Introducing one-off local styles when a reusable variant should exist

## Decision Rule

If there is conflict between “strict consistency” and “better page-fit UX,” choose:

1. Keep the better UX
2. Wrap it in a reusable variant
3. Document it

This is the default design decision policy for future UI work.

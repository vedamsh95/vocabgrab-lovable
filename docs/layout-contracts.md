# Layout Contracts (Phase 0 Deliverable)

This document defines the non-negotiable contracts for all shell families.

## Approved technical stack
- CSS engine: Tailwind CSS
- Layout model: CSS Grid + Flexbox
- Component standardization: shadcn/ui + Radix primitives
- Viewport strategy: `100dvh` with fallback to `100vh`

## Global guardrails (approved)
1. Conditional rendering guardrail
   - Shell components MUST conditionally render `<header>` and `<footer>` tags.
   - No empty container tags for absent regions.
2. Overlay portal guardrail
   - Dialogs, Sheets, Dropdowns, Popovers MUST render through Radix Portal to `document.body`.
   - Overlays must never be clipped by shell `overflow-hidden` containers.

## Shared shell rules
1. Exactly one primary scroll container per shell.
2. Shell owns: header region, middle scroll region, bottom region.
3. Pages must not define global fixed/sticky bars for shell-level chrome.
4. Safe-area and keyboard insets are shell-level concerns.
5. Page-level layout must be content-only wrappers and local sections.

## Contract: Standard App Shell
Use for: Dashboard, Library, Study, Reading index, Guide, Import, Analytics, Profile.

### Structure
- Root: viewport-locked container (`h-screen` + `supports-[height:100dvh]:h-[100dvh]`), `overflow-hidden`.
- Optional header row (conditionally rendered).
- Middle row: `minmax(0,1fr)` with `overflow-y-auto`.
- Optional footer row (conditionally rendered).

### Requirements
- Header and footer are outside middle scroll flow.
- Middle scroll container is the ONLY vertical scroll owner for the route.
- Add safe-area padding in shell regions; not in pages.

## Contract: Immersive Shell
Use for: Roleplay, Bloom, CheatCode player, Blueprint player, Prosody immersive views.

### Structure
- Root: viewport-locked, `overflow-hidden`.
- Top region + middle region + optional bottom composer region.
- Overlay stack policy for drawers/sheets/modals via portal.

### Requirements
- Composer/input must remain visible during keyboard open on Android/iOS.
- Bottom sheets and fixed controls must respect safe-area bottom insets.

## Contract: Admin Shell
Use for: all `/admin/*` routes.

### Structure
- Sidebar + content container.
- Content area provides single primary scroll container.

### Requirements
- Align inset/viewport behavior with global shell standards.
- Avoid independent global hacks that differ from shell policy.

## Contract: Auth/Onboarding Shell
Use for: login, reset-password, callback, onboarding.

### Requirements
- Fullscreen layouts allowed.
- Safe-area insets must still be respected on iOS/Android.
- Keyboard behavior must not obstruct critical form inputs/actions.

## Naming conventions (approved)
- `StandardAppShell`
- `ImmersiveShell`
- `AdminShell`
- `AuthShell`
- Optional support primitives:
  - `ShellHeader`
  - `ShellScrollRegion`
  - `ShellFooter`

## Overlay component policy
- Allowed: Radix/Dialog, Radix/Popover, Radix/DropdownMenu, Radix/Sheet wrappers.
- Requirement: all overlay content enters DOM via Portal.
- Prohibited: non-portal overlays attached inside scroll regions when they can be clipped.

## Safe-area ownership
- Shells consume safe-area vars (`--safe-top`, `--safe-bottom`, `--safe-left`, `--safe-right`).
- Pages must not directly apply `env(safe-area-inset-*)` for global layout offsets.

## Phase 1 entry criteria
- This contract approved.
- Route mapping complete and approved.
- Baseline capture checklist initialized.

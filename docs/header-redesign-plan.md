# Header Redesign Plan

Date: 2026-03-06

## Goal

Create one consistent header system across shells and breakpoints, then rebuild header content intentionally.

## What We Confirmed

- Header area is fixed at shell level because shells use a non-scrolling header row + scrolling `main`.
- `StandardAppShell` and `AdminShell` already wrapped header UI with frosted chrome.
- `ImmersiveShell` had a looser top-bar wrapper and was not aligned with the other shells.
- `PageHeader` and `MobileTopBar` previously owned their own sticky/surface chrome, causing mixed responsibilities.

## Phase 0 (Completed): Structural Baseline

### Changes made

1. Shell wrappers are now the source of sticky behavior and chrome.
2. `ImmersiveShell` top bar now uses the same sticky/frosted container model as other shells.
3. `PageHeader` no longer controls sticky/surface frame.
4. `MobileTopBar` no longer controls sticky/surface frame.

### Files updated

- `src/components/Layout/StandardAppShell.tsx`
- `src/components/Layout/AdminShell.tsx`
- `src/components/Layout/ImmersiveShell.tsx`
- `src/components/Layout/PageHeader.tsx`
- `src/components/Layout/MobileTopBar.tsx`

## Phase 1 (Completed): Empty Header Reset

Purpose: keep only layout slots, remove opinionated content so we can redesign from a clean frame.

### Implemented scope

- Converted `PageHeader` and `MobileTopBar` into neutral slot containers:
  - `leading`
  - `title`
  - `meta` (optional subtitle/status)
  - `actions`
- Removed hardcoded logo placement and rigid 3-section composition from shared primitives.
- Kept responsive visibility contract:
  - `MobileTopBar`: visible `< xl`
  - `PageHeader`: visible `xl+`
- Added migration-safe fallbacks:
  - `PageHeader` supports legacy `subtitle`, `backUrl`, `backLabel`, and `useBackHistory`.
  - `MobileTopBar` supports legacy `children` as alias for `leading`.

### Output

- Header components are now skeletal and predictable.
- Product-level screens can progressively migrate to slot-based composition without breaking current routes.

## Phase 2 (Completed): Consistent Visual Style

Purpose: a single visual language for all headers.

### Implemented scope

- Added shared header style constants in:
  - `src/components/Layout/headerStyles.ts`
- Applied one shell chrome style (`HEADER_SHELL_CHROME_CLASS`) across:
  - `StandardAppShell`
  - `AdminShell`
  - `ImmersiveShell`
- Standardized row rhythm and typography across `PageHeader` and `MobileTopBar` via:
  - shared title class
  - shared meta class
  - shared leading/actions layout classes
- Defined one reusable icon-button treatment (`HEADER_ICON_BUTTON_CLASS`) and applied it to `PageHeader` back control.

### Output

- Header appearance no longer changes by shell type.
- Top bar feels like one system, not separate components.

## Phase 3 (Completed): Content Rebuild

Purpose: decide what belongs in headers after the reset.

### Candidate content blocks

- Context title
- Breadcrumb or section hint
- Status chip (set/language/mode)
- Primary action (context-specific)
- Secondary actions (help/settings/search)

### Rules

- Max 1 primary action.
- Max 2 secondary icon actions.
- Long text truncates with tooltip/title.

### Implemented so far

- Migrated to slot-based header content (`leading/title/meta/actions`) on:
  - `src/components/Dashboard/Dashboard.tsx`
  - `src/components/Library/Library.tsx`
  - `src/components/Reading/ReadingPage.tsx`
  - `src/components/Import/JsonImporter.tsx`
  - `src/components/Analytics/CostAnalyticsPage.tsx`
  - `src/components/Vocabulary/VocabularyStudio.tsx`
  - `src/components/Guide/GuidePage.tsx`
  - `src/components/Lessons/BlueprintView.tsx`
  - `src/components/Guide/ComponentShowcasePage.tsx`
  - `src/components/Lessons/CheatCodePage.tsx`
  - `src/components/Profile/ProfilePage.tsx`
  - `src/components/Practice/RoleplayArena.tsx` (desktop `PageHeader` usage)
  - `src/components/Practice/ProsodyLab/index.tsx`
- Added route-level branding consistency using `Logo` in `leading`.
- Replaced legacy `subtitle` usage with `meta` on migrated routes.
- Added reusable back affordance component:
  - `src/components/Layout/HeaderBackButton.tsx`
- Removed remaining `backUrl` usage from page route headers.
- Moved remaining in-content header usage (`ProsodyLab`) into shell `header` for consistency.

## Phase 4 (In Progress): Rollout and QA

- Migrate high-traffic routes first:
  - Dashboard
  - Library
  - Reading
  - Import
- Validate on:
  - iPhone safe area
  - iPad/tablet width
  - Desktop `xl` and ultrawide
- Capture before/after screenshots for visual diff.

### QA checkpoint (completed)

- Priority routes compile cleanly after header migration:
  - `Dashboard`
  - `Library`
  - `ReadingPage`
  - `JsonImporter`
  - `VocabularyStudio`
  - `CheatCodePage`
- Verified header coverage in key special states:
  - Import `AI Studio` mode has shell header.
  - Vocabulary Studio empty state has shell header.
  - Cheat Code empty state has shell header.
- Removed mobile drawer entry point from mobile tab bar/top bar triggers to align with simplified header model.

### Pending Phase 4 tasks

- Manual responsive QA on device widths (iPhone, iPad/tablet, desktop `xl`, ultrawide).
- Capture and review before/after screenshots for visual parity and spacing regressions.

### Follow-up fixes completed

- Added shell header support for AI mode in `Import/JsonImporter`:
  - AI mode now shows `MobileTopBar` + `PageHeader` with `AI Studio` context.
- Updated `VocabularyStudio`:
  - Added shell header in empty state (`MobileTopBar` + `PageHeader`).
  - Added standardized `AppEmptyState` action path to Import.
  - Added in-page `AppHeader` for section-level context.

## Decisions Needed Before Phase 4

1. Keep logo in shared header primitives, or move logo to page-specific usage only?
2. Desktop breakpoint for `PageHeader`: keep at `xl` or move to `lg`?
3. Should subtitle/meta be shown in mobile top bar by default?
4. Do we want one unified `AppHeader` primitive to power both `PageHeader` and `MobileTopBar`?

# Header Current-State Report

Date: 2026-03-05
Project: VocabGrab

Note (2026-03-06): Parts of this report are now superseded by phase-0 header refactor.
See `docs/header-redesign-plan.md` for the updated baseline and migration phases.

## 1. Executive Snapshot

The app currently uses a dual-header pattern:

- Mobile/tablet (`< xl`): `MobileTopBar`
- Desktop (`xl+`): `PageHeader`

In most routed pages, both are passed together into shell `header` or `topBar` slots, and visibility is handled with responsive utility classes.

## 2. Core Header Components

### 2.1 `PageHeader` (desktop)

Reference: `src/components/Layout/PageHeader.tsx`

- Visibility: `hidden xl:block` (desktop only).
- Positioning: `sticky top-0 z-30 w-full`.
- Background: explicitly `bg-transparent`.
- Height: inner container `h-20 md:h-24`.
- Layout: 3-column grid on `md+`:
  - Left: back control + title/subtitle.
  - Center: logo.
  - Right: `actions` slot.
- Content styling:
  - Title uses compact sizing (`text-sm md:text-base`) and truncation.
  - Subtitle uses `text-[10px] md:text-xs` and truncation.
- Back behavior:
  - Link mode via `backUrl`.
  - History mode via `useBackHistory` and `navigate(-1)`.

### 2.2 `MobileTopBar` (mobile/tablet)

Reference: `src/components/Layout/MobileTopBar.tsx`

- Visibility: `xl:hidden`.
- Positioning: `sticky top-0 z-40 w-full`.
- Surface treatment:
  - `bg-bg-base/95`
  - `backdrop-blur-md`
  - `border-b border-border-custom`
  - `shadow-sm`
- Safe-area support: `pt-safe`, `min-h-[calc(3rem+var(--safe-top))]`.
- Content structure:
  - Left cluster: optional `children` (often back button), logo, title.
  - Right cluster: `actions`.

### 2.3 `AppHeader` (section-level header primitive)

Reference: `src/components/Common/AppHeader.tsx`

- Generic section header with `title`, `subtitle`, `leading`, and `actions`.
- Size variants: `sm | md | lg`.
- Current usage appears very limited (mainly component showcase/demo usage).

## 3. Shell-Level Header Containers

### 3.1 `StandardAppShell`

Reference: `src/components/Layout/StandardAppShell.tsx`

- Wraps provided `header` in:
  - `border-b border-border-default`
  - `bg-bg-base/95`
  - `backdrop-blur-md`
  - `px-safe pt-safe`
- Uses grid rows to keep header fixed and content scrollable in `main`.

### 3.2 `AdminShell`

Reference: `src/components/Layout/AdminShell.tsx`

- Same container treatment as `StandardAppShell` for header.
- Sidebar + content split below header on desktop.

### 3.3 `ImmersiveShell`

Reference: `src/components/Layout/ImmersiveShell.tsx`

- Accepts `topBar` instead of `header`.
- Does not apply the same border/blur wrapper by default; top bar content is passed directly in a padded container (`px-safe pt-safe`).
- Creates variation in top-bar appearance across immersive pages.

## 4. Visual Language (from tokens used by header)

References:

- `src/index.css`
- `tailwind.config.js`

Observed header palette/tone:

- Base background is near-black (`--color-bg-base: #02040a`).
- Text is high-contrast white/slate (`--color-text-primary`, `--color-text-secondary`, `--color-text-muted`).
- Borders are subtle translucent white (`--color-border-default`).
- Brand accent is emerald (`--color-primary: #10b981`).

Overall look: dark, glassy, subtle-border top bars with blur effects on mobile/shell wrappers; desktop `PageHeader` content itself is transparent and relies on parent/surrounding surface.

## 5. Coverage Across Pages

Approximate render-site coverage from search:

- `PageHeader` render sites: 15 (excluding its own definition)
- `MobileTopBar` render sites: 12 (excluding its own definition)
- Pattern most often used as:
  - `header={<><MobileTopBar ... /><PageHeader ... /></>}` in `StandardAppShell`
  - `topBar={...}` in `ImmersiveShell`

Representative pages using the shared pair:

- `src/components/Dashboard/Dashboard.tsx`
- `src/components/Library/Library.tsx`
- `src/components/Reading/ReadingPage.tsx`
- `src/components/Import/JsonImporter.tsx`
- `src/components/Vocabulary/VocabularyStudio.tsx`
- `src/components/Profile/ProfilePage.tsx`
- `src/components/Lessons/CheatCodePage.tsx`
- `src/components/Analytics/CostAnalyticsPage.tsx`

Custom/variant top bars appear in immersive flows (for example `RoleplayArena`) and some feature-specific pages.

## 6. Current UX Characteristics

- Strong breakpoint split: complete header swap at `xl`.
- Sticky behavior is consistent at shell level, but z-index and wrapper styles vary by shell.
- Good support for safe-area insets on mobile and shell wrappers.
- Title/subtitle truncation is safe for long text but can reduce information density.
- Back navigation behavior is flexible but implemented differently between pages (link vs history, plus some custom back buttons in immersive pages).

## 7. Key Inconsistencies To Address In Redesign

1. Mixed surface logic:
   - `PageHeader` is transparent, while shell wrappers and `MobileTopBar` are frosted/dark.
2. Multiple top-bar systems:
   - Standard pages use `header`; immersive pages use `topBar` with looser styling rules.
3. Breakpoint jump at `xl` only:
   - Desktop header appears late; tablets rely entirely on mobile pattern.
4. Divergent back affordances:
   - Shared component back arrow, custom icon buttons, and direct `window.history.back()` coexist.
5. Potential token mismatch:
   - `MobileTopBar` uses `border-border-custom`, which should be verified against available design tokens.

## 8. Redesign Implications

Recommended direction before implementation:

1. Decide one canonical header surface model (transparent vs frosted card vs solid).
2. Align shell wrappers so `StandardAppShell`, `AdminShell`, and `ImmersiveShell` share consistent top-bar framing rules.
3. Define a unified responsive strategy (`md`/`lg`/`xl`) instead of a hard mobile-to-desktop swap at `xl` only.
4. Standardize back/action affordances with one contract.
5. Keep safe-area handling as-is (this part is already robust and should be preserved).

## 9. Quick Structural Map

- Primitive headers:
  - `src/components/Layout/PageHeader.tsx`
  - `src/components/Layout/MobileTopBar.tsx`
  - `src/components/Common/AppHeader.tsx`
- Shell containers controlling sticky/top behavior:
  - `src/components/Layout/StandardAppShell.tsx`
  - `src/components/Layout/AdminShell.tsx`
  - `src/components/Layout/ImmersiveShell.tsx`

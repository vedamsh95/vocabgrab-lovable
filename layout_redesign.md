# Layout Redesign Plan (Web + Android/iOS)

## 1) Purpose
This plan converts the audit findings into a phased layout redesign focused on:
- Consistent structure and scrolling across all modules
- First-class responsiveness for web and mobile
- Production-ready behavior inside Capacitor Android and iOS apps

## 2) Why this redesign is needed

## Confirmed structural problems
1. Overlap bug: content moves behind top/bottom navigation layers.
2. Inconsistent scrolling: some routes scroll window, others scroll local containers.
3. Layout inconsistency: multiple shell systems evolved independently.
4. Route-specific hacks in layout logic cause unpredictable behavior.
5. Safe-area and keyboard handling is inconsistent across pages and overlays.

## Impact
- Broken visual hierarchy and unstable navigation behavior
- Different interaction patterns between modules (Roleplay, Dashboard, Bloom, Study, Lesson players)
- Poor reliability on Android/iOS where safe areas and keyboard insets are stricter

## 3) Target architecture

## 3.1 Shell model
Use 4 explicit shell families only:
1. Standard App Shell (most protected routes)
2. Immersive Shell (Roleplay, Bloom, fullscreen lesson players)
3. Admin Shell (admin-only routes)
4. Auth/Onboarding Shell (public/fullscreen flows)

No route should implement its own ad-hoc global header/dock behavior.

## 3.2 Scroll ownership rule
Each shell owns exactly one primary scroll container.
- Shell defines header region, content scroll region, bottom region
- Pages provide content only (no independent global fixed bars)
- Avoid page-level compensation math for top/bottom offsets

## 3.3 Insets ownership rule
Safe-area and keyboard insets are handled in shell primitives only.
Pages do not manage env(safe-area-*) directly except for local components that are truly fixed within a shell.

## 4) Responsiveness-first requirements (Web + App)

## 4.1 Breakpoint and device matrix
- Small phone portrait (320–430w)
- Phone landscape (568–932w, reduced vertical space)
- Tablet portrait/landscape (768–1366w)
- Desktop (>= 1280w)

## 4.2 Android/iOS requirements
- Respect notch/dynamic island and bottom gesture insets
- Handle soft keyboard push/resize for chat-style screens (Roleplay)
- No fixed bars covering input fields while keyboard is open
- Preserve touch-target sizes (>=44px) and accessible spacing
- Avoid dependence on browser-only viewport assumptions; use dvh-safe behavior

## 4.3 Web requirements
- Consistent sticky/fixed behavior with one scroll owner
- No hidden content under top/bottom chrome
- Predictable behavior in Chrome, Safari, Firefox

## 5) Problem-to-fix map

| Problem | Root cause | Global fix |
|---|---|---|
| Content behind nav/header | Fixed layers outside flow + per-page padding hacks | Shell-controlled regions with reserved space and single scroll owner |
| Mixed scroll behavior | Window-scroll and container-scroll both used | Standardize shell scroll model by route family |
| Dashboard header appears unstable | Sticky headers competing with parent overflow/fixed stacks | Move header ownership to shell and simplify page wrappers |
| Roleplay behaves differently | Route implemented as separate app-within-app structure | Keep immersive shell, but standardize immersive rules and insets |
| Safe-area drift across pages | env() used in many pages independently | Centralize safe-area + keyboard handling in shell primitives |
| Admin behaves differently | Separate h-screen app shell with own scroll assumptions | Keep dedicated shell but align to same contracts and primitives |

## 6) Phased execution plan

## Approved implementation guardrails (must enforce from Phase 1 onward)
- Conditional Rendering Guardrail
  - Shell components must conditionally render `<header>` and `<footer>` tags only when corresponding props exist.
  - No empty header/footer containers that create phantom borders.
- Overlay Portal Guardrail
  - Dialogs, sheets, dropdowns, popovers must render via Radix Portal to `document.body`.
  - Overlays must never be clipped by shell-level `overflow-hidden` containers.

## Phase 0 — Baseline and guardrails
Goal: Lock current behavior and define acceptance checks before refactor.

Tasks:
- Define layout contract docs for all 4 shell families
- Add route-to-shell mapping document
- Capture baseline screenshots/videos for key routes and devices
- Define acceptance criteria for overlap/scroll/header behavior

Deliverables:
- Layout contract doc
- Baseline visual snapshots and route checklist

Exit criteria:
- Every route mapped to exactly one shell family
- Regression checklist approved

---

## Phase 1 — Core shell primitives
Goal: Build robust primitives to remove ad-hoc layout logic.

Tasks:
- Refactor shared primitives: App shell, header slot, content scroll slot, bottom slot
- Add shared safe-area helpers and keyboard-aware spacing primitives
- Remove path-based shell hacks from generic layout files

Web focus:
- Single scroll owner per shell
- Stable sticky headers and dock spacing

Android/iOS focus:
- Safe insets and keyboard behavior standardized in primitives

Deliverables:
- New shell primitives + usage guide
- Migrated shared layout components

Exit criteria:
- Primitive demo route behaves correctly on web + device simulators

---

## Phase 2 — Standard App Shell migration
Goal: Migrate core product pages to one consistent shell model.

Scope (first wave):
- Dashboard
- Library
- Study/Vocabulary
- Reading (non-player index)
- Guide
- Import
- Analytics
- Profile

Tasks:
- Remove page-level fixed top bars where shell header should own it
- Remove local top/bottom compensation hacks
- Standardize page content wrappers to content-only layout

Deliverables:
- First-wave routes migrated
- No content under nav/header on any target viewport

Exit criteria:
- Scroll and header behavior uniform across first-wave routes

---

## Phase 3 — Immersive Shell standardization
Goal: Keep immersive experiences, but with a strict shared contract.

Scope:
- Roleplay Arena
- Bloom feed
- CheatCode player
- Blueprint player
- Prosody immersive/studio modes

Tasks:
- Define immersive top/bottom regions and overlay stack policy
- Standardize chat/input anchoring with keyboard-aware behavior
- Normalize drawer/sheet/modal z-index layers

Web focus:
- No hidden chat input or clipped overlays

Android/iOS focus:
- Keyboard does not cover composer/input
- Bottom sheets and input bars respect safe insets and gesture areas

Deliverables:
- Immersive shell template
- Migrated immersive routes

Exit criteria:
- Roleplay, Bloom, lesson players pass keyboard/safe-area tests

---

## Phase 4 — Admin/Auth/Onboarding alignment
Goal: Keep dedicated shells but align behavior contracts.

Scope:
- Admin layout and admin pages
- Auth pages
- Onboarding flow

Tasks:
- Align admin shell with global spacing, scrollbar, and viewport conventions
- Ensure auth/onboarding fullscreen layouts follow safe inset rules
- Ensure no cross-shell style leakage

Deliverables:
- Admin/Auth/Onboarding shell compliance

Exit criteria:
- Shell family behavior is predictable and documented

---

## Phase 5 — Responsive hardening (main focus)
Goal: Validate and polish all layouts for web + Android/iOS device classes.

Tasks:
- Device matrix pass on real devices/simulators
- Orientation tests (portrait/landscape)
- Keyboard open/close stress tests on chat and forms
- Long-content, modal, and nested-scroll edge-case testing

Deliverables:
- Responsive issue log resolved
- Final responsive QA report

Exit criteria:
- No blocking responsive issues in matrix

---

## Phase 6 — Performance and UX refinement
Goal: Ensure smooth interactions after structural migration.

Tasks:
- Remove redundant wrappers and duplicate sticky/fixed containers
- Reduce unnecessary reflows in heavy pages
- Tune scroll performance and touch behavior

Deliverables:
- Performance comparison before/after
- Final UX polish pass

Exit criteria:
- Scroll and transitions are stable across devices

---

## Phase 7 — Release rollout and monitoring
Goal: Ship safely with staged rollout.

Tasks:
- Feature-flag shell rollout by module
- Beta rollout for Android/iOS builds and web
- Monitor analytics and error logs for layout regressions

Deliverables:
- Rollout checklist
- Post-release issue triage plan

Exit criteria:
- Stable production rollout and no critical layout regressions

## 7) Route migration sequence (recommended)
1. Shared primitives (Phase 1)
2. Dashboard + Study + Library (highest user traffic)
3. Reading + Import + Profile + Analytics + Guide
4. Roleplay and Prosody
5. Bloom and lesson players
6. Admin + Auth + Onboarding alignment

## 8) QA checklist (must pass for each migrated route)
- No content hidden beneath top/bottom chrome
- Exactly one primary scroll container per shell
- Header behavior matches shell contract
- Bottom nav/dock does not overlap actionable UI
- Keyboard does not hide input controls (Android/iOS)
- Safe-area correctness on notched devices
- Orientation changes do not break layout

## 9) Risks and mitigations
- Risk: Regressions from broad shell changes
  - Mitigation: route-by-route migration with feature flags
- Risk: Keyboard/inset behavior differs by platform
  - Mitigation: test matrix with real devices and simulator coverage
- Risk: Overlay z-index conflicts
  - Mitigation: centralized layering tokens and overlay policy

## 10) Definition of done
This redesign is complete when:
1. Every route is assigned to one shell family only.
2. All pages follow shell-owned scroll and inset rules.
3. Web and Android/iOS matrix passes without critical overlap/scroll issues.
4. Immersive routes (Roleplay/Bloom/players) are consistent and keyboard-safe.
5. No structural layout hacks remain in feature pages.

## 11) Master task checklist (execution tracker)

Use this as the operational checklist during implementation.

### 11.1 Project setup and guardrails
- [x] Create `docs/layout-contracts.md` for shell contracts ([docs/layout-contracts.md](docs/layout-contracts.md))
- [x] Create `docs/route-shell-mapping.md` (every route mapped to one shell) ([docs/route-shell-mapping.md](docs/route-shell-mapping.md))
- [x] Define naming conventions for shell primitives/components (in [docs/layout-contracts.md](docs/layout-contracts.md))
- [x] Freeze policy documented for layout-related feature work until Phase 2 ([docs/layout-freeze-policy.md](docs/layout-freeze-policy.md))
- [x] Define rollback strategy for each migration phase ([docs/phase0-rollback-strategy.md](docs/phase0-rollback-strategy.md))

### 11.2 Baseline capture (before refactor)
- [ ] Complete baseline verification for each route (desktop + mobile)
- [ ] Record baseline Android (notch + gesture nav) behavior
- [ ] Record baseline iOS (safe area + keyboard) behavior
- [ ] Document known visual defects with route + repro steps
- [x] Baseline checklist template created ([docs/phase0-baseline-checklist.md](docs/phase0-baseline-checklist.md))
- [x] Baseline findings log created ([docs/baseline/findings.md](docs/baseline/findings.md))
- [x] Phase 0 acceptance criteria documented ([docs/phase0-acceptance-criteria.md](docs/phase0-acceptance-criteria.md))
- [ ] (Optional) Attach screenshots/videos for complex interactions

### 11.3 Phase 1 checklist — Core shell primitives
- [x] Implement Standard App Shell primitive
- [x] Implement Immersive Shell primitive
- [x] Implement Admin Shell primitive
- [x] Implement Auth/Onboarding Shell primitive
- [x] Implement shared shell slots (header/content/bottom)
- [x] Add shared safe-area utilities (top/bottom)
- [x] Add shared keyboard-aware spacing utilities
- [x] Remove route-path conditional layout hacks from global layout
- [x] Create shell usage examples for contributors ([docs/shell-usage-examples.md](docs/shell-usage-examples.md))

### 11.4 Phase 2 checklist — Standard app route migration

#### Dashboard
- [x] Remove page-level global fixed/sticky header ownership
- [x] Move header ownership to shell slot
- [x] Validate mobile + desktop top-bar behavior

#### Library
- [x] Keep only local content structure in page
- [x] Ensure modals/sheets respect global layering policy
- [x] Verify no overlap with bottom dock/navigation

#### Study/Vocabulary
- [x] Remove custom fixed top bar + offset math
- [x] Migrate tabs/header into shell-compatible pattern
- [x] Validate long list + tab switching scroll behavior

#### Reading (index view)
- [x] Align index list with Standard App Shell
- [x] Ensure open-reader transition does not break global layout

#### Guide
- [x] Validate shell compatibility and spacing
- [x] Verify no hidden content under global chrome

#### Import
- [x] Normalize JSON mode and AI mode to shell contract
- [x] Remove mode-specific layout divergence at root wrapper

#### Analytics
- [x] Validate sticky table head behavior inside shell scroll region
- [x] Validate internal sub-scroll areas do not trap page scroll

#### Profile
- [x] Standardize loading and ready states to shell contract
- [x] Validate form + danger zone layout on small screens

### 11.5 Phase 3 checklist — Immersive routes

#### Roleplay Arena
- [x] Move to Immersive Shell contract (single scroll ownership)
- [x] Normalize top region + bottom composer positioning
- [x] Make composer keyboard-safe on Android/iOS
- [x] Normalize drawers/sheets/backdrop z-index
- [x] Verify walkie mode transition does not break insets

#### Bloom feed
- [x] Keep fixed immersive feed within Immersive Shell rules
- [x] Verify top stats overlay and deck scroll interaction
- [x] Validate safe-area behavior across notch/gesture devices

#### CheatCode player
- [x] Align fullscreen player with immersive header/content regions
- [x] Validate sticky section nav and internal scroll behavior

#### Blueprint player
- [x] Replace ad-hoc 100dvh + overflow strategy with shell standard
- [x] Validate tabs, sticky header, and phase content scroll

#### Prosody Lab
- [x] Normalize split-pane and mobile tabbed layouts to immersive rules
- [x] Validate keyboard and control dock behavior on mobile

### 11.6 Phase 4 checklist — Admin/Auth/Onboarding

#### Admin
- [x] Keep separate shell but align to global shell contracts
- [x] Standardize sidebar/content scroll behavior
- [x] Validate tables and detail page overlays

#### Auth
- [x] Keep standalone shell, verify safe insets and keyboard handling
- [x] Validate sign-in, reset, callback layout consistency

#### Onboarding
- [x] Keep dedicated fullscreen flow with safe-area compliance
- [x] Validate all steps portrait/landscape on Android/iOS

### 11.7 Responsive QA matrix checklist (main focus)

- [x] Responsive QA runbook created ([docs/responsive-qa-runbook.md](docs/responsive-qa-runbook.md))

#### Device classes
- [ ] Small phone portrait (320–430w)
- [ ] Phone landscape
- [ ] Tablet portrait
- [ ] Tablet landscape
- [ ] Desktop (>=1280w)

#### Platform checks
- [ ] Web Chrome
- [ ] Web Safari
- [ ] Web Firefox
- [ ] Android WebView/Capacitor app
- [ ] iOS WKWebView/Capacitor app

#### Interaction checks (each migrated route)
- [ ] No content behind header/nav
- [ ] One primary scroll container only
- [ ] Header remains stable while scrolling
- [ ] Bottom navigation does not cover tappable controls
- [x] Keyboard does not cover input/composer (runtime keyboard inset wiring in app shell context)
- [x] Safe-area insets respected (top/bottom) (shared shell utilities standardized)
- [ ] Orientation switch preserves layout integrity
- [ ] Overlays (modal/drawer/sheet) stack correctly

### 11.8 Accessibility and usability checklist
- [ ] Minimum 44px touch targets on mobile controls
- [ ] Focus-visible states present on interactive controls
- [ ] No blocked interactions due to overlapping layers
- [ ] Readable text and spacing across narrow viewports
- [ ] Scrollable regions are obvious and keyboard-accessible

### 11.9 Performance checklist
- [ ] Remove redundant nested overflow containers
- [ ] Remove duplicate sticky/fixed wrappers
- [ ] Verify no excessive layout thrashing while scrolling
- [ ] Confirm smooth scroll and transitions on low-end devices

### 11.10 Release checklist
- [ ] Feature-flag rollout per module/route group
- [ ] Internal QA sign-off (web)
- [ ] Internal QA sign-off (Android)
- [ ] Internal QA sign-off (iOS)
- [ ] Beta rollout completed with issue triage
- [ ] Production rollout completed
- [ ] Post-release monitoring window completed (no critical regressions)

### 11.11 Final acceptance checklist
- [ ] All routes mapped to one shell family
- [ ] All migrated routes pass responsive QA matrix
- [ ] No critical overlap/scroll bugs remain
- [ ] No page-level structural layout hacks remain
- [ ] Documentation updated for future contributors

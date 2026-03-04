# UI Standardization Implementation Plan (5 Phases)

This plan consolidates findings from the two recent UI/UX audit reports into an execution roadmap.

## Objectives

- Standardize immersive and standard route chrome behavior.
- Replace ad-hoc component styling with shared UI primitives.
- Enforce consistent layout tokens (width, spacing, z-index, header/dock offsets).
- Unify modal/overlay architecture under a single portal-based pattern.
- Add production gates (QA matrix, accessibility, regression, CI enforcement).

---

## Phase 1 — Foundations and Primitive Layer

### Goal
Establish a single source of truth for reusable UI building blocks and token usage rules.

### Scope
- Define and ship shared primitives:
  - `AppHeader`
  - `AppTabs`
  - `AppSection`
  - `AppEmptyState`
  - `AppCard`
  - `AppButton`
- Document allowed token usage and prohibited styling patterns.
- Add usage examples and migration rules.

### Deliverables
- New primitives folder and exports.
- Updated docs in `docs/layout-contracts.md` and/or companion primitive spec.
- Logic-safe primitive usage guide in `docs/phase1-primitive-guidelines.md`.
- Initial migration examples on 1–2 representative routes.

### Exit Criteria
- All six primitives implemented and documented.
- No new feature PR introduces one-off button/card/tab patterns.

---

## Phase 2 — Header and Layout Contract Enforcement

### Goal
Eliminate shell/header divergence and lock consistent content framing.

### Scope
- Migrate immersive routes with custom top bars to the shared contract.
- Remove page-level shell chrome hacks (manual fixed headers, custom top offsets).
- Standardize container width policy by route type.
- Normalize vertical spacing rhythm (page top/bottom insets, section gaps).

### Suggested Container Policy
- App index/list surfaces: `max-w-7xl`
- Content-detail reading/work surfaces: `max-w-5xl`
- Narrow forms/dialog-like page sections: `max-w-4xl` or less

### Deliverables
- Contract-compliant immersive routes (Roleplay/Bloom/Prosody variants).
- Width/token map documented and applied.
- Reduced arbitrary spacing values in migrated routes.

### Exit Criteria
- One shared header behavior per shell family.
- No route relies on hardcoded shell offsets for header/nav clearance.

---

## Phase 3 — Overlay/Modal Architecture Unification

### Goal
Move all overlays to one predictable, portal-based architecture.

### Scope
- Implement `AppModal`/`AppDrawer` wrappers with consistent stacking and focus handling.
- Replace custom `fixed inset-0` implementations route-by-route.
- Standardize:
  - backdrop behavior
  - escape/close handling
  - scroll locking
  - z-index layering
  - safe-area and keyboard offset behavior

### Deliverables
- Shared overlay primitives and z-index contract.
- Migration of high-traffic overlays first (Roleplay, Reading, Lessons, Import).

### Exit Criteria
- Overlays are no longer clipped by shell containers.
- Mixed overlay styles are removed from priority routes.

---

## Phase 4 — QA Hardening and Accessibility Pass

### Goal
Validate production behavior across devices/platforms and accessibility scenarios.

### Scope
- Execute responsive QA matrix using:
  - `docs/responsive-qa-runbook.md`
  - `docs/phase0-baseline-checklist.md`
- Keyboard/safe-area stress testing on immersive input routes.
- Accessibility checks:
  - focus order and visible focus states
  - keyboard navigation
  - semantic roles for dialogs and controls
  - color contrast checks
- Smoke performance checks on key routes.

### Deliverables
- Completed QA evidence in `docs/baseline/findings.md`.
- Defect list triaged by severity (P0/P1/P2) and fixed for release candidate.

### Exit Criteria
- No critical overlap/obstruction issues.
- No critical a11y blockers on priority flows.

---

## Phase 5 — CI Quality Gates and Release Readiness

### Goal
Automate enforcement so consistency does not regress.

### Scope
- Add CI workflows for:
  - lint
  - typecheck
  - build
- Add route-level screenshot/visual regression for key pages.
- Add release checklist gate for QA + a11y + perf smoke completion.

### Deliverables
- `.github/workflows/*` pipelines active.
- Visual regression baseline for priority routes.
- Release checklist documented and required before ship.

### Exit Criteria
- PR cannot merge when lint/type/build fails.
- Visual diffs are reviewed and approved for UI-affecting changes.

---

## Execution Order (Recommended)

1. Dashboard + Library + Vocabulary + Import (high-traffic standard routes)
2. Roleplay + Prosody + Bloom immersive cluster
3. Lessons overlays (Blueprint/CheatCode modals)
4. Reading complex surfaces and sheets
5. Remaining long-tail modules

---

## Master Checklist

## Phase 1 Checklist — Foundations
- [x] Create shared primitives (`AppHeader`, `AppTabs`, `AppSection`, `AppEmptyState`, `AppCard`, `AppButton`)
- [x] Define primitive prop API and variant system
- [x] Document allowed/forbidden styling patterns
- [x] Migrate 2 pilot routes to prove primitive usability
- [x] Update developer docs with usage examples

## Phase 2 Checklist — Header/Layout Contracts
- [x] Remove custom immersive top-bar implementations in outlier routes
- [x] Standardize shell header/dock clearance without per-page hacks
- [x] Apply single container-width policy by page type
- [x] Normalize section spacing and vertical rhythm tokens
- [x] Remove unnecessary arbitrary layout values in migrated routes

## Phase 3 Checklist — Overlay Unification
- [x] Create shared portal-based modal and drawer wrappers
- [x] Define global z-index stack contract
- [x] Migrate Roleplay overlays and bottom sheets
- [x] Migrate Reading overlays/sheets
- [x] Migrate Lessons/Import/Profile overlays
- [x] Verify focus trap, escape-close, and scroll lock behavior

## Phase 4 Checklist — QA and Accessibility
- [ ] Run full device matrix (phone/tablet/desktop; portrait/landscape)
- [ ] Run platform matrix (Chrome/Safari/Firefox/Android/iOS)
- [ ] Complete keyboard stress protocol on input-heavy routes
- [ ] Validate safe-area behavior on notch/gesture devices
- [ ] Complete a11y pass (focus, keyboard nav, semantics, contrast)
- [x] Record findings and attach repro details in baseline docs

### Phase 4 Execution Artifacts
- Matrix log: `docs/baseline/phase4-qa-matrix-log.md`
- Manual execution script: `docs/baseline/phase4-manual-test-script.md`
- Findings templates: `docs/baseline/phase4-findings-entry-templates.md`
- Findings ledger: `docs/baseline/findings.md`

## Phase 5 Checklist — CI and Release Gates
- [x] Add CI workflows for lint/typecheck/build
- [x] Add visual regression tooling and baseline snapshots
- [x] Define required route list for screenshot diff checks
- [x] Add release readiness checklist (QA + a11y + perf smoke)
- [ ] Enforce branch protection using required checks

### Phase 5 Execution Artifacts
- CI workflow: `.github/workflows/ci.yml`
- Release gate checklist: `docs/release-readiness-checklist.md`
- Visual regression routes: `docs/visual-regression-routes.md`
- Playwright config: `playwright.visual.config.ts`
- Visual tests + baselines: `tests/visual/routes.spec.ts` + `tests/visual/routes.spec.ts-snapshots/`

---

## Definition of Done (Program Level)

- Shared primitives are the default path for new UI work.
- Shell/header/layout behavior is consistent across Standard and Immersive families.
- Overlays use one portal-based architecture with stable layering/focus behavior.
- QA and accessibility checks are documented, executed, and enforceable.
- CI gates prevent regressions before merge.

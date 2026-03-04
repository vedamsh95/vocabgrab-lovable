# Phase 4 QA Matrix Log

Use this log to execute and record manual QA for Phase 4 across device + platform matrix.

## Status Key
- PASS: validated with no blocking issues
- FAIL: reproducible defect found (add entry in findings)
- PARTIAL: validated with non-blocking issues
- N/A: not applicable for route/device combo

## Test Setup
- Build tested commit/date: 2026-03-04
- Environment:
  - Web: Chrome / Safari / Firefox
  - Mobile App: Android Capacitor / iOS Capacitor
- Reference runbooks:
  - docs/responsive-qa-runbook.md
  - docs/phase0-baseline-checklist.md
  - docs/baseline/phase4-manual-test-script.md
  - docs/baseline/phase4-findings-entry-templates.md

## Priority Routes
- /dashboard
- /library
- /study
- /reading
- /import
- /analytics
- /profile
- /roleplay
- /prosody
- /blueprints
- /cheat-codes
- /bloom
- /admin
- /login
- /auth/reset-password
- /onboarding

## Device Matrix
- Small phone portrait (320–430)
- Phone landscape
- Tablet portrait
- Tablet landscape
- Desktop (>=1280)

## Platform Matrix
- Chrome
- Safari
- Firefox
- Android Capacitor
- iOS Capacitor

## Route Validation Checklist (per run)
1. No top chrome overlap
2. No bottom nav/dock overlap
3. Single primary vertical scroll owner
4. Keyboard open/close keeps CTA reachable
5. Safe-area top/bottom respected
6. Modal/sheet/drawer stacking correct
7. Orientation change preserves interaction

## Route Expectations (Quick Reference)

Use this as the expected baseline when filling Matrix Execution Log.

| Route | Expected Primary Scroll Owner | Overlay / Input Expectations |
|---|---|---|
| /dashboard | Main content region only | Bottom dock remains visible; no card clipping under dock |
| /library | Main content list/grid region | Detail/modal overlays appear above shell chrome |
| /study | Main content workspace | Tabs/header stay stable; no double-scroll on desktop |
| /reading | Reader workspace (or overlay reader when opened) | Mobile sheets stack above content; reader overlay not clipped |
| /import | Main content region | Syntax/help modal centers and traps focus; keyboard does not hide CTA |
| /analytics | Main content analytics region | Charts/cards remain visible across orientation changes |
| /profile | Main content profile region | Edit/drawer overlays stay above nav and close on escape/backdrop |
| /roleplay | Chat/message region + composer area | Composer remains reachable with keyboard; lessons/settings sheets overlay correctly |
| /prosody | Practice workspace region | Recording CTA remains reachable during keyboard/orientation changes |
| /blueprints | Module content/player region | Modal/sheet content not clipped by shell header/dock |
| /cheat-codes | Module content/player region | Modal interactions maintain focus + scroll lock |
| /bloom | Feed region | Top HUD remains usable; no hidden controls under dock |
| /admin | Admin page content region | Tables/forms scroll in one owner; dialogs overlay above admin chrome |
| /login | Auth form region | Keyboard does not hide submit; safe-area respected on notch devices |
| /auth/reset-password | Auth form region | Input + submit remain reachable under keyboard |
| /onboarding | Onboarding content region | Step controls remain visible across orientation/device sizes |

## Failure Severity Guide

- P0: App blocked, critical CTA inaccessible, or route unusable.
- P1: Major overlap/keyboard/safe-area defect causing frequent task failure.
- P2: Visual/interaction inconsistency with workaround available.

---

## Matrix Execution Log

| Route | Device | Platform | Result | Notes | Findings Ref |
|---|---|---|---|---|---|
| /dashboard | Desktop >=1280 | Chrome | TODO |  |  |
| /library | Desktop >=1280 | Chrome | TODO |  |  |
| /study | Desktop >=1280 | Chrome | TODO |  |  |
| /reading | Desktop >=1280 | Chrome | TODO |  |  |
| /import | Desktop >=1280 | Chrome | TODO |  |  |
| /analytics | Desktop >=1280 | Chrome | TODO |  |  |
| /profile | Desktop >=1280 | Chrome | TODO |  |  |
| /roleplay | Desktop >=1280 | Chrome | TODO |  |  |
| /prosody | Desktop >=1280 | Chrome | TODO |  |  |
| /blueprints | Desktop >=1280 | Chrome | TODO |  |  |
| /cheat-codes | Desktop >=1280 | Chrome | TODO |  |  |
| /bloom | Desktop >=1280 | Chrome | TODO |  |  |
| /admin | Desktop >=1280 | Chrome | TODO |  |  |
| /login | Desktop >=1280 | Chrome | TODO |  |  |
| /auth/reset-password | Desktop >=1280 | Chrome | TODO |  |  |
| /onboarding | Desktop >=1280 | Chrome | TODO |  |  |

### Platform Batch Template (Copy for Safari/Firefox/Android/iOS)

| Route | Device | Platform | Result | Notes | Findings Ref |
|---|---|---|---|---|---|
| /dashboard | Small phone portrait | TODO | TODO |  |  |
| /dashboard | Phone landscape | TODO | TODO |  |  |
| /dashboard | Tablet portrait | TODO | TODO |  |  |
| /dashboard | Tablet landscape | TODO | TODO |  |  |
| /dashboard | Desktop >=1280 | TODO | TODO |  |  |
| /library | Small phone portrait | TODO | TODO |  |  |
| /library | Phone landscape | TODO | TODO |  |  |
| /library | Tablet portrait | TODO | TODO |  |  |
| /library | Tablet landscape | TODO | TODO |  |  |
| /library | Desktop >=1280 | TODO | TODO |  |  |
| /study | Small phone portrait | TODO | TODO |  |  |
| /study | Phone landscape | TODO | TODO |  |  |
| /study | Tablet portrait | TODO | TODO |  |  |
| /study | Tablet landscape | TODO | TODO |  |  |
| /study | Desktop >=1280 | TODO | TODO |  |  |
| /reading | Small phone portrait | TODO | TODO |  |  |
| /reading | Phone landscape | TODO | TODO |  |  |
| /reading | Tablet portrait | TODO | TODO |  |  |
| /reading | Tablet landscape | TODO | TODO |  |  |
| /reading | Desktop >=1280 | TODO | TODO |  |  |
| /import | Small phone portrait | TODO | TODO |  |  |
| /import | Phone landscape | TODO | TODO |  |  |
| /import | Tablet portrait | TODO | TODO |  |  |
| /import | Tablet landscape | TODO | TODO |  |  |
| /import | Desktop >=1280 | TODO | TODO |  |  |
| /analytics | Small phone portrait | TODO | TODO |  |  |
| /analytics | Phone landscape | TODO | TODO |  |  |
| /analytics | Tablet portrait | TODO | TODO |  |  |
| /analytics | Tablet landscape | TODO | TODO |  |  |
| /analytics | Desktop >=1280 | TODO | TODO |  |  |
| /profile | Small phone portrait | TODO | TODO |  |  |
| /profile | Phone landscape | TODO | TODO |  |  |
| /profile | Tablet portrait | TODO | TODO |  |  |
| /profile | Tablet landscape | TODO | TODO |  |  |
| /profile | Desktop >=1280 | TODO | TODO |  |  |
| /roleplay | Small phone portrait | TODO | TODO |  |  |
| /roleplay | Phone landscape | TODO | TODO |  |  |
| /roleplay | Tablet portrait | TODO | TODO |  |  |
| /roleplay | Tablet landscape | TODO | TODO |  |  |
| /roleplay | Desktop >=1280 | TODO | TODO |  |  |
| /prosody | Small phone portrait | TODO | TODO |  |  |
| /prosody | Phone landscape | TODO | TODO |  |  |
| /prosody | Tablet portrait | TODO | TODO |  |  |
| /prosody | Tablet landscape | TODO | TODO |  |  |
| /prosody | Desktop >=1280 | TODO | TODO |  |  |
| /blueprints | Small phone portrait | TODO | TODO |  |  |
| /blueprints | Phone landscape | TODO | TODO |  |  |
| /blueprints | Tablet portrait | TODO | TODO |  |  |
| /blueprints | Tablet landscape | TODO | TODO |  |  |
| /blueprints | Desktop >=1280 | TODO | TODO |  |  |
| /cheat-codes | Small phone portrait | TODO | TODO |  |  |
| /cheat-codes | Phone landscape | TODO | TODO |  |  |
| /cheat-codes | Tablet portrait | TODO | TODO |  |  |
| /cheat-codes | Tablet landscape | TODO | TODO |  |  |
| /cheat-codes | Desktop >=1280 | TODO | TODO |  |  |
| /bloom | Small phone portrait | TODO | TODO |  |  |
| /bloom | Phone landscape | TODO | TODO |  |  |
| /bloom | Tablet portrait | TODO | TODO |  |  |
| /bloom | Tablet landscape | TODO | TODO |  |  |
| /bloom | Desktop >=1280 | TODO | TODO |  |  |
| /admin | Small phone portrait | TODO | TODO |  |  |
| /admin | Phone landscape | TODO | TODO |  |  |
| /admin | Tablet portrait | TODO | TODO |  |  |
| /admin | Tablet landscape | TODO | TODO |  |  |
| /admin | Desktop >=1280 | TODO | TODO |  |  |
| /login | Small phone portrait | TODO | TODO |  |  |
| /login | Phone landscape | TODO | TODO |  |  |
| /login | Tablet portrait | TODO | TODO |  |  |
| /login | Tablet landscape | TODO | TODO |  |  |
| /login | Desktop >=1280 | TODO | TODO |  |  |
| /auth/reset-password | Small phone portrait | TODO | TODO |  |  |
| /auth/reset-password | Phone landscape | TODO | TODO |  |  |
| /auth/reset-password | Tablet portrait | TODO | TODO |  |  |
| /auth/reset-password | Tablet landscape | TODO | TODO |  |  |
| /auth/reset-password | Desktop >=1280 | TODO | TODO |  |  |
| /onboarding | Small phone portrait | TODO | TODO |  |  |
| /onboarding | Phone landscape | TODO | TODO |  |  |
| /onboarding | Tablet portrait | TODO | TODO |  |  |
| /onboarding | Tablet landscape | TODO | TODO |  |  |
| /onboarding | Desktop >=1280 | TODO | TODO |  |  |

---

## Keyboard Stress Log (Input-heavy Routes)

| Route | Device | Platform | Open/Close x3 | Rotate w/ keyboard open | CTA reachable | Result | Findings Ref |
|---|---|---|---|---|---|---|---|
| /roleplay | Small phone portrait | Android Capacitor | TODO | TODO | TODO | TODO |  |
| /prosody | Small phone portrait | Android Capacitor | TODO | TODO | TODO | TODO |  |
| /reading | Small phone portrait | Android Capacitor | TODO | TODO | TODO | TODO |  |
| /import | Small phone portrait | Android Capacitor | TODO | TODO | TODO | TODO |  |

---

## Safe-area / Orientation Log

| Route | Device | Platform | Notch/gesture inset OK | Landscape OK | Result | Findings Ref |
|---|---|---|---|---|---|---|
| /reading | iPhone (notch) | iOS Capacitor | TODO | TODO | TODO |  |
| /roleplay | iPhone (notch) | iOS Capacitor | TODO | TODO | TODO |  |
| /prosody | Android gesture nav | Android Capacitor | TODO | TODO | TODO |  |

---

## Exit Summary
- Critical defects count (P0/P1): TODO
- Non-critical defects count (P2): TODO
- Phase 4 recommendation: TODO (Advance / Hold)

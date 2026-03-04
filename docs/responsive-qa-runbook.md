# Responsive QA Runbook (Phase 5)

This runbook defines the manual validation flow for shell migration responsiveness.

## Scope

Validate all migrated shell families across:
- Standard routes
- Immersive routes
- Admin/Auth/Onboarding routes

## Device matrix

- Small phone portrait: 320–430 width
- Phone landscape
- Tablet portrait
- Tablet landscape
- Desktop >= 1280 width

## Platform matrix

- Web Chrome
- Web Safari
- Web Firefox
- Android Capacitor build
- iOS Capacitor build

## Priority routes

- `/dashboard`
- `/library`
- `/study`
- `/reading`
- `/import`
- `/analytics`
- `/profile`
- `/roleplay`
- `/prosody`
- `/blueprints`
- `/cheat-codes`
- `/bloom`
- `/admin`
- `/login`
- `/auth/reset-password`
- `/onboarding`

## Per-route validation checklist

1. No content hidden under top chrome
2. No content hidden under bottom dock/nav
3. Exactly one primary vertical scroll region behaves as expected
4. Keyboard open/close does not hide composer/input CTA
5. Safe-area top/bottom insets respected on notch/gesture devices
6. Sheets/modals/drawers stack above page content correctly
7. Orientation change preserves layout and interactivity

## Keyboard stress protocol (mobile)

1. Open route input/composer field
2. Enter text until content scrolls
3. Toggle keyboard open/close 3 times
4. Switch orientation while keyboard is open
5. Confirm input remains reachable and send action is visible

## Evidence logging

- Log findings in `docs/baseline/findings.md`
- Include route, platform, viewport, repro, expected vs actual
- Screenshots/videos remain optional but recommended for complex interactions

## Exit criteria for Phase 5

- No critical overlap defects in device/platform matrix
- No keyboard-obstruction defects on key input routes
- No shell-regression defects in route priority list

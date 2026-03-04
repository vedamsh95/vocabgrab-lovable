# Phase 0 Baseline Checklist

Use this checklist to capture pre-refactor behavior and prevent regressions.

Note: Screenshot/video capture is optional. Route-level QA notes in `docs/baseline/findings.md` are sufficient to progress.

## Core route baseline captures
- [ ] `/dashboard` (mobile + desktop)
- [ ] `/library` (mobile + desktop)
- [ ] `/study` (mobile + desktop)
- [ ] `/reading` (index + reader overlay)
- [ ] `/roleplay` (chat + walkie + sheet states)
- [ ] `/prosody`
- [ ] `/bloom`
- [ ] `/blueprints` (index + player)
- [ ] `/cheat-codes` (index + player)
- [ ] `/import` (json + ai modes)
- [ ] `/analytics`
- [ ] `/profile`
- [ ] `/admin` + subpages
- [ ] `/onboarding`

## Device matrix
- [ ] Small phone portrait
- [ ] Phone landscape
- [ ] Tablet portrait
- [ ] Tablet landscape
- [ ] Desktop large viewport

## Platform matrix
- [ ] Web Chrome
- [ ] Web Safari
- [ ] Web Firefox
- [ ] Android Capacitor app build
- [ ] iOS Capacitor app build

## Interaction checks
- [ ] Header overlap behavior recorded
- [ ] Bottom nav overlap behavior recorded
- [ ] Scroll owner behavior recorded
- [ ] Keyboard open/close behavior recorded
- [ ] Safe-area inset behavior recorded
- [ ] Overlay clipping behavior recorded

## Evidence storage
- [ ] Add issue log to `docs/baseline/findings.md`
- [ ] (Optional) Add screenshots to `docs/baseline/screenshots/`
- [ ] (Optional) Add videos to `docs/baseline/videos/`

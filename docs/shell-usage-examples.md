# Shell usage examples

## Standard app route

Use `StandardAppShell` for normal product pages (Dashboard, Library, Reading index, Profile, Analytics, Import).

- Put all route-level top chrome in `header`.
- Keep the page body in `children`.
- Do not add route-level fixed/sticky wrappers for app-level bars.

```tsx
<StandardAppShell header={<PageHeader title="Title" />}>
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    {/* route content */}
  </div>
</StandardAppShell>
```

## Immersive route

Use `ImmersiveShell` for arena/player-like experiences where overlays and composers are route-local.

```tsx
<ImmersiveShell top={<ImmersiveTopBar />} bottom={<Composer />}>
  <SceneContent />
</ImmersiveShell>
```

## Admin route

Use `AdminShell` for split-sidebar admin screens.

```tsx
<AdminShell header={<AdminHeader />} sidebar={<AdminSidebar />}>
  <AdminTable />
</AdminShell>
```

## Auth/onboarding route

Use `AuthOnboardingShell` for login/signup/onboarding flows.

```tsx
<AuthOnboardingShell top={<AuthBrand />}>
  <AuthCard />
</AuthOnboardingShell>
```

## Rules

- Keep one scroll owner per route (`main` in the shell).
- Use safe-area utilities (`pt-safe`, `pb-safe`, `px-safe`) and keyboard-safe utilities when needed.
- Keep modals/sheets on portal layers; avoid local z-index battles in route roots.

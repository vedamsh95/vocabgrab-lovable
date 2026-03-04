# Route to Shell Mapping (Phase 0 Deliverable)

This mapping enforces one shell family per route.

## Shell families
- Standard App Shell
- Immersive Shell
- Admin Shell
- Auth/Onboarding Shell

## Public routes
| Route | Component | Shell |
|---|---|---|
| `/` | `LandingPage` | Auth/Onboarding Shell (public fullscreen style) |
| `/login` | `AuthPage` | Auth/Onboarding Shell |
| `/auth/reset-password` | `ResetPassword` | Auth/Onboarding Shell |
| `/auth/callback` | `AuthCallback` | Auth/Onboarding Shell |

## Protected routes (standard)
| Route | Component | Shell |
|---|---|---|
| `/dashboard` | `Dashboard` | Standard App Shell |
| `/library` | `Library` | Standard App Shell |
| `/study` | `VocabularyStudio` | Standard App Shell |
| `/vocab` | redirect -> `/study?tab=lexicon` | Standard App Shell |
| `/flashcards` | redirect -> `/study?tab=flashcards` | Standard App Shell |
| `/practice` | redirect -> `/study?tab=practice` | Standard App Shell |
| `/reading` | `ReadingPage` (index/list view) | Standard App Shell |
| `/guide` | `GuidePage` | Standard App Shell |
| `/import` | `JsonImporter` | Standard App Shell |
| `/analytics` | `CostAnalyticsPage` | Standard App Shell |
| `/profile` | `ProfilePage` | Standard App Shell |

## Protected routes (immersive)
| Route | Component | Shell |
|---|---|---|
| `/roleplay` | `RoleplayArena` | Immersive Shell |
| `/prosody` | `ProsodyLab` | Immersive Shell |
| `/bloom` | `BloomScrollFeed` | Immersive Shell |
| `/blueprints` | `BlueprintView` (player mode) | Immersive Shell |
| `/cheat-codes` | `CheatCodePage` + `CheatCodeView` | Immersive Shell when player opens |
| `/bloom/import` | `BloomPackImporter` | Standard App Shell (admin-protected utility page) |

## Admin routes
| Route | Component | Shell |
|---|---|---|
| `/admin` | `AdminAnalyticsDashboard` | Admin Shell |
| `/admin/users` | `AdminUsersPage` | Admin Shell |
| `/admin/users/:userId` | `AdminUserDetailPage` | Admin Shell |
| `/admin/activity` | `AdminActivityFeed` | Admin Shell |

## Onboarding routes
| Route | Component | Shell |
|---|---|---|
| `/onboarding` | `OnboardingLayout` | Auth/Onboarding Shell |

## Notes
- Routes with mixed behavior today (e.g., `ReadingPage` opening fullscreen overlay) will be split into explicit shell-compliant patterns during migration.
- Any new route MUST be added here with exactly one shell assignment before implementation.

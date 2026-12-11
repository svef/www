// What the site renders — a compile-time switch, not an env var, so a change is a
// deploy and shows in the history:
//   false → the full site (both `main` and `dev` since launch, 2026-12-11)
//   true  → only the landing one-pager, plus the pages `LANDING_PAGES` lets through
//
// The switch is permanent: it is how the site is put behind a single page
// temporarily, around the Awards for instance. Set it on `main` only.
export const LANDING_ONLY = false

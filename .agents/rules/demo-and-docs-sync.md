---
description: Always update the gp-ui demo app, interactive previews, and documentation alongside every new feature or component so changes can be tested live as we go.
---

# Demo App & Documentation Sync Policy

- Whenever adding a new component, package, directive, service, or user-facing feature in `packages/*`, update `apps/gp-ui-demo` in the **same** task/milestone before considering the work done:
  - Add or update the live interactive preview in `apps/gp-ui-demo` (dedicated page or `component-docs` preview + `component-docs.data.ts` API table and code snippets).
  - Register any new route, sidebar catalogue item, and Command Palette entry in `apps/gp-ui-demo/src/app/app.routes.ts` and `app.ts`.
  - Exercise new inputs, modes, and edge cases interactively in the demo so they can be visually and functionally tested immediately.
- Keep package `README.md`, release notes (`docs/RELEASE_*.md`), and `whats-coming.data.ts` / `CHANGELOG.md` updated incrementally alongside the feature rather than deferring documentation to release day.

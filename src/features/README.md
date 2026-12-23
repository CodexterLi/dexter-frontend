# Features

Feature modules organized by **business domain**. Each subfolder owns that domain's views, hooks and types, and exposes them through a single `index.ts` barrel.

This document records the **decomposition logic**, that is, the rules for deciding "where a piece of code belongs". Read it before changing the directory structure.

## Domains

| Domain | Responsibility |
| --- | --- |
| `account/` | The signed-in user's account and profile |
| `invite/` | Invite codes and referrals |

Both are empty starting points. Adding a domain = copying the shape of an existing one.

## Structure

Every domain has the same shape:

```
features/<domain>/
  components/   # the domain's view components (kebab-case; may be split further into subdomain folders)
  hooks/        # composite hooks used only by this domain (use-*.ts; don't create the folder if there are none)
  types.ts      # the domain's types (keep a single file until it grows big enough to split)
  index.ts      # public entry: re-export what is public only from here
  README.md     # notes for the domain
```

From outside, always import through the barrel:

```ts
import { InviteView } from "@/features/invite";
```

Files within a domain use **relative paths** (`./` `../`); across domains and into shared layers use `@/` **absolute paths**.

## Decomposition logic: where does a piece of code go?

### Components

- **Business-agnostic, reusable by any domain** → `@/components/*` (`ui` / `provider`).
- **Serves only one domain** → `features/<domain>/components/`.
- Criterion: once it starts depending on specific business data/types, it belongs to a feature and must not stay in `components/`.

### Hooks: the easiest thing to put in the wrong place

There are two kinds, and the dividing line is **"what kind of thing it organizes"**:

- **Composite / orchestration hooks** (merge several queries + local state into one for a particular view, serving only their own domain)
  → `features/<domain>/hooks/`. E.g. `use-account-data`, `use-invite-data`.
- **Raw server-state hooks / cross-cutting infrastructure**
  → live in `src/hooks/` and are imported through the `@/hooks` barrel (never deep paths); **do not** stuff them into a feature.
  - `src/hooks/queries/`: the TanStack Query data layer. A query is often **shared across domains** (the current user's data is read by account, invite and the page layout alike).
  - General-purpose hooks directly under `src/hooks/` (e.g. `use-<name>.ts`): global utilities.

> **Why isn't the data layer split into features?** Because splitting it would **scatter a single domain's own data**: once a domain uses both a query of its own and one shared with another domain, "single-domain hooks move in and shared ones stay" cuts its data hooks in two. The value of the data layer lies in being **complete and cohesive** (shared query keys, cross-domain invalidation), so the whole layer stays in `src/hooks/queries/` (re-exported via `@/hooks`).

### Other shared layers (none of them are split into features)

`@/services` (API calls), `@/types` (cross-domain types), `@/lib` (infrastructure), `@/core`: these stay shared.

## Rules

- A feature **may** import: `@/components/*`, `@/hooks`, `@/services`, `@/types`, `@/lib`, `@/core`, `@/env`, and `@/server/<domain>/actions`.
- A feature **must not** import another feature. If two domains need to share something, lift it up into `@/components`, `@/hooks` or `@/lib`. A view that reads data from several domains goes through the shared `@/hooks` / `@/services`, not by importing other features directly.
- `@/components/*` **never imports** `@/features/*` (dependencies go one way).
- Domain types follow the domain that owns them; the design system (`@/components/ui`) stays business-neutral.

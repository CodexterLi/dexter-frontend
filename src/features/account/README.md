# Account

Domain feature module for **account**. Encapsulates the components and hooks that are specific to the Account domain.

## Structure

- `components/` — React components scoped to this domain.
- `hooks/` — React hooks scoped to this domain.
- `index.ts` — public entry; import via `@/features/account`.

## Conventions

- Keep domain-specific components, hooks, and types inside this folder.
- Reuse design-system primitives from `@/components/ui`; do not duplicate them here.
- Promote genuinely cross-domain code to `@/lib`, `@/hooks`, or `@/components/ui`.

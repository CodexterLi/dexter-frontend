# Invite

Domain feature module for **invite**. Encapsulates the components and hooks that are specific to the Invite domain.

## Structure

- `components/` — React components scoped to this domain.
- `hooks/` — React hooks scoped to this domain.
- `index.ts` — public entry; import via `@/features/invite`.

## Conventions

- Keep domain-specific components, hooks, and types inside this folder.
- Reuse design-system primitives from `@/components/ui`; do not duplicate them here.
- Promote genuinely cross-domain code to `@/lib`, `@/hooks`, or `@/components/ui`.

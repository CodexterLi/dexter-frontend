# dexter-frontend

English | [简体中文](README.zh-CN.md)

A Next.js 16 frontend scaffold. It pairs with the dexter backend scaffolds (`dexter-go`, `dexter-full`, `dexter-python`) through a shared API contract, and can also run backend code of its own through Server Functions.

## Tech stack

- **Framework**: Next.js 16 (App Router, Turbopack, React Compiler, Cache Components)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4, light and dark themes (next-themes)
- **Data**: TanStack Query; axios for the standalone backend; Server Functions + PostgreSQL (`pg`) for the app's own backend
- **State**: Zustand
- **Validation**: zod
- **i18n**: English and Simplified Chinese, a small built-in module (`src/core/i18n/`)
- **Package manager**: pnpm

## Getting started

Node.js 22.18 or later is required (the tests run `.ts` files directly).

```bash
pnpm install
cp .env.example .env   # then edit .env
pnpm dev               # http://localhost:3000
```

The home page checks its database connection through `DATABASE_URL`; everything else works without a database.

## Project structure

```
├── docs/                   # Project docs, start at docs/README.md; api/contract.yaml is the shared API contract
├── public/                 # Static assets (kept at the root)
├── scripts/                # contract-check: compares the contract copies
└── src/
    ├── app/                # Next.js App Router pages
    ├── components/
    │   ├── provider/       # Global providers (React Query, theme, i18n)
    │   └── ui/             # Business-neutral components
    ├── core/
    │   └── i18n/           # Locales, messages, server and client helpers
    ├── features/           # Business domains: components and hooks per domain
    ├── hooks/
    │   └── queries/        # React Query hooks
    ├── lib/                # Generic utilities
    │   └── api/            # Request client, interceptors, errors, case conversion, constants shared with the backend
    ├── server/             # The app's own backend: <domain>/{schema,service,actions,index}.ts
    │   └── example/        # Template domain (copy, rename, then delete)
    ├── services/           # Business API calls to the standalone backend
    ├── store/              # Zustand stores
    ├── types/              # Shared types; contract.gen.ts (generated) + contract.ts (contract checks)
    ├── env.ts              # Browser-visible configuration
    └── proxy.ts            # Next.js 16 Proxy (formerly middleware)
```

Business API calls go in `src/services/`; `src/lib/api/` holds only the shared infrastructure: the request client, interceptors, error handling and case conversion. Client request state wrappers go in `src/hooks/queries/`.

Backend work the app does itself (reading the database, computing, SDKs that need secrets) goes in `src/server/<domain>/`. Clients call it through Server Functions (`actions.ts`), not over HTTP / axios; the rules are in `src/server/README.md`.

## Docs

The project docs are in `docs/`; start at `docs/README.md`: architecture, how each business domain works now, the APIs, local development and the to-do list are all there.

## API contract

`docs/api/contract.yaml` is the API contract shared by the backend scaffolds (`dexter-full`, `dexter-go`, `dexter-python`). The copy in this repository is byte-identical; never edit or reformat it by hand. The path that calls the standalone backend (`src/lib/api/` + `src/services/`) stays aligned with it in three ways:

- **Types**: `pnpm gen:api` generates `src/types/contract.gen.ts` from the contract; `src/types/contract.ts` checks at compile time that the hand-written types (the error body) match the generated ones, so `pnpm typecheck` and `pnpm build` fail when they drift. `pnpm gen:api:check` checks that the generated file is not stale.
- **Constants**: the API prefix and the auth paths are kept in `src/lib/api/contract.ts`; `src/lib/api/contract.test.mjs` reads the contract and checks them one by one. It runs with `pnpm test` (Node's built-in test runner).
- **Copies**: `pnpm contract:check` compares the contract byte by byte with the copies in the sibling directories `../dexter-full`, `../dexter-go` and `../dexter-python`, skipping the ones that are absent.

When the contract changes: copy the new `contract.yaml` here unchanged → `pnpm gen:api` → `make check`, fixing the hand-written types and constants until it passes → `pnpm contract:check`. Details are in API Contract in `AGENTS.md`.

## Makefile commands

```bash
make install         # pnpm install
make dev             # pnpm dev
make build           # pnpm build
make lint            # ESLint
make typecheck       # tsc --noEmit
make test            # Node's built-in test runner
make check           # lint, typecheck, test, docs-check, then check that the generated contract types are not stale
make docs-check      # check docs/ against the code (needs the dx-docs skill; skipped when it is not installed)
make gen-api         # regenerate src/types/contract.gen.ts after the contract changes
make contract-check  # compare the contract with the copies in the sibling backend repositories
make upgrade         # move every dependency to its latest version (TypeScript stays on 6.x: typescript-eslint does not support 7 yet)
```

## Deployment

The repository has no deployment configuration. It builds as a standard Next.js app:

```bash
pnpm build
pnpm start
```

## License

[MIT](LICENSE)

# Project Agent Guide

`CLAUDE.md` is a single line, `@AGENTS.md`, that imports this file: the rules are written here only.

**Language: everything outside `docs/` is in English**: code comments, log and error messages, scripts, configuration, comments in `.env.example` and the Makefile, `AGENTS.md`, the READMEs next to the code (such as `src/server/README.md`) and commit messages. UI copy is the exception: it lives in the locale files under `src/core/i18n/messages/`. **Documents under `docs/` are in Chinese.** `README.md` is in English and `README.zh-CN.md` is its Chinese mirror; keep the two in sync.

## Structure

- Keep application source under `src/`.
- Keep `public/` at the repository root. Do not move it into `src/`.
- Keep Next.js route files under `src/app/`.
- Keep the global Next.js proxy at `src/proxy.ts`, next to `src/app/`.
- Use `@/*` imports for source modules. The alias points to `src/*`.

## Module Boundaries

- `src/lib/api/` is for API infrastructure only: request clients, interceptors, error handling, and request/response normalization.
- Put business API calls in `src/services/`.
- Put cross-module shared types in `src/types/`.
- Keep domain-specific types next to the domain that owns them.
- `src/core/` is for app-wide capabilities such as i18n.
- `src/lib/` is for reusable, domain-neutral utilities.
- `src/hooks/` is for cross-module hooks.
- Put client request state wrappers in `src/hooks/queries/`.
- Import cross-module hooks through the barrel (`@/hooks`), not deep paths; files inside `src/hooks/` use relative imports (enforced by ESLint).
- `src/features/` holds domain-oriented modules. Each subfolder owns one domain's components, hooks, and types. See `src/features/README.md`.
- `src/server/` is the Next-hosted backend (database access, SDKs, secrets). See `src/server/README.md` and the Server section below.
- Do not introduce `src/domains/` or `src/locales/` (enforced by `src/lib/structure.test.mjs`).

## Features

- Group domain-specific components and hooks under `src/features/<domain>/`.
- Each domain follows the same shape: `components/`, `hooks/`, an `index.ts` barrel re-exporting both, and a `README.md`.
- Import a domain through its barrel (`@/features/<domain>`); features must not import other features, and `src/components/` never imports from `src/features/` (enforced by ESLint).
- A feature may import from `@/components/*`, `@/lib`, `@/core`, `@/hooks`, `@/services`, `@/types`, `@/env`, and `@/server/<domain>/actions`.
- Promote shared code across features to `@/lib`, `@/hooks`, or `@/components/ui`.
- Keep `@/components/ui` domain-neutral (design system); do not put domain code there.

## Server (Next-hosted backend)

- Put server-side business code under `src/server/<domain>/` with the fixed shape `schema.ts` (zod input) / `service.ts` (logic, `import "server-only"`) / `actions.ts` (`"use server"` boundary) / `index.ts` (server-only barrel). `src/server/example/` is the template; copy, rename, then delete it.
- Client code (features, hooks, components) may import **only** `@/server/<domain>/actions`. `service.ts`, `db.ts`, and barrels are for `src/app/**` server components, route handlers, and scripts.
- Server Functions are public endpoints: re-validate every input with zod on the server.
- Server Functions return `ActionResult<T>` (`src/types/action-result.ts`) via `run()` from `src/server/action-result.ts`; never rely on thrown errors reaching the client (Next redacts them in production). Client side, `unwrap()` from `@/lib/action-result` turns failures into thrown errors for React Query.
- Keep actions thin (parse → service → result) and services free of HTTP/cookie/Next APIs; read session in the action, pass ids to the service.
- Cross-layer DTOs live in `src/types/<domain>.ts`; inferred input types live in `schema.ts`.
- `src/lib/api/request` (axios) and `src/services/` are for a standalone backend only. Do not add `src/app/api` route handlers that duplicate an existing Server Function; route handlers exist for non-React callers (webhooks, external systems, streaming).
- Server-only env vars are read in `src/server/env.ts` (`serverEnv`, guarded by `import "server-only"`) without the `NEXT_PUBLIC_` prefix and mirrored in `.env.example`. `src/env.ts` holds only browser-visible `NEXT_PUBLIC_*` config.

## Naming

- Use kebab-case filenames under `src/` (enforced by `src/lib/structure.test.mjs`), for example `theme-toggle.tsx`.
- Export React components in PascalCase, for example `ThemeToggle`.
- Use camelCase for TypeScript variables and functions.
- Use snake_case only when matching backend payloads, URL parameters, cookies, or persisted external contracts.

## API Conventions

- Keep backend payload conversion inside the API layer.
- The standalone backend (`dexter-go` / `dexter-full`) contract: endpoints under `/api/v1/*`, snake_case JSON, UUID string IDs, the session in HttpOnly cookies (`access_token` / `refresh_token`), and errors as `{"error": {"code", "message", "status", "details"}}`.
- `request` sends cookies and no CSRF token: the backend rejects cross-origin writes by request origin (`Sec-Fetch-Site` / `Origin`). When the app is served from a different origin than the API, that origin must be listed in the backend's `cors.allowed_origins`, otherwise writes return 403.
- On a 401, `request` refreshes the session once via `POST /api/v1/auth/refresh` and replays the request; concurrent 401s share one refresh. Pass `skipAuthRefresh: true` on login / refresh calls and `refreshOnUnauthorized: false` when creating third-party instances.
- Every failure is an `ApiErrorClass` with `detail` / `status` / `reason`. The backend answers in Google's API error model (`error.code` is the HTTP status, `error.status` the canonical status name, `error.details[].reason` the stable cause); `reason` (for example `USER_NOT_FOUND`) is what to branch on and the key for client-side translation, never the message. The reasons every backend shares are in `ERROR_REASONS` (`src/lib/api/contract.ts`).
- Frontend code should use camelCase objects unless it is directly modeling an external contract.
- Use `invite_code` for invite-code URL parameters and cookies when needed.
- Do not place React Query hooks in `src/lib/api/`; put them under `src/hooks/queries/`.
- Backend entity IDs are UUID strings. Type them as `ApiId` (`src/types/api.ts`) and treat them as opaque: never convert them to `number`, compare them numerically, or derive ordering from them.

## API Contract

- `docs/api/contract.yaml` is the contract shared by the backend scaffolds (`dexter-full`, `dexter-go`, `dexter-python`), copied here byte for byte. Never edit or reformat it. `pnpm contract:check` (`make contract-check`) compares it with the copies in sibling checkouts and skips the ones that are absent.
- `src/types/contract.gen.ts` is generated from it by `pnpm gen:api`. Never edit it by hand (ESLint ignores it); `pnpm gen:api:check` fails when it is stale.
- A hand-written type that mirrors a contract schema (currently `ErrorResponse`) must be registered in `src/types/contract.ts`, which checks at compile time that it equals the generated type: the body of a successful response after converting its keys to camelCase, the error body as sent (the request layer does not convert the keys of a failed response).
- Values shared with the backend (the API prefix, the auth paths) live in `src/lib/api/contract.ts`; the request layer and `src/services/` import them instead of repeating literals. `src/lib/api/contract.test.mjs` reads the contract and checks them: the prefix equals `x-contract.api-prefix`, every auth path is an operation in `paths` with the method the client sends, and the contract's field and pagination parameter names survive the camelCase / snake_case conversion.
- Tests run on Node's built-in runner (`pnpm test`, Node 22.18+), which loads `.ts` files by stripping their types. A module imported by a test must stay self-contained: no `@/*` imports, no enums or namespaces.
- When the app starts using another part of the contract, register it the same way: a page envelope type for `PageResponse` in `src/types/contract.ts`; a business-code table, a default page size, or the validation-failure rule (`400` + `INVALID_REQUEST`) as constants in `src/lib/api/contract.ts`, compared with `x-contract` in the test. The scaffold uses none of these yet, so nothing checks them.
- When the contract changes: copy the new file here unchanged, run `pnpm gen:api`, fix the hand-written types and constants until `pnpm typecheck` and `pnpm test` pass, then run `pnpm contract:check`. To change the contract itself, edit one copy and copy it to every repository; never edit only this one.

## i18n

- Supported locales and the cookie live in `src/core/i18n/config.ts`; messages live in `src/core/i18n/messages/`, one file per locale. `en-US.ts` defines the shape (`Messages`) and every other locale must match it, so a missing key fails `pnpm typecheck`.
- Server components read the locale with `getMessages()` from `@/core/i18n/server` (cookie `locale`, then `Accept-Language`, then `en-US`). Calling it makes the component dynamic, so render it inside `<Suspense>`.
- Client components use `useI18n()` from `@/core/i18n/client` (`{ locale, t, setLocale }`). The first render uses `en-US` to match the static shell, then switches to the user's locale. `setLocale` writes the cookie and refreshes server components.
- Fill placeholders with `formatMessage(t.section.key, { name })`.
- Do not add a second top-level `src/locales/` tree.

## Verification

- Run `pnpm lint` after structural or import changes.
- Run `make check` (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `make docs-check`, `pnpm gen:api:check`) after touching `src/lib/api`, `src/services`, `src/types`, or `docs/api/contract.yaml`. Run `pnpm contract:check` after replacing the contract.
- Run `pnpm build` after moving Next.js entry files, changing aliases, or touching `src/app` / `src/proxy.ts` / `src/server`.
- `make upgrade` moves every dependency to its latest version except TypeScript, which is held at 6.x by `pnpm.updateConfig.ignoreDependencies` in `package.json`: `typescript-eslint` (pulled in by `eslint-config-next`) rejects TypeScript 7, so `pnpm lint` fails with it. Remove the hold once `typescript-eslint` supports TypeScript 7. After upgrading, run `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build`.

## Docs

The docs are in `docs/`; their categories and how to write them are in `docs/README.md`. `docs/` is not loaded automatically; read what you need from it:

- How the system is put together, architecture decisions: `docs/architecture.md`
- How each business domain behaves now and where its code is: `docs/features/`
- Calling the standalone backend, pages and Server Functions: `docs/api/README.md`
- Local development, configuration: `docs/dev/`
- Known issues, questions waiting for the user: `docs/todo/README.md`

When you change code, update the docs in the same change, not later:

- Behavior changed: update the matching document under `docs/features/`. A new business domain gets a new document.
- An API added, changed or removed: update `docs/api/`. `docs/api/contract.yaml` is the exception: it is only ever copied whole from another repository.
- A change downstream can see: add a line to this month's file in `docs/changelog/`.
- Run `make docs-check` before you finish (`make check` runs it too); the work is not done until it passes.

# Server (Next's built-in backend)

`src/server/` is business code that runs on the Next server: database access, third-party SDKs, logic that needs secrets. It and `src/lib/api/` (axios requests to a standalone backend) are **two paths that do not replace each other**:

| Scenario | Which path |
| --- | --- |
| The feature is implemented by this project itself (reading the database, running computations, calling SDKs that need secrets) | `src/server/<domain>/` + Server Function |
| The feature is provided by a standalone backend | `src/services/<domain>.ts` + `request` (axios) |

Both paths are transparent to the features layer: features depend on `@/hooks` (backed by `src/hooks/queries/`), and whether a hook's `queryFn` calls a Server Function or `services` is an implementation detail. To move a domain from the built-in backend to a standalone backend, change only the hook's `queryFn`.

## Directory shape

```
server/
  action-result.ts        ok / fail / toFailure / run (shared server helpers)
  env.ts                  serverEnv: server-only environment variables; import "server-only"
  logger.ts               createLogger(scope): uniform timestamp/level/module name, LOG_LEVEL sets the threshold
  db.ts                   pg connection pool singleton + query() convenience wrapper
  <domain>/
    schema.ts             input zod schema + parse*(), types inferred from the schema
    service.ts            business logic / data access; import "server-only"
    actions.ts            "use server" boundary: validate → service → ActionResult
    index.ts              server barrel (used only by server components, routes and scripts under app/**)
    README.md
```

`example/` is a template domain: copy and rename it, then delete it.

## Rules

### Boundaries

- **The client may import only `@/server/<domain>/actions`.** Next replaces `"use server"` files with RPC stubs, so service / db never reach the client bundle. Any `@/server/<domain>/service` or `@/server/db` in features, hooks or components is a mistake.
- **The first line of service and db files is `import "server-only"`**: as soon as client code imports one, the build fails outright instead of bundling secrets into the browser.
- `actions.ts` may export only async functions (a hard requirement of `"use server"`); don't put types or constants in it. Types go in `src/types/` (shared across layers) or `schema.ts` (inferred by zod).
- Server components under `src/app/**` may import `@/server/<domain>` (the barrel) directly to fetch data for SSR, without going through an action.
- Cross-layer DTOs go in `src/types/<domain>.ts`; server and client both take them from there, defined in one place.

### Input and output

- **A Server Function is a public entry point**: anyone can build a request that calls it, so input must be validated again with zod on the server. Don't trust the client.
- **Return `ActionResult<T>`, don't throw**: in production, Next redacts errors thrown by a Server Function, and the client can't see the cause. Wrap calls in `run(() => ...)`: zod errors become `validation` automatically, and other errors are logged and carry only their message.
- Error messages are user-facing text, with no stack traces, SQL, connection strings or secrets; sensitive details go only into server logs.
- Inputs and return values must be serializable (plain object / array / primitives / Date); `Map`, `Set`, class instances and functions cannot cross the boundary.
- On the client, use `unwrap()` from `@/lib/action-result` to unwrap the result object (failure → throw) and hand it to React Query's error state or a toast.

### Layers

```
actions.ts  parse, validate, call service, wrap in ActionResult        ← thin
service.ts  business rules, transactions, caching, combining data sources ← thick
db.ts / third-party SDKs                                                 ← I/O only
```

- No business logic in actions; services know nothing of Server Functions / HTTP / cookies.
- When the current user is needed, read and verify the session from `cookies()` / `headers()` in the action, then pass the user ID to the service.
- After a successful write, call `revalidatePath` / `revalidateTag` in the action, not in the service.

### Database and caching

- The scaffold ships with `pg`; `src/server/db.ts` provides the connection pool singleton `getPool()` and the read-only convenience wrapper `query<Row>(sql, params)`; `pingDatabase()` in `example/service.ts` shows how to use them. To switch to an ORM (Prisma / Drizzle), replace the implementation of `db.ts`; the service-layer interface stays the same.
- The connection pool is a `globalThis` singleton (dev hot reload re-runs modules), `max` is kept small, and the connection string is read only from `serverEnv.DATABASE_URL` (server variables have no `NEXT_PUBLIC_` prefix).
- SQL is always parameterized (`$1, $2`), never built by string concatenation; SQL is written only in services / repositories, never in actions or components.
- Select only the columns you need; solve N+1 with a single SQL statement or a batch query.
- For results that are expensive to compute and have stable inputs, cache them in-process in the service with a `Map` + TTL, and merge identical requests that are already in flight (inflight); for caching across instances, add Redis.
- This template enables `cacheComponents`: in server components, reads of request-time information or of data that changes over time must sit inside a `Suspense` boundary or be marked `"use cache"` explicitly.

### Logging

- Server logs all go through `src/server/logger.ts`: `const logger = createLogger("<module-name>")`, then `logger.info / warn / error / debug`, with a uniform timestamp, level and module scope; the `LOG_LEVEL` environment variable sets the threshold (default info).
- Production `next start` / standalone has **no request logs** (`GET / 200 in 12ms` is dev-only), so log key business actions yourself: one line on entry (who, what, a summary of the parameters), one on completion (duration, result size), one on failure (error level, with the original error).
- `console.log` is allowed only inside `logger.ts`; `toFailure` in `action-result.ts` is already wired in, so uncaught errors automatically produce an error line.
- Logs never contain secrets, connection strings, full SQL or sensitive user data; when you need structured JSON / sampling / multiple outputs, switch to pino and keep the `createLogger` interface unchanged.

### Configuration

- Server environment variables are read in one place, `src/server/env.ts` (`serverEnv`, first line `import "server-only"`, so the build fails if client code imports it; browser-visible `NEXT_PUBLIC_*` live in `src/env.ts`), and are kept in sync with `.env.example`.
- Don't hard-code URLs or secrets in business code; local defaults may appear only in `.env.example`.

### Testing and verification

- Schemas and services are pure functions / functions with injectable dependencies, so write unit tests for them first; actions are thin shells and are not tested on their own.
- After changing `src/server/**`, run `pnpm lint` and `pnpm build`: `server-only` boundary violations, non-function exports from `"use server"` and invalid serialization only show up at build time.

## When you still need `src/app/api/` routes

Create a Route Handler only when a **non-React client** has to call it: webhook callbacks, calls from external systems / curl / scheduled jobs, or when you need a streaming response or custom headers. It should share the same service as the action and do only the HTTP adaptation (parse → service → `Response.json`). Don't duplicate a route for a feature that already has a Server Function just to "look like REST".

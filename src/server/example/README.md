# example (template domain, just delete it)

Shows the standard shape of `src/server/<domain>/`; it has no business meaning. When adding a domain, copy this directory and rename it.

```
server/example/
  schema.ts     input zod schema + parse function (types inferred from the schema)
  service.ts    business logic / data access (import "server-only"): greet is pure computation, pingDatabase goes through ../db
  actions.ts    "use server" boundary: validate → service → ActionResult
  index.ts      server barrel (only for server components and scripts under app/**)
```

For how the client consumes it, see `src/hooks/queries/use-example.ts`.

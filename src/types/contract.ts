/**
 * Compile-time contract check: every hand-written type that mirrors a schema of the
 * shared backend contract (docs/api/contract.yaml) must equal the type generated from
 * it (./contract.gen.ts, written by `pnpm gen:api`). A mismatch fails `pnpm typecheck`
 * and `pnpm build`. This file holds types only and never reaches the bundle.
 */

import type { ErrorResponse } from "./api";
import type { components } from "./contract.gen";

type Schemas = components["schemas"];

type CamelCase<S extends string> = S extends `${infer Head}_${infer Tail}`
  ? `${Head}${Capitalize<CamelCase<Tail>>}`
  : S;

/**
 * Recursively converts object keys from snake_case to camelCase, the way the
 * request layer does at runtime (see lib/api/case-converter.ts). Compare the
 * body of a successful response as `CamelKeysDeep<Schemas["..."]>`.
 */
export type CamelKeysDeep<T> = T extends readonly (infer Item)[]
  ? CamelKeysDeep<Item>[]
  : T extends object
    ? {
        [K in keyof T as K extends string ? CamelCase<K> : K]: CamelKeysDeep<
          T[K]
        >;
      }
    : T;

type Equals<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

type Assert<T extends true> = T;

/**
 * One line per hand-written type that mirrors a contract schema. Bodies of successful
 * responses reach the app in camelCase, so they are compared after key conversion; the
 * error body is read as sent. When you add a type for another contract schema (for
 * example a page envelope for PageResponse), add its line here so it cannot drift.
 */
export type ContractChecks = [
  Assert<Equals<ErrorResponse, Schemas["ErrorResponse"]>>,
];

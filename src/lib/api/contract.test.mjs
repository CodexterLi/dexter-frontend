import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { parse } from "yaml";

import { toCamelCase, toSnakeCase } from "./case-converter.ts";
import {
  API_PREFIX,
  AUTH_PATHS,
  ERROR_INFO_TYPE,
  ERROR_REASONS,
} from "./contract.ts";

// These tests check this client against docs/api/contract.yaml, the contract shared by
// every backend scaffold, the way each backend checks itself against its own copy.
// Expected values are read from the file, so they follow the contract when it changes.
const contract = parse(
  readFileSync(
    new URL("../../../docs/api/contract.yaml", import.meta.url),
    "utf8",
  ),
);
const shared = contract["x-contract"];

// The method this client sends to each shared auth path (see request.ts and services/auth.ts).
const methods = { refresh: "post", me: "get", logout: "post" };

/** Every property name of a schema, nested objects and array items included. */
function propertyNames(schema) {
  const own = Object.entries(schema.properties ?? {}).flatMap(
    ([name, property]) => [name, ...propertyNames(property)],
  );
  return schema.items ? [...own, ...propertyNames(schema.items)] : own;
}

test("the client knows exactly the error reasons every backend shares", () => {
  assert.equal(ERROR_INFO_TYPE, shared.errors["error-info-type"]);
  assert.deepEqual(
    Object.values(ERROR_REASONS).sort(),
    Object.keys(shared.errors.reasons).sort(),
  );
});

test("business endpoints live under the contract's API prefix", () => {
  assert.equal(API_PREFIX, shared["api-prefix"]);
});

test("every shared auth path is an operation of the contract", () => {
  assert.deepEqual(Object.keys(AUTH_PATHS).sort(), Object.keys(methods).sort());

  for (const [name, path] of Object.entries(AUTH_PATHS)) {
    const method = methods[name];
    assert.ok(
      contract.paths[path]?.[method],
      `${method.toUpperCase()} ${path} is not an operation of the contract`,
    );
  }
});

test("the contract's field names stay intact through the key conversion", () => {
  // App code writes query parameters and reads bodies in camelCase; the request layer
  // converts them. A name that does not survive the round trip would reach the backend
  // under another spelling.
  const names = [
    shared.pagination["page-param"],
    shared.pagination["page-size-param"],
    ...Object.values(contract.components.schemas).flatMap(propertyNames),
  ];
  const wire = Object.fromEntries(names.map((name) => [name, true]));

  assert.ok(!names.includes(undefined), "the contract names both pagination parameters");
  assert.deepEqual(toSnakeCase(toCamelCase(wire)), wire);
});

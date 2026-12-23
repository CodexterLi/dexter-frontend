import assert from "node:assert/strict";
import test from "node:test";

import { toCamelCase, toSnakeCase } from "./case-converter.ts";

test("converts nested objects and arrays both ways", () => {
  const wire = {
    user_id: "1",
    created_at: "2026-01-01T00:00:00Z",
    roles: [{ role_name: "admin" }],
  };
  const app = {
    userId: "1",
    createdAt: "2026-01-01T00:00:00Z",
    roles: [{ roleName: "admin" }],
  };

  assert.deepEqual(toCamelCase(wire), app);
  assert.deepEqual(toSnakeCase(app), wire);
});

test("separates numeric suffixes in outgoing snake_case keys", () => {
  assert.deepEqual(toSnakeCase({ change24h: "1.5", volume30d: "1000" }), {
    change_24h: "1.5",
    volume_30d: "1000",
  });
});

test("keeps digit-bearing fields reversible", () => {
  const wire = {
    change_24h: "1.5",
    change_pct_24h: "0.25",
    volume_30d: "1000",
  };

  assert.deepEqual(toSnakeCase(toCamelCase(wire)), wire);
});

test("leaves non-plain objects untouched", () => {
  const date = new Date(0);
  const converted = toCamelCase({ sent_at: date });

  assert.deepEqual(converted, { sentAt: date });
  assert.equal(converted.sentAt, date);
});

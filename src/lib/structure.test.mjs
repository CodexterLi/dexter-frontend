import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const SRC_DIR = fileURLToPath(new URL("..", import.meta.url));
const ALLOWED_NON_KEBAB = new Set(["en-US.ts", "zh-CN.ts", "README.md"]);
const KEBAB_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9-]+)*$/;

function walkFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walkFiles(full) : [full];
  });
}

test("server-only files start with import \"server-only\"", () => {
  const serverDir = path.join(SRC_DIR, "server");
  const required = [
    path.join(serverDir, "db.ts"),
    path.join(serverDir, "env.ts"),
    path.join(serverDir, "logger.ts"),
    path.join(serverDir, "action-result.ts"),
    ...walkFiles(serverDir).filter((file) => path.basename(file) === "service.ts"),
  ];

  for (const file of required) {
    assert.ok(existsSync(file), `missing expected server file: ${file}`);
    const firstLine = readFileSync(file, "utf8").split(/\r?\n/, 1)[0]?.trim();
    assert.equal(
      firstLine,
      'import "server-only";',
      `${path.relative(SRC_DIR, file)} must start with import "server-only";`,
    );
  }
});

test("forbids top-level src/domains and src/locales directories", () => {
  assert.equal(
    existsSync(path.join(SRC_DIR, "domains")),
    false,
    "src/domains/ is forbidden; use src/features/",
  );
  assert.equal(
    existsSync(path.join(SRC_DIR, "locales")),
    false,
    "src/locales/ is forbidden; use src/core/i18n/messages/",
  );
});

test("uses kebab-case filenames under src/", () => {
  const invalid = walkFiles(SRC_DIR)
    .map((file) => path.relative(SRC_DIR, file))
    .filter((rel) => {
      const base = path.basename(rel);
      if (ALLOWED_NON_KEBAB.has(base) || base.endsWith(".d.ts")) {
        return false;
      }
      return !KEBAB_FILE.test(base);
    });

  assert.deepEqual(invalid, [], `non-kebab-case filenames in src/: ${invalid.join(", ")}`);
});

// Compares docs/api/contract.yaml byte for byte with the copies in sibling scaffold
// checkouts, like `make contract-check` in the backends. The file must be identical in
// every scaffold; absent siblings are skipped and any difference exits non-zero.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const CONTRACT = "docs/api/contract.yaml";
const SIBLINGS = ["dexter-full", "dexter-go", "dexter-python"];

const root = path.resolve(import.meta.dirname, "..");
const ours = readFileSync(path.join(root, CONTRACT));

let compared = 0;
let status = 0;
for (const repo of SIBLINGS) {
  const theirs = path.join(root, "..", repo, CONTRACT);
  if (!existsSync(theirs)) continue;
  compared += 1;
  if (ours.equals(readFileSync(theirs))) {
    console.log(`✅ same as ${repo}`);
  } else {
    console.log(`❌ differs from ../${repo}/${CONTRACT}`);
    status = 1;
  }
}
if (compared === 0) {
  console.log(`no sibling checkout to compare with (looked for ${SIBLINGS.join(", ")})`);
}
process.exit(status);

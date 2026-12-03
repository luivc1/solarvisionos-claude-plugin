import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ROOT } from "./helpers.mjs";

const read = f => fs.readFileSync(`${ROOT}/${f}`, "utf8");

test("AGENTS.md lists the protected areas that need Wiz's OK", () => {
  const a = read("AGENTS.md");
  for (const k of [".mcp.json", "LICENSE", "contracts/tools.json", "svos-basics", "release-check", "confirm_token", "America/Puerto_Rico", "Lovable", "Generated with Claude Code"]) assert.ok(a.includes(k), k);
  assert.match(a, /check with Wiz/i);
  assert.match(a, /single source of truth/i);
});

test("CLAUDE.md and GEMINI.md point every agent at AGENTS.md", () => {
  for (const f of ["CLAUDE.md", "GEMINI.md"]) assert.match(read(f), /@AGENTS\.md/, f);
});

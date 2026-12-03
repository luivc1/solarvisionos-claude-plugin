import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ROOT, readJson, readSkill } from "./helpers.mjs";
import { releaseProblems } from "../scripts/release-check.mjs";

test(".mcp.json uses the live SVOS MCP server URL", () => {
  assert.equal(readJson("plugins/solarvisionos/.mcp.json").mcpServers.solarvisionos.url, "https://fyptkzmnknwavaotqkem.supabase.co/functions/v1/mcp");
});

test("repo is Apache-2.0 licensed", () => {
  assert.equal(readJson("plugins/solarvisionos/.claude-plugin/plugin.json").license, "Apache-2.0");
  const l = fs.readFileSync(`${ROOT}/LICENSE`, "utf8");
  assert.match(l, /Apache License\s+Version 2\.0, January 2004/);
  assert.match(l, /does not grant permission to use the trade\s+names, trademarks/);
});

test("basics carries the guide's ID and empty-result rules", () => {
  const b = readSkill("svos-basics").body;
  assert.match(b, /never (make up|fabricate|invent) .*IDs?/i);
  assert.match(b, /comes back empty/i);
});

test("release check passes on the real repo files", () => {
  assert.deepEqual(releaseProblems({ mcp: readJson("plugins/solarvisionos/.mcp.json"), contract: readJson("contracts/tools.json") }), []);
});

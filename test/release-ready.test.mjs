import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ROOT, readJson, readSkill } from "./helpers.mjs";
import { releaseProblems } from "../scripts/release-check.mjs";

test(".mcp.json uses the live SVOS MCP server URL", () => {
  assert.equal(readJson("plugins/solarvisionos/.mcp.json").mcpServers.solarvisionos.url, "https://fyptkzmnknwavaotqkem.supabase.co/functions/v1/mcp");
});

test("repo uses the SolarVisionOS proprietary license", () => {
  assert.equal(readJson("plugins/solarvisionos/.claude-plugin/plugin.json").license, "LicenseRef-SolarVisionOS-Proprietary");
  const l = fs.readFileSync(`${ROOT}/LICENSE`, "utf8");
  assert.match(l, /Copyright \(c\) 2026 Solar Vision OS/);
  assert.match(l, /active\s+Solar Vision OS\s+subscription/);
  assert.match(l, /may not copy,\s+modify,\s+distribute/i);
  assert.match(l, /trademarks/i);
  assert.doesNotMatch(l, /Apache License/);
  assert.equal(fs.existsSync(`${ROOT}/NOTICE`), false);
});

test("basics carries the guide's ID and empty-result rules", () => {
  const b = readSkill("svos-basics").body;
  assert.match(b, /never (make up|fabricate|invent) .*IDs?/i);
  assert.match(b, /comes back empty/i);
});

test("release check passes on the real repo files", () => {
  assert.deepEqual(releaseProblems({ mcp: readJson("plugins/solarvisionos/.mcp.json"), contract: readJson("contracts/tools.json") }), []);
});

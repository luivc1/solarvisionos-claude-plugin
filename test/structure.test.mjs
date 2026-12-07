import { test } from "node:test";
import assert from "node:assert/strict";
import { readJson } from "./helpers.mjs";

test("marketplace lists solarvisionos at ./plugins/solarvisionos", () => {
  const m = readJson(".claude-plugin/marketplace.json");
  assert.equal(m.name, "solarvisionos");
  assert.deepEqual(m.plugins.map(p => [p.name, p.source]), [["solarvisionos", "./plugins/solarvisionos"]]);
});

test("plugin.json name and version", () => {
  const p = readJson("plugins/solarvisionos/.claude-plugin/plugin.json");
  assert.equal(p.name, "solarvisionos");
  assert.match(p.version, /^\d+\.\d+\.\d+$/);
});

test(".mcp.json points at the SVOS MCP server over http with no secrets", () => {
  const s = readJson("plugins/solarvisionos/.mcp.json").mcpServers.solarvisionos;
  assert.equal(s.type, "http");
  assert.equal(s.url, "https://mcp.solarvisionos.com");
  assert.equal(JSON.stringify(s).match(/key|secret|token|authorization/i), null);
});

test("contract has the six new tools and the route tools with the right tiers", () => {
  const t = Object.fromEntries(readJson("contracts/tools.json").tools.map(x => [x.name, x]));
  for (const n of ["find_prospects_near", "bulk_create_prospects", "bulk_update_status"]) assert.equal(t[n].min_tier, "pro", n);
  for (const n of ["list_routes", "complete_route", "log_manual_mileage", "create_route_calculation", "update_route_calculation"]) assert.equal(t[n].min_tier, "power", n);
  for (const n of ["bulk_create_prospects", "bulk_update_status", "complete_route", "log_manual_mileage"]) assert.equal(t[n].confirm_token, true, n);
});

test("contract terms and tool names do not overlap", () => {
  const c = readJson("contracts/tools.json");
  const tools = new Set(c.tools.map(t => t.name));
  for (const term of c.terms) assert.ok(!tools.has(term), term);
});

test("scenarios cover the five workflows in EN and ES", async () => {
  const fs = await import("node:fs");
  const s = fs.readFileSync(new URL("../evals/scenarios.md", import.meta.url), "utf8");
  assert.equal((s.match(/^## Scenario \d/gm) || []).length, 5);
  for (const k of ["bulk_create_prospects", "find_prospects_near", "log_manual_mileage", "bulk_update_status", "due_date"]) assert.match(s, new RegExp(k));
  assert.match(s, /Aguadilla/);
});

test("plugin.json links the SolarVisionOS privacy policy", () => {
  const p = readJson("plugins/solarvisionos/.claude-plugin/plugin.json");
  assert.equal(p.privacyPolicyUrl, "https://solarvisionos.com/legal/privacy");
});

test("plugin.json fills the directory listing name and links", () => {
  const p = readJson("plugins/solarvisionos/.claude-plugin/plugin.json");
  assert.equal(p.displayName, "SolarVisionOS");
  assert.equal(p.supportUrl, "https://solarvisionos.com/support");
  assert.equal(p.termsOfServiceUrl, "https://solarvisionos.com/legal/terms");
  assert.equal(p.repository, "https://github.com/luivc1/solarvisionos-claude-plugin");
  assert.equal(p.documentationUrl, "https://github.com/luivc1/solarvisionos-claude-plugin#readme");
});

test("contract has the call log tools on Pro, with only log_call writing and no confirm tokens", () => {
  const t = Object.fromEntries(readJson("contracts/tools.json").tools.map(x => [x.name, x]));
  for (const n of ["list_follow_ups", "log_call", "list_calls"]) {
    assert.equal(t[n].min_tier, "pro", n);
    assert.equal(t[n].confirm_token, false, n);
  }
  assert.equal(t.log_call.writes, true);
  assert.equal(t.list_follow_ups.writes, false);
  assert.equal(t.list_calls.writes, false);
  assert.deepEqual([...t.log_call.inputs].sort(), ["channel", "follow_up_at", "note", "occurred_at", "outcome", "prospect_id"]);
});

test("scenarios cover the follow-up list and call log in EN and ES", async () => {
  const fs = await import("node:fs");
  const s = fs.readFileSync(new URL("../evals/scenarios.md", import.meta.url), "utf8");
  for (const k of ["list_follow_ups", "log_call", "follow_up_at"]) assert.match(s, new RegExp(k));
  assert.match(s, /No `create_task`/);
  assert.match(s, /¿A quién le doy seguimiento hoy\?/);
});

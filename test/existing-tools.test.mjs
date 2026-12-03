import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { readJson, readSkill } from "./helpers.mjs";

const EXISTING = ["list_prospects", "create_prospect", "update_prospect", "list_tasks", "create_task", "sync_prospects_to_notion", "create_route_calculation", "update_route_calculation"];

test("contract lists every existing SVOS MCP tool and marks them confirmed", () => {
  const c = readJson("contracts/tools.json");
  const names = new Set(c.tools.map(t => t.name));
  for (const n of EXISTING) assert.ok(names.has(n), n);
  assert.equal(c.existing_tools_confirmed, true);
  const task = c.tools.find(t => t.name === "create_task");
  assert.deepEqual(task.inputs.sort(), ["description", "due_date", "priority", "prospect_id", "title"]);
});

test("skills name the real existing tools and the real task field", () => {
  assert.match(readSkill("svos-follow-ups").body, /`create_task`/);
  assert.match(readSkill("svos-follow-ups").body, /`list_prospects`/);
  assert.match(readSkill("svos-follow-ups").body, /`due_date`/);
  assert.match(readSkill("svos-lead-import").body, /`list_prospects`/);
  assert.match(readSkill("svos-daily-mileage").body, /`list_prospects`/);
  assert.match(readSkill("svos-lead-import").body, /`contact_name`/);
  for (const s of ["svos-follow-ups", "svos-lead-import", "svos-daily-mileage", "svos-find-nearby", "svos-basics"]) {
    assert.doesNotMatch(readSkill(s).body, /`due_at`/, s);
    assert.doesNotMatch(readSkill(s).body, /SVOS (prospect|task) (listing )?tools?/i, s);
  }
});

test("scenarios use due_date", () => {
  const s = fs.readFileSync(new URL("../evals/scenarios.md", import.meta.url), "utf8");
  assert.match(s, /due_date/);
  assert.doesNotMatch(s, /due_at/);
});

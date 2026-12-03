import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { readJson, readSkill } from "./helpers.mjs";

test("F1 mileage checks the day's routes first and never double-logs or over-logs", () => {
  const b = readSkill("svos-daily-mileage").body;
  assert.match(b, /every path.*`list_routes`|`list_routes`.*every path/is);
  assert.match(b, /`stops_completed`/);
  assert.match(b, /`total_stops`/);
  assert.match(b, /`calculation` is null/);
  assert.match(b, /already (been )?logged/i);
  assert.match(b, /extra|separate miles/i);
});

test("F2 dates are computed in Puerto Rico time and shown in every write confirmation", () => {
  const basics = readSkill("svos-basics").body;
  assert.match(basics, /UTC-4/);
  assert.match(basics, /midnight/i);
  assert.match(basics, /explicit date/i);
  const m = readSkill("svos-daily-mileage").body;
  assert.match(m, /Wed(nesday)?,? Dec(ember)? 2|miércoles 2 de diciembre/i);
});

test("F3 statuses are validated before use in lead import and nearby search", () => {
  for (const s of ["svos-lead-import", "svos-find-nearby"]) {
    const b = readSkill(s).body;
    assert.match(b, /`unknown_status`/, s);
    assert.match(b, /`available_statuses`/, s);
  }
  assert.match(readSkill("svos-lead-import").body, /never pass an unverified status/i);
});

test("F4 town-only lead locations are flagged, town center is only for searches", () => {
  assert.match(readSkill("svos-basics").body, /town center.*search|search.*town center/is);
  assert.match(readSkill("svos-lead-import").body, /only a town|only the municipality/i);
});

test("F5 create_route_calculation inputs are recorded and return trips pass the origin as ending_address", () => {
  const t = readJson("contracts/tools.json").tools.find(x => x.name === "create_route_calculation");
  assert.deepEqual(t.inputs.sort(), ["ending_address", "ending_lat", "ending_lng", "optimize", "origin_address", "origin_lat", "origin_lng", "prospect_ids", "route_date", "route_name", "travel_mode"].sort());
  assert.equal(t.max_stops, 23);
  assert.match(readSkill("svos-daily-mileage").body, /returned to the start.*`ending_address`.*same as the start|`ending_address`.*same as the start/is);
});

test("F6 never pass 'home' as an address; split routes chain from the last stop", () => {
  for (const s of ["svos-find-nearby", "svos-daily-mileage"]) assert.match(readSkill(s).body, /never pass the word/i, s);
  assert.match(readSkill("svos-daily-mileage").body, /second route starts at the first route's last stop/i);
});

test("F7 lead batches are finished one at a time", () => {
  assert.match(readSkill("svos-lead-import").body, /before previewing the next batch/i);
});

test("F8 eval for re-pasting the list matches server behavior", () => {
  const s = fs.readFileSync(new URL("../evals/scenarios.md", import.meta.url), "utf8");
  assert.doesNotMatch(s, /previews all rows as duplicates/);
  assert.match(s, /Pedro.*needs location again/i);
});

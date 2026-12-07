import { test } from "node:test";
import assert from "node:assert/strict";
import { readJson, listSkills, readSkill, toolNamesIn } from "./helpers.mjs";

const EXPECTED = ["svos-basics", "svos-lead-import", "svos-find-nearby", "svos-daily-mileage", "svos-follow-ups"];
const contract = readJson("contracts/tools.json");
const known = new Set([...contract.tools.map(t => t.name), ...contract.terms]);

test("each expected skill exists with matching frontmatter name", () => {
  for (const s of EXPECTED) assert.equal(readSkill(s).frontmatter.name, s);
});

test("descriptions are under 1024 chars and include an English and a Spanish trigger", () => {
  for (const s of listSkills()) {
    const d = readSkill(s).frontmatter.description;
    assert.ok(d && d.length <= 1024, `${s}: description length`);
    assert.match(d, /SolarVisionOS|SVOS/, s);
    assert.match(d, /[áéíóúñ]|prospecto|ruta|millaje|seguimiento/i, s);
  }
});

test("skills only reference tools and terms in the contract", () => {
  for (const s of listSkills()) for (const n of toolNamesIn(readSkill(s).body)) assert.ok(known.has(n), `${s}: unknown \`${n}\``);
});

test("basics pins the shared rules", () => {
  const b = readSkill("svos-basics").body;
  assert.match(b, /`confirm_token`/);
  assert.match(b, /new preview/i);
  assert.match(b, /America\/Puerto_Rico/);
  assert.match(b, /`upgrade_required`/);
  assert.match(b, /needs location/i);
  assert.match(b, /necesita ubicación/i);
  assert.match(b, /GoHighLevel/);
});

test("lead import covers batching, preview counts, unlocated, duplicates, and single entry", () => {
  const b = readSkill("svos-lead-import").body;
  assert.match(b, /`bulk_create_prospects`/);
  assert.match(b, /\b50\b/);
  assert.match(b, /`create_unlocated`/);
  assert.match(b, /`skip_duplicate`/);
  assert.match(b, /`location_text`/);
  assert.match(b, /single|one lead|una sola/i);
  assert.match(b, /svos-basics/);
});

test("find nearby states the resolved place, handles not found, and plans routes on Power only", () => {
  const b = readSkill("svos-find-nearby").body;
  assert.match(b, /`find_prospects_near`/);
  assert.match(b, /`resolved_place`/);
  assert.match(b, /`place_not_found`/);
  assert.match(b, /`missing_coordinates_count`/);
  assert.match(b, /`create_route_calculation`/);
  assert.match(b, /\b23\b/);
  assert.match(b, /Power/);
});

test("daily mileage covers the three paths, real driving order, and the Pro upgrade", () => {
  const b = readSkill("svos-daily-mileage").body;
  for (const n of ["list_routes", "complete_route", "log_manual_mileage", "create_route_calculation"]) assert.match(b, new RegExp("`" + n + "`"));
  assert.match(b, /optimize: "none"/);
  assert.match(b, /start/i);
  assert.match(b, /`already_completed`/);
  assert.match(b, /`upgrade_required`/);
  assert.match(b, /\bonce\b/i);
});

test("follow-ups uses the rep's statuses and creates SVOS tasks with PR time", () => {
  const b = readSkill("svos-follow-ups").body;
  assert.match(b, /`bulk_update_status`/);
  assert.match(b, /`unknown_status`/);
  assert.match(b, /`available_statuses`/);
  assert.match(b, /never create|do not invent|never invent/i);
  assert.match(b, /`due_date`/);
  assert.match(b, /-04:00/);
  assert.match(b, /calendar/i);
});

test("follow-ups lists who to call and logs calls without placing them, guessing, or doubling reminders", () => {
  const b = readSkill("svos-follow-ups").body;
  for (const n of ["list_follow_ups", "log_call", "list_calls", "follow_up_at", "occurred_at"]) assert.match(b, new RegExp("`" + n + "`"));
  for (const o of ["no_answer", "left_voicemail", "appointment_set", "call_back_later", "not_interested", "wrong_number"]) assert.match(b, new RegExp("`" + o + "`"));
  assert.match(b, /can't place calls/i);
  assert.match(b, /never places one/i);
  assert.match(b, /never guess an outcome/i);
  assert.match(b, /confirm in chat before saving/i);
  assert.match(b, /do not also call `create_task`/i);
  assert.match(b, /doesn't change the lead's status/i);
  assert.match(b, /isn't available in the connector/i);
});

test("basics describes the call log and routes call logging to follow-ups", () => {
  const b = readSkill("svos-basics").body;
  assert.match(b, /\*\*Call log:\*\*/);
  assert.match(b, /You can't place them/);
  assert.match(b, /logging calls.*svos-follow-ups/);
});

test("who-to-call also shows overdue and due-today reminder tasks, without doubling call follow-ups", () => {
  const b = readSkill("svos-follow-ups").body;
  const sec = b.split("## Who needs a follow-up")[1].split("\n## ")[0];
  assert.match(sec, /`list_tasks`/);
  assert.match(sec, /`pending`/);
  assert.match(sec, /due before the end of today/i);
  assert.match(sec, /only once/i);
});

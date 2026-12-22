import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Directories reject a plugin whose README claims more safety than its tools give
// (for example "nothing is saved without your OK" while some tools save at once).
// The README must describe each saving tool exactly as contracts/tools.json does.
const readme = readFileSync("README.md", "utf8");
const contract = JSON.parse(readFileSync("contracts/tools.json", "utf8"));
const writeTools = contract.tools.filter((t) => t.writes);

const BLANKET_CLAIMS = [
  /refuses any change/i,
  /before saving anything/i,
  /nothing is saved without/i,
  /never written to/i,
  /rechaza cualquier cambio/i,
  /nada se guarda sin/i,
  /espera tu OK antes de guardar/i,
  /nunca se tocan/i,
  /always shows/i,
  /siempre te enseña/i,
  /run before every change/i,
  /se corre antes de cada cambio/i,
];

const PUBLIC_DOCS = ["README.md", "prompts/README.md"];

for (const doc of PUBLIC_DOCS) {
  test(`${doc} makes no blanket safety claim`, () => {
    const text = readFileSync(doc, "utf8");
    for (const claim of BLANKET_CLAIMS) assert.doesNotMatch(text, claim);
  });
}

/** Rows of the saving-tools tables: `tool_name` | ... | Yes/No or Sí/No in the last column. */
function tableRows(section) {
  const rows = new Map();
  for (const line of section.split("\n")) {
    const m = line.match(/^\|\s*`([a-z_]+)`\s*\|.*\|\s*(Yes|No|Sí)\s*\|\s*$/);
    if (m) rows.set(m[1], m[2] !== "No");
  }
  return rows;
}

for (const [lang, start, end] of [
  ["English", "## Español", null],
  ["Spanish", "## Español", "## Licencia"],
]) {
  test(`the ${lang} saving-tools table matches the tool contract`, () => {
    const i = readme.indexOf(start);
    const section = lang === "English" ? readme.slice(0, i) : readme.slice(i, readme.indexOf(end, i));
    const rows = tableRows(section);
    assert.deepEqual(
      [...rows.keys()].sort(),
      writeTools.map((t) => t.name).sort(),
      "every tool that saves must be listed once",
    );
    for (const t of writeTools) assert.equal(rows.get(t.name), t.confirm_token, `${t.name}: confirm token column`);
  });
}

// Feature claims the SVOS app doesn't back today (checked against the app on 2026-12-22):
// - tasks and reminders live on the SVOS Tasks page; no integration sends them to Google
//   Calendar, Calendly or Cal, and the calendar connection only reads events in.
// - the 500-mile limit applies to one entry, not to a day.
// - the IRS rate changed mid-year (72.5¢ to 76¢ from July 1, 2026), so docs must not
//   promise one fixed rate; Claude states the rate SVOS returns.
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

function markdown(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return markdown(p);
    return p.endsWith(".md") ? [p] : [];
  });
}

const DOCS = ["README.md", ...markdown("prompts"), ...markdown("plugins/solarvisionos/skills")];
const FEATURE_CLAIMS = [
  [/connected calendar|calendario conectado|on (their|your|the rep's) calendar|en tu calendario|reaches the rep's calendar|appear in their calendar/i, "tasks don't reach outside calendars"],
  [/your calendar in sync|y tu calendario/i, "SVOS doesn't keep calendars in sync"],
  [/500 miles per day|500 millas por día/i, "the limit is per entry"],
  [/\$0\.725 per mile|\$0\.725 por milla/i, "the rate depends on the date"],
];

for (const doc of DOCS) {
  test(`${doc} makes no feature claim the app doesn't back`, () => {
    const text = readFileSync(doc, "utf8");
    for (const [claim, why] of FEATURE_CLAIMS) assert.doesNotMatch(text, claim, why);
  });
}

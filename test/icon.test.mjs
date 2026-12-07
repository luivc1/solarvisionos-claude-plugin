import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { readJson } from "./helpers.mjs";

const DIR = "plugins/solarvisionos/";

// Directory rule: square PNG at .claude-plugin/icon.png, 512 to 2048 px a side, under 2 MB.
test("plugin.json declares a square PNG icon the directory accepts", () => {
  const p = readJson(DIR + ".claude-plugin/plugin.json");
  assert.equal(p.icon, ".claude-plugin/icon.png");
  const file = DIR + p.icon;
  const buf = readFileSync(file);
  assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], "not a PNG");
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  assert.equal(w, h, "icon must be square");
  assert.ok(w >= 512 && w <= 2048, `icon is ${w}px, must be 512 to 2048`);
  assert.ok(statSync(file).size < 2 * 1024 * 1024, "icon must be under 2 MB");
});

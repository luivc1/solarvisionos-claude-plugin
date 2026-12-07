import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./helpers.mjs";

const DIR = path.join(ROOT, "prompts");
const HEADING = /^### ([A-Z]{2}-\d+) · (.+?) · (Pro|Power)$/gm;

function promptFiles() {
  return fs.readdirSync(DIR).filter(f => /^\d\d-.+\.md$/.test(f)).sort();
}

// Splits a file into prompt sections keyed by ID.
function sections(text) {
  const heads = [...text.matchAll(HEADING)];
  return heads.map((h, i) => ({
    id: h[1],
    title: h[2],
    plan: h[3],
    body: text.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : text.length),
  }));
}

function blocks(body, lang) {
  const re = new RegExp(`\\*\\*${lang}\\*\\*\\n\\n\`\`\`text\\n([\\s\\S]*?)\\n\`\`\``, "g");
  return [...body.matchAll(re)].map(m => m[1]);
}

test("prompts folder has a README directory and numbered prompt files", () => {
  assert.ok(fs.existsSync(path.join(DIR, "README.md")), "prompts/README.md is missing");
  assert.ok(promptFiles().length >= 5, "expected at least 5 prompt files");
});

test("every prompt has exactly one English and one Spanish template", () => {
  for (const f of promptFiles()) {
    const secs = sections(fs.readFileSync(path.join(DIR, f), "utf8"));
    assert.ok(secs.length > 0, `${f} has no prompts`);
    for (const s of secs) {
      assert.equal(blocks(s.body, "EN").length, 1, `${f} ${s.id}: needs one EN block`);
      assert.equal(blocks(s.body, "ES").length, 1, `${f} ${s.id}: needs one ES block`);
    }
  }
});

test("English and Spanish templates have the same number of [placeholders]", () => {
  for (const f of promptFiles()) {
    for (const s of sections(fs.readFileSync(path.join(DIR, f), "utf8"))) {
      const count = t => (t.match(/\[[^\]]+\]/g) || []).length;
      assert.equal(count(blocks(s.body, "EN")[0]), count(blocks(s.body, "ES")[0]), `${f} ${s.id}: placeholder count differs`);
    }
  }
});

test("prompt IDs are unique", () => {
  const ids = promptFiles().flatMap(f => sections(fs.readFileSync(path.join(DIR, f), "utf8")).map(s => s.id));
  assert.equal(new Set(ids).size, ids.length, "duplicate prompt IDs");
});

test("the README directory links every prompt file and lists every prompt ID", () => {
  const readme = fs.readFileSync(path.join(DIR, "README.md"), "utf8");
  for (const f of promptFiles()) {
    assert.ok(readme.includes(`](${f})`), `README does not link ${f}`);
    for (const s of sections(fs.readFileSync(path.join(DIR, f), "utf8"))) {
      assert.ok(readme.includes(s.id), `README does not list ${s.id}`);
    }
  }
});

test("prompts hold no server URLs other than the public address, and no secrets", () => {
  for (const f of ["README.md", ...promptFiles()]) {
    const t = fs.readFileSync(path.join(DIR, f), "utf8");
    assert.equal(/supabase\.co|api[_-]?key|secret|password|token=/i.test(t), false, `${f} has something that should not be public`);
  }
});

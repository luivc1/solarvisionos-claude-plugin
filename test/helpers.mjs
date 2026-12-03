import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export const SKILLS_DIR = path.join(ROOT, "plugins/solarvisionos/skills");

export function readJson(p) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
}

export function listSkills() {
  if (!fs.existsSync(SKILLS_DIR)) return [];
  return fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();
}

export function readSkill(name) {
  const raw = fs.readFileSync(path.join(SKILLS_DIR, name, "SKILL.md"), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${name}: SKILL.md has no frontmatter`);
  const frontmatter = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (kv) frontmatter[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return { frontmatter, body: m[2] };
}

// Backticked snake_case tokens, e.g. `find_prospects_near` or `confirm_token`.
export function toolNamesIn(text) {
  const out = new Set();
  for (const m of text.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) out.add(m[1]);
  return [...out];
}

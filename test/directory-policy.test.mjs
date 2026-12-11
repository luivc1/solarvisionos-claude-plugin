import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

// Mirrors the Claude directory's policy check on everything inside the plugin folder:
// no web addresses (bare domains included), emails, install or shell commands, package
// manager names, $VARIABLES, settings or agent file names, hook names or character codes.
// Web addresses are allowed only as the value of a link field in plugin.json or .mcp.json.
const ROOT = "plugins/solarvisionos";
const LINK_FIELDS = new Set(["url", "homepage", "repository", "documentationUrl", "supportUrl", "privacyPolicyUrl", "termsOfServiceUrl"]);

const RULES = [
  ["web address", /\bhttps?:\/\/|\bwww\./i],
  ["bare domain", /\b[a-z0-9-]+\.(com|co|io|net|org|app|dev|ai|pr|us|me)\b/i],
  ["email address", /\b[^\s@]+@[^\s@]+\.[a-z]{2,}\b/i],
  ["download or install step", /\b(download|install|curl|wget)\b/i],
  ["package manager", /\b(npm|npx|yarn|pnpm|bun|pip|brew)\b/i],
  ["variable", /\$\{?[A-Za-z_][A-Za-z0-9_.]*\}?/],
  ["settings or agent file", /(\.mcp\.json|CLAUDE\.md|AGENTS\.md|settings\.json)/],
  ["hook name", /\b(SessionStart|PreToolUse|PostToolUse|UserPromptSubmit)\b/],
  ["character code", /&#\d+;|&[a-z]+;/i],
  ["CLI option", /(^|\s)--[a-z][a-z-]+/],
];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

/** Text the check reads: whole files, except link-field values in the two JSON manifests. */
function checkedText(file) {
  const raw = readFileSync(file, "utf8");
  if (!file.endsWith(".json")) return raw;
  const strip = (v, key) =>
    typeof v === "string" ? (LINK_FIELDS.has(key) ? "" : v)
    : Array.isArray(v) ? v.map((x) => strip(x, key))
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, strip(x, k)]))
    : v;
  // Keys are part of the text too (a key named ".mcp.json" would be flagged).
  return JSON.stringify(strip(JSON.parse(raw), ""), null, 1);
}

test("plugin files pass the directory policy text check", () => {
  const found = [];
  for (const file of files(ROOT).filter((f) => /\.(md|json)$/.test(f))) {
    checkedText(file).split("\n").forEach((line, i) => {
      for (const [what, re] of RULES) if (re.test(line)) found.push(`${file}:${i + 1} ${what}: ${line.trim().slice(0, 100)}`);
    });
  }
  assert.deepEqual(found, [], `Directory policy would flag:\n${found.join("\n")}`);
});

test("the check itself flags the kinds of text the directory refused", () => {
  const hits = (s) => RULES.some(([, re]) => re.test(s));
  for (const bad of ["Cal.com", "see https://x.y", "run npm i", "$TOKEN", "edit .mcp.json", "CLAUDE.md", "&#39;", "support@solarvisionos.com", "--allowedTools"]) {
    assert.ok(hits(bad), bad);
  }
  for (const ok of ["Google Calendar, Calendly or Cal", "2026-12-03T10:00:00-04:00", "`log_call`", "Puerto Rico time"]) {
    assert.ok(!hits(ok), ok);
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { releaseProblems } from "../scripts/release-check.mjs";

const good = {
  mcp: { mcpServers: { solarvisionos: { type: "http", url: "https://abc.supabase.co/functions/v1/mcp" } } },
  contract: { existing_tools_confirmed: true, tools: [], terms: [] },
};

test("release check passes when the URL is real and existing tools are confirmed", () => {
  assert.deepEqual(releaseProblems(good), []);
});

test("release check flags the placeholder URL", () => {
  const mcp = { mcpServers: { solarvisionos: { type: "http", url: "https://REPLACE-WITH-SVOS-PROJECT.supabase.co/functions/v1/mcp" } } };
  assert.match(releaseProblems({ ...good, mcp }).join("\n"), /placeholder/i);
});

test("release check flags unconfirmed existing tool names", () => {
  const contract = { ...good.contract, existing_tools_confirmed: false };
  assert.match(releaseProblems({ ...good, contract }).join("\n"), /existing tool names/i);
});

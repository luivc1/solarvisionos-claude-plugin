import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Returns a list of problems that must be fixed before publishing. Empty list = ready.
export function releaseProblems({ mcp, contract }) {
  const problems = [];
  const url = mcp?.mcpServers?.solarvisionos?.url ?? "";
  if (/REPLACE-WITH/i.test(url)) problems.push("The MCP server URL is still the placeholder. Set the real SVOS_MCP_URL in plugins/solarvisionos/.mcp.json.");
  if (!/^https:\/\/.+\/functions\/v1\/mcp$/.test(url)) problems.push(`The MCP server URL looks wrong: ${url}`);
  if (contract?.existing_tools_confirmed !== true) problems.push("Existing tool names are not confirmed. Add the SVOS prospect, task, and Notion tool names to contracts/tools.json and set existing_tools_confirmed to true.");
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const read = p => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
  const problems = releaseProblems({ mcp: read("plugins/solarvisionos/.mcp.json"), contract: read("contracts/tools.json") });
  if (problems.length) {
    console.error("Not ready to publish:\n- " + problems.join("\n- "));
    process.exit(1);
  }
  console.log("Ready to publish.");
}

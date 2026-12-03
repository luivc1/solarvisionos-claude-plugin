# Rules for any AI agent working in this repo

This repo is the Solar Vision OS (SVOS) plugin for AI assistants. Real sales reps use it to change real records in their SVOS accounts: leads, statuses, routes, and mileage deductions that end up in their tax records. A wrong change here becomes a wrong change in their business.

Owner: Wiz (Solar Vision OS). Whenever this file says "check with Wiz", stop, explain what you want to change and why, and wait for his yes before editing. A request to "build", "port", "refactor", or "clean up" is not a yes for anything on the protected list.

## Layout

- `plugins/solarvisionos/skills/` is the **single source of truth** for skill content. Every host version (Claude, Gemini, Grok, and others) uses these same skills.
- `plugins/solarvisionos/.claude-plugin/`, `.claude-plugin/marketplace.json`, and `plugins/solarvisionos/.mcp.json` are the Claude packaging.
- `contracts/tools.json` mirrors the live SVOS MCP server: tool names, inputs, tiers, and which tools need a `confirm_token`.
- `scripts/release-check.mjs` and `test/` are the safety net.

## Adding another AI host (Gemini, Grok, ChatGPT, ...)

- Put each host's packaging in its own folder, `hosts/<host>/` (for example `hosts/gemini/` with that host's manifest and context file).
- Host folders reference or copy the shared skills; they never hold their own edited copy of a skill. If copies are needed, generate them with a script and add a test that fails when a copy drifts from the source.
- Point every host at the same MCP server URL as `plugins/solarvisionos/.mcp.json`.
- If a host can't follow a safety rule below (for example it can't show a preview before a write), check with Wiz before shipping that host.
- New host folders, scripts, and tests are fine to add. Changing anything shared to fit one host needs Wiz's OK.

## Protected: check with Wiz before changing

1. **The MCP server URL** in `plugins/solarvisionos/.mcp.json` or any host config.
2. **License and ownership**: `LICENSE`, the `license` field in `plugin.json`, the README license sections, the owner name "Solar Vision OS", and trademarks. Never switch to an open-source license.
3. **The tool contract**, `contracts/tools.json`: tool names, inputs, tiers (Pro vs Power), and `confirm_token` flags. It must match the live server. Never invent, rename, or remove a tool to make something work.
4. **The safety rules in `svos-basics`**, and any skill text that carries them:
   - confirm before every write, and the two-step `confirm_token` flow (never reuse a token with different arguments)
   - never invent addresses, coordinates, or IDs
   - dates and times in `America/Puerto_Rico`, with the explicit date shown before every write
   - Pro and Power upgrade handling (relay once, don't retry)
   - "the CRM" means SVOS; never write to GoHighLevel, Zoho, or other CRMs directly
5. **Mileage rules** in `svos-daily-mileage`: check the day's routes first, logged miles use `optimize: "none"`, the return trip counts, no splitting a day to get past the 500-mile limit.
6. **Names and versions**: the plugin and marketplace names (`solarvisionos`), and the `version` in `plugin.json`. A version bump ships an update to every installed rep.
7. **The safety net**: never delete, skip, or weaken a test or `release-check` to make a change pass. Fix the change instead.
8. **What may be public**: this repo is public. Never add secrets, API keys, tokens, internal pricing, customer data, test-account details, or other internal business information.
9. **Publishing**: never push to `main`, force-push, tag, create releases, or publish to any marketplace or directory without Wiz's OK.
10. **The SVOS backend**: the SVOS Supabase project is Lovable-managed. Never run migrations, deploy edge functions, or set secrets on it. Write a Lovable prompt for Wiz instead.

## Fine to do without asking

- Fix typos and improve wording or examples in skills and the README, as long as no rule above changes meaning.
- Add tests, evals, and new host folders that follow the rules above.
- Keep English and Puerto Rican Spanish at parity whenever you touch user-facing text.

## Before you finish any change

Run `npm test` and `npm run release-check`. Both must pass. For Claude packaging, also run `claude plugin validate .` when the CLI is available.

## Commits and pull requests

Leave out the "Generated with Claude Code" line and any Claude chat or session link, in both commit messages and PR descriptions.

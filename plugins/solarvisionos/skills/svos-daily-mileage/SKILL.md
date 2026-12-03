---
name: svos-daily-mileage
description: Log a rep's driving mileage in SolarVisionOS (SVOS) for the IRS deduction, by completing today's route, building a route from the leads they visited, or logging a number of miles. Use for "today's mileage", "log my miles", "complete my route", "calcula el millaje de hoy", "añade el millaje al CRM", "hoy guié 40 millas". Power plan.
---

# Log today's mileage

Follow the rules in svos-basics. Mileage tools need the Power plan or higher.

Every mileage entry becomes a vehicle expense in the rep's ledger, so before any yes, always state: miles, IRS rate, and the deduction amount. Dates are Puerto Rico dates.

Pick the path from what the rep says. If it's unclear, start with path 1.

## Path 1: a route already exists for the day

1. Call `list_routes` (defaults to today). For another day, pass `date_from` and `date_to`.
2. If there's a planned or in-progress route, show its name, stops completed out of total, `total_miles`, `mileage_rate`, and `calculated_deduction`.
3. Call `complete_route` with its `route_id` and no token (preview). Ask: "Log 42.8 miles, $31.03 deduction?" / "¿Registro 42.8 millas, deducción de $31.03?"
4. After a yes, call `complete_route` again with the same `route_id` and the `confirm_token`.
5. If the result says `already_completed`, tell the rep it was already logged and show the deduction. Nothing new was added.

If several routes exist that day, list them and ask which to complete.

## Path 2: no route, the rep names the leads they visited

1. Ask where they started and whether they returned there at the end (or where they ended).
2. Ask for the visit order if they didn't say it. The miles must match the real trip.
3. Find each lead with the SVOS prospect tools (by name). If a name matches more than one lead, ask which.
4. Confirm in chat: start, stops in visit order, end, date. After a yes, call `create_route_calculation` with the `route_name` (for example "Ruta 2026-12-02"), `route_date`, `origin_address`, `prospect_ids` in visit order, `ending_address` if different, and `optimize: "none"`. Never optimize here: an optimized order would give a different number of miles than they actually drove.
5. The result has `total_miles` and the deduction. Continue with path 1, steps 3 to 5, to complete it.

Up to 23 stops per route. For more, split into two routes for the same day.

## Path 3: the rep gives a number of miles

"I drove 40 miles today" / "hoy guié 40 millas":

1. Call `log_manual_mileage` with `route_date`, the miles, optional `route_name` and notes, and no token. It previews miles, rate, and deduction.
2. After a yes, call it again with the same arguments plus the `confirm_token`.

Miles must be more than 0 and at most 500 for one entry. If they say more, double check.

## Pro plan

If any of these tools returns `upgrade_required`, the rep is on Pro. Relay the message once, in their language, with the upgrade link. Don't retry and don't say the mileage was logged. Then mention what Pro can do: adding leads, finding nearby leads, statuses, and follow-up reminders.

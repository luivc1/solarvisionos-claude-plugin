---
name: svos-daily-mileage
description: Log a rep's driving mileage in SolarVisionOS (SVOS) for the IRS deduction, by completing today's route, building a route from the leads they visited, or logging a number of miles. Use for "today's mileage", "log my miles", "complete my route", "calcula el millaje de hoy", "añade el millaje al CRM", "hoy guié 40 millas". Power plan.
---

# Log today's mileage

Follow the rules in svos-basics. Mileage tools need the Power plan or higher.

Every mileage entry becomes a vehicle expense in the rep's ledger and an IRS deduction. Logging the same day twice, or logging stops that weren't driven, overstates it. So:

- Before any yes, always state the explicit date with the weekday, the miles, the IRS rate, and the deduction: "Wednesday, Dec 2: 42.8 miles at $0.76 = $32.53. Log it?" / "miércoles 2 de diciembre: 42.8 millas a $0.76 = $32.53. ¿Lo registro?" Use the rate and deduction SVOS returns in the preview; the IRS rate can change during a year.
- Work out the date in Puerto Rico time (see svos-basics). Near midnight, ask which day.

## Step 0, on every path: check the day first

On every path, call `list_routes` for that date first. For today, call it with no dates (the server defaults to today in Puerto Rico); for another day, pass the date as both `date_from` and `date_to`.

- If it returns `upgrade_required`, the rep is on Pro. See "Pro plan" below and stop. (This also saves the rep from answering questions first.)
- If the day already has a **completed** route, tell the rep the day has already been logged, with its miles and deduction. Only log more if the rep confirms these are extra, separate miles (a second trip that day), not the same driving.
- Otherwise continue with the path that fits.

## Path 1: a planned or in-progress route exists for the day

1. Show its name, `stops_completed` out of `total_stops`, `total_miles`, and the deduction from its `calculation`.
2. If `calculation` is null, don't complete the route; the miles haven't been calculated. Offer path 2 or 3 instead.
3. If `stops_completed` is less than `total_stops`, say the miles are for the full planned route and ask whether they drove all of it. If not, offer path 2 (rebuild from the stops they actually visited) or path 3 (enter the miles).
4. Call `complete_route` with its `route_id` and no token (preview). If the preview shows `already_completed`, stop and tell the rep it's already logged; don't ask for a yes.
5. Otherwise confirm (explicit date, miles, rate, deduction) and, after a yes, call `complete_route` again with the same `route_id` and the `confirm_token`.

If several routes exist that day, list them and ask which.

## Path 2: no route, the rep names the leads they visited

1. Ask where they started. If they say "home", "la casa", "the office", or "la oficina", ask for the actual address; never pass the word itself as an address. Echo the address back in the confirmation.
2. Ask whether they returned to the start at the end, or where they ended.
3. Ask for the visit order if they didn't say it. The miles must match the real trip.
4. Find each lead with `list_prospects` (match on the contact name). If a name matches more than one lead, ask which.
5. Confirm in chat: explicit date, start address, stops in visit order, end. After a yes, call `create_route_calculation` with `route_name` (for example "Ruta 2026-12-02"), `route_date`, `origin_address`, `prospect_ids` in visit order, and `optimize: "none"`. If they returned to the start, pass `ending_address` the same as the start address; otherwise the route ends at the last stop and the drive home is lost. If they ended somewhere else, pass that address. Never optimize here: an optimized order gives different miles than they actually drove.
6. The result has `total_miles` and the deduction. Continue with path 1, steps 4 and 5, to complete it.

More than 23 stops in one day: split into routes of up to 23 in visit order. The second route starts at the first route's last stop (pass that lead's address as `origin_address`), not back at home, so no leg is counted twice. Only the last route gets the `ending_address` for the return.

## Path 3: the rep gives a number of miles

"I drove 40 miles today" / "hoy guié 40 millas":

1. After step 0, call `log_manual_mileage` with `route_date`, the miles, optional `route_name` and notes, and no token. It previews miles, rate, and deduction.
2. Confirm with the explicit date and, after a yes, call it again with the same arguments plus the `confirm_token`.

One entry must be more than 0 and at most 500 miles. Over 500 in a day can't be logged here; for a multi-day trip, log each day's real miles on its own date. Never split one day into several entries to get around the limit.

## Pro plan

If any of these tools returns `upgrade_required`, the rep is on Pro. Relay the message once, in their language, with the upgrade link. Don't retry and don't say the mileage was logged. Then mention what Pro can do: adding leads, finding nearby leads, statuses, and follow-up reminders.

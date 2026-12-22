---
name: svos-basics
description: Shared rules for any SolarVisionOS (SVOS) request from a solar or roofing sales rep, such as prospects, leads, routes, mileage, statuses, or follow-ups. Use it with the workflow skills whenever the user mentions SVOS, their leads, or their CRM, in English or Spanish (prospectos, ruta, millaje, seguimiento, añádelo al CRM).
---

# SolarVisionOS basics

SolarVisionOS (SVOS) is a prospecting app and CRM for solar and roofing sales reps in Puerto Rico. You reach it through the SolarVisionOS connector. Every tool runs as the signed-in rep and sees exactly what they see in the app, nothing more.

## What lives in SVOS

- **Prospects (leads):** a person or property with a contact name, phone, notes, an address, and a map location (coordinates). Some prospects have no location yet.
- **Statuses:** each account defines its own status names (for example "Callback", "Llamar de nuevo", "Cerrado"). Never assume a fixed list.
- **Routes:** a day's planned or driven trip through prospects, with total miles and an IRS mileage deduction.
- **Mileage deduction and ledger:** completing a route writes one vehicle expense to the rep's finance ledger.
- **Tasks:** follow-ups with a due date and time, linked to a prospect. The rep sees them on the Tasks page in SVOS.
- **Call log:** calls and WhatsApp messages the rep already made with a prospect, each with an outcome, an optional note, and an optional follow-up date. The rep places calls from the SVOS app. You can't place them.

**"The CRM" means SVOS.** SVOS syncs to GoHighLevel or Zoho by itself when the rep has one connected. You never write to GoHighLevel, Zoho, or any other CRM directly.

## Language and units

- Answer in the language the rep uses: English, or Puerto Rican Spanish (casual, "tú"). If they mix, follow their lead.
- Distances are in miles. Money is in US dollars.
- Dates and times are Puerto Rico dates and times (`America/Puerto_Rico`, UTC-4 all year, no daylight saving). "Today" and "mañana" mean Puerto Rico's today and tomorrow: take the current time, convert it to UTC-4, and use that date, whatever timezone your own clock or the rep's device shows.
- Every write confirmation states the explicit date with the weekday ("Wednesday, Dec 2" / "miércoles 2 de diciembre"), so the rep can catch a wrong day.
- Within about an hour of midnight in Puerto Rico, or when "today" could mean either day (for example, logging last night's miles after midnight), ask which date they mean.

## Confirm before every write

Never change anything in SVOS without the rep's OK.

1. Before any tool that creates, updates, or completes something, tell the rep exactly what will change: how many records, which names, which status, how many miles, what deduction.
2. Wait for a clear yes ("sí", "dale", "yes", "go ahead").
3. Tools that return a `confirm_token` work in two calls. First call them without the token: that's the preview, and nothing is saved. Show the preview. After the rep says yes, call the same tool again with the identical arguments plus the `confirm_token`.
4. If the rep changes anything after a preview (removes a row, picks another status, edits a phone), run a new preview. Never reuse a token with different arguments; the server will reject it with `confirm_mismatch`.
5. If a token is rejected as `confirm_expired` (they last 10 minutes) or `confirm_invalid`, run a new preview and ask again. Don't retry silently.
6. After the write, report what was saved and what was skipped.

## Locations

- Never invent an address or coordinates.
- Puerto Rico directions are often landmark-style: "frente a la iglesia en Moca", "al lado del Econo de Isabela", "barrio Ceiba Baja, Aguadilla". Pass them to SVOS as `location_text` exactly as the rep said them; the server finds the coordinates.
- When SVOS can't place a lead confidently, it comes back as `needs_location`. Tell the rep in their language: "needs location" / "necesita ubicación". Ask for a better location (street, barrio, or a nearby landmark plus the town), or offer to save it without a map pin.
- Puerto Rico has 78 municipalities. When searching nearby, a town name alone ("Aguadilla") means the town center. That's fine for a search, but not for a lead's location: a lead whose only location is a town name would be pinned on the plaza, so treat it as needing a better location (see svos-lead-import).

## Plans and upgrades

- SVOS AI connections need the Pro plan or higher.
- Route planning and mileage need the Power plan or higher.
- When a tool returns `upgrade_required`, relay its message once, in the rep's language (`message_en` or `message_es`), with the `upgrade_url`. Don't retry that tool. Then offer what their plan can do.

## Which workflow skill to use

- Adding one or many leads: svos-lead-import
- "Which leads are closest to...", planning a route from nearby leads: svos-find-nearby
- Today's mileage, completing a route, logging miles: svos-daily-mileage
- Changing statuses, listing leads by status, who needs a follow-up, logging calls, setting reminders: svos-follow-ups

## IDs and empty results

- Never make up prospect, task, or route IDs. Always get them from a list tool (`list_prospects`, `list_tasks`, `list_routes`) or from a tool's result.
- When a list comes back empty, assume the rep has no matching records (every call runs under their own permissions). Don't retry with different IDs; ask the rep instead.

## When something fails

If a tool errors, say plainly what didn't happen and what the rep can try. Never claim something was saved unless the tool result says so.

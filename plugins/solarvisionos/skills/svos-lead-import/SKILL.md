---
name: svos-lead-import
description: Add one or many leads to SolarVisionOS (SVOS) from a pasted list, table, notes, or screenshot, including rough Puerto Rico locations. Use for "add these leads", "import leads", "add this entry to the CRM", "añade estos prospectos", "agrégalo al CRM", "sube esta lista".
---

# Add leads to SolarVisionOS

Follow the rules in svos-basics, especially confirm-before-write and never inventing locations.

All adds, a single lead or a list, go through `bulk_create_prospects`, so every lead gets the same location lookup, duplicate check, and preview.

## 1. Turn what the rep gave you into rows

Each row has:
- name (required). If a row has no name, ask for it or leave that row out and say so.
- phone, email, notes, status (optional). Keep phone numbers as written; the server normalizes them.
- a location, in the best form available:
  - coordinates (lat and lng) if the rep gave them,
  - otherwise a street address,
  - otherwise the rough description exactly as written, in `location_text` ("frente a la iglesia en Moca", "carr. 2 km 125, Aguadilla").

Don't clean up or "improve" a location into an address you made up. If a row has no location at all, still include it; it will come back as `needs_location`.

If the input is a screenshot or messy text and you're unsure about a field, ask before previewing.

## 2. Batches

The tool takes at most 50 rows per call. For more than 50, split into batches of 50 and run the preview and confirm steps for each batch, telling the rep "batch 1 of 3", and so on.

## 3. Preview

Call `bulk_create_prospects` with the rows and no `confirm_token`. Nothing is saved yet.

Show the rep a short summary:
- how many will be created, how many need a location, how many are duplicates,
- a small table of the rows to create (name, town or resolved address),
- each `needs_location` row by name, with what was written,
- each `skip_duplicate` row by name. If `duplicate_of` points to an existing lead, say it's already in SVOS; if it points to another row in the list, say it's repeated in the list.

Then ask for one of:
- **Yes** to create them.
- Better locations for the rows that need one. If they give any, run a new preview with the updated rows.
- Save the needs-location rows without a map pin: run a new preview with `create_unlocated` set to true, show it, and ask again.
- Remove or change rows: run a new preview with the changed rows.

Duplicates are never created by this tool. If the rep insists a "duplicate" is a different person, ask them to add a detail that tells them apart (a different phone or address) and preview again.

## 4. Confirm

After a clear yes, call `bulk_create_prospects` again with exactly the same rows and `create_unlocated` value, plus the `confirm_token` from the preview.

Report: how many were created, which were saved without a map pin, and which were skipped and why. Mention that SVOS syncs them to their connected CRM (GoHighLevel or Zoho) on its own, if they have one.

## A single lead

"Add this entry to the CRM" / "agrégalo al CRM" is the same flow with one row. Keep the preview short: "I'll add María Rivera, 787-555-0101, located at [resolved address]. OK?"

## Examples

Rep: "añade estos: Juan Pérez 787-555-1111 al lado del Econo de Isabela; Ana Torres 787-555-2222 calle 5 #12 urb. Villa Mar, Aguadilla"
You: preview two rows (Juan with `location_text` "al lado del Econo de Isabela", Ana with the address), show the result, ask "¿Los creo?"

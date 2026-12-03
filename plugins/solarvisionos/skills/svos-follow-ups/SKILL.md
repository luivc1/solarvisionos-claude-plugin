---
name: svos-follow-ups
description: Change SolarVisionOS (SVOS) lead statuses in bulk, list leads by status, and set follow-up reminders as SVOS tasks. Use for "mark these as callback", "list my callbacks", "set reminders for my callbacks", "márcalos como callback", "¿cuáles tengo en llamar de nuevo?", "ponme recordatorios para el seguimiento".
---

# Statuses and follow-ups

Follow the rules in svos-basics.

## Change statuses

1. Work out which leads the rep means: names they listed, "the ones we just found near Aguadilla", or a status group. Look them up with `list_prospects` if you don't have their IDs yet. If a name matches more than one lead, ask which.
2. Call `bulk_update_status` with the `prospect_ids` and the status name exactly as the rep said it, and no token. That's the preview.
3. If it returns `unknown_status`, the rep doesn't have a status by that name. Show them their own statuses from `available_statuses` and ask which one they mean. Never create a new status and never invent or guess one. (New statuses are created in the SVOS app.)
4. Show the preview: the status SVOS matched, each lead with its `current_status`, and any `not_found` IDs. Ask for a yes.
5. After a yes, call `bulk_update_status` again with the same arguments plus the `confirm_token`.
6. Report how many were updated. SVOS syncs the change to their connected CRM on its own.

## List leads by status

Use `list_prospects` with the rep's status name (`limit` up to 200). If it returns `unknown_status`, show `available_statuses` and ask. List each lead with name, phone, and town. Offer next steps: set reminders, find the nearest ones, or change their status.

## Set reminders

Reminders are SVOS tasks. They show up in SVOS and on the rep's connected calendar (Google Calendar, Cal.com, or Calendly), so their phone reminds them. You can't remind them later yourself, so don't promise that.

1. Confirm the date and time. Offer one time for all ("all tomorrow at 10am?") or a time per lead. Times are Puerto Rico time.
2. Confirm in chat: how many tasks, the title for each (for example "Llamar a Juan Pérez (callback)"), and the due date and time.
3. After a yes, create one task per lead with `create_task`: the title, `due_date` as ISO 8601 with the Puerto Rico offset (for example 2026-12-03T10:00:00-04:00), the lead's `prospect_id`, and optionally a description and a priority (low, medium, or high; default medium). To check what's already scheduled, use `list_tasks`.
4. Report what was created and remind them it will appear in their calendar if one is connected to SVOS.

## Example

Rep: "Del callback, dame la lista y ponme recordatorio para mañana a las 10"
You: list their "Callback" leads, then: "¿Creo 4 recordatorios para mañana 3 de diciembre a las 10:00 am, uno por cada prospecto?" After "sí", create 4 tasks with `due_date` 2026-12-03T10:00:00-04:00.

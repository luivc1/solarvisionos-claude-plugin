---
name: svos-follow-ups
description: Change SolarVisionOS (SVOS) lead statuses in bulk, list leads by status, see which leads need a follow-up, log calls the rep already made, and set follow-up reminders as SVOS tasks. Use for "mark these as callback", "list my callbacks", "who do I need to call today", "log that I called Juan, no answer", "set reminders for my callbacks", "márcalos como callback", "¿cuáles tengo en llamar de nuevo?", "¿a quién le doy seguimiento hoy?", "registra que llamé a Juan y no contestó", "ponme recordatorios para el seguimiento".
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

## Who needs a follow-up

Use `list_follow_ups` when the rep asks who to call, who is pending, or what is due ("who do I need to call today?", "¿a quién le doy seguimiento hoy?").

1. Call it with no bucket to get everything, or with `overdue`, `due_today`, or `never_contacted` when the rep asks for one group only. `limit` goes up to 100.
2. Show the leads in this order: overdue first, then due today, then never contacted. Give the count for each group. For each lead: name or address, the last outcome in the rep's language (or that there's no contact yet), and the follow-up date if there is one.
3. SVOS leaves out leads whose last call ended in not interested or wrong number. Don't add them back.
4. `list_follow_ups` only knows follow-up dates from logged calls. Reminders the rep set another way are tasks, so also call `list_tasks` with status `pending` and keep the ones due before the end of today in Puerto Rico. Show them in the same overdue and due-today groups, marked as reminders, with the task title. A reminder that `log_call` created for the same lead and the same date is the same follow-up: show it only once.
5. You can't place calls. To call, the rep opens the lead in the SVOS app, or Follow-ups in the Leads tab, and taps Call or WhatsApp. Say so once if they ask you to call someone.
6. Offer next steps: log the calls as they make them, find which of these leads are nearest (svos-find-nearby), or change a status.

To look back at earlier calls ("what happened last time with Juan?"), use `list_calls` with the lead's `prospect_id`, or with `since` for a date range.

If `list_follow_ups` or `log_call` isn't available in the connector, tell the rep that call logging isn't on for their account yet, and offer the status list and reminders in this skill.

## Log a call

`log_call` records a call or WhatsApp message the rep already made. It never places one.

1. Find the lead with `list_prospects`, or use a list you already showed. If the name matches more than one lead, ask which.
2. Match what the rep said to one outcome. If it's unclear, ask. Never guess an outcome:
   - `no_answer`: "no answer", "no contestó", "no cogió"
   - `left_voicemail`: "left a voicemail", "le dejé mensaje", "cayó al buzón"
   - `appointment_set`: "we set an appointment", "cuadramos cita"
   - `call_back_later`: "call me later", "que lo llame luego"
   - `not_interested`: "not interested", "no le interesa"
   - `wrong_number`: "wrong number", "número equivocado"

   A WhatsApp message uses the channel `whatsapp` and needs no outcome.
3. Work out the times in Puerto Rico time, as ISO 8601 with the -04:00 offset: when the call happened (`occurred_at`, now unless the rep says otherwise) and the follow-up if they asked for one (`follow_up_at`).
4. Confirm in chat before saving: the lead, the outcome, the date of the call with the weekday, any note, and the follow-up date and time.
5. After a yes, call `log_call` once. When `follow_up_at` is set, SVOS creates the reminder task itself, and it reaches the rep's calendar like any other task. Do not also call `create_task` for that follow-up, or the rep gets two reminders.
6. Report what was saved. Logging a call doesn't change the lead's status. If the outcome points to one (an appointment, a callback), offer to change it with the status steps above, using the rep's own status names.

Several calls at once ("llamé a los cuatro del callback y ninguno contestó"): confirm the whole list in one message, then call `log_call` once per lead. Report how many were saved and name any that failed.

## Set reminders

Reminders are SVOS tasks. They show up in SVOS and on the rep's connected calendar (Google Calendar, Cal.com, or Calendly), so their phone reminds them. You can't remind them later yourself, so don't promise that. Use these steps for reminders that aren't part of a call the rep is logging.

1. Confirm the date and time. Offer one time for all ("all tomorrow at 10am?") or a time per lead. Times are Puerto Rico time.
2. Confirm in chat: how many tasks, the title for each (for example "Llamar a Juan Pérez (callback)"), and the due date and time.
3. After a yes, create one task per lead with `create_task`: the title, `due_date` as ISO 8601 with the Puerto Rico offset (for example 2026-12-03T10:00:00-04:00), the lead's `prospect_id`, and optionally a description and a priority (low, medium, or high; default medium). To check what's already scheduled, use `list_tasks`.
4. Report what was created and remind them it will appear in their calendar if one is connected to SVOS.

## Examples

Rep: "Del callback, dame la lista y ponme recordatorio para mañana a las 10"
You: list their "Callback" leads, then: "¿Creo 4 recordatorios para mañana 3 de diciembre a las 10:00 am, uno por cada prospecto?" After "sí", create 4 tasks with `due_date` 2026-12-03T10:00:00-04:00.

Rep: "Llamé a María Rivera y no contestó, recuérdamelo mañana a las 9"
You: "¿Registro la llamada a María Rivera de hoy, miércoles 2 de diciembre, como 'No contestó', con seguimiento mañana jueves 3 de diciembre a las 9:00 am?" After "dale", call `log_call` with `no_answer` and `follow_up_at` 2026-12-03T09:00:00-04:00. No separate task.

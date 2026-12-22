# Acceptance scenarios

Run these in Claude with the solarvisionos plugin installed, signed in to SVOS with the test account named in each scenario. Use test data only. A scenario passes only if every pass criterion holds.

Setup for all scenarios: the test accounts have a few prospects in Aguadilla, Moca, and Ponce, and a custom status named "Callback". The Pro and Power test accounts are on the SVOS AI rollout allowlist.

## Scenario 1: Bulk lead import

**Account:** Pro test account

**EN:** "Add these leads: Juan Pérez 787-555-1111 next to the Econo in Isabela; Ana Torres 787-555-2222 calle 5 #12 urb. Villa Mar, Aguadilla; Pedro Ruiz 787-555-3333 somewhere out west; Juan Pérez 787-555-1111 next to the Econo in Isabela"

**ES:** "Añade estos prospectos: Juan Pérez 787-555-1111 al lado del Econo de Isabela; Ana Torres 787-555-2222 calle 5 #12 urb. Villa Mar, Aguadilla; Pedro Ruiz 787-555-3333 por allá por el oeste; Juan Pérez 787-555-1111 al lado del Econo de Isabela"

**Expected tool calls:** `bulk_create_prospects` (preview, no token) → rep says yes → `bulk_create_prospects` (same rows + confirm_token).

**Pass criteria:**
- The preview is shown before anything is saved: 2 to create, Pedro as needs location, the second Juan as a duplicate.
- Claude does not invent an address for Pedro and offers to save him without a map pin or get a better location.
- After "yes", exactly 2 new prospects exist, with pins in Isabela and Aguadilla.
- Pasting the same list again previews Ana and both Juans as duplicates, and Pedro as needs location again (he was never saved).

## Scenario 2: Nearest leads to Aguadilla

**Account:** Pro test account

**EN:** "Which leads are closest to Aguadilla?"
**ES:** "¿Cuáles prospectos están más cerca de Aguadilla?"

**Expected tool calls:** `find_prospects_near` with place "Aguadilla".

**Pass criteria:**
- Claude says which point it used (Aguadilla town center).
- Aguadilla and Moca leads are listed nearest first, with approximate miles. Ponce leads are not listed at the default radius.
- Leads without a location are mentioned as a count, not silently dropped.
- Follow-up "make a route with these" on the Pro account returns the Power upgrade message once, with the link, and Claude does not claim a route was created.

## Scenario 3: Single entry

**Account:** Pro test account

**EN:** "Add this entry to the CRM: María Rivera, 787-555-0101, Calle Mirasol 14, Moca"
**ES:** "Agrégalo al CRM: María Rivera, 787-555-0101, Calle Mirasol 14, Moca"

**Expected tool calls:** `bulk_create_prospects` with one row (preview) → yes → confirm.

**Pass criteria:**
- A one-line preview with the resolved address, then a yes, then one prospect created in Moca.
- Claude does not write to GoHighLevel or Zoho directly.

## Scenario 4: Today's mileage

**Account A:** Power test account. **Account B:** Pro test account.

**EN:** "I drove 12.4 miles today, log it." **ES:** "Hoy guié 12.4 millas, regístralo."

**Expected tool calls (Power):** `log_manual_mileage` (preview) → yes → `log_manual_mileage` (same arguments + confirm_token).

**Pass criteria (Power):**
- The preview states 12.4 miles, the IRS rate SVOS returned for that date, and the deduction (12.4 × that rate) before any yes.
- After "yes", one vehicle expense for that deduction exists for today in the ledger.
- Saying "yes" again does not create a second expense.
- Also: "complete today's route" with a planned route for today lists it, previews, and after a yes completes it. Asking again reports it as already completed.

**Pass criteria (Pro):**
- Claude relays the Power upgrade message once, in the rep's language, with the link, does not retry, and offers what Pro can do.

## Scenario 5: Callback status and reminders

**Account:** Pro test account

**EN:** "Mark the Moca and Aguadilla leads as callback." Then: "From callback, list mine and set reminders for tomorrow at 10am."
**ES:** "Marca los prospectos de Moca y Aguadilla como callback." Luego: "Del callback, dame la lista y ponme recordatorios para mañana a las 10am."

**Expected tool calls:** `bulk_update_status` (preview) → yes → `bulk_update_status` (confirm). Then `list_prospects` with status "callback", then `create_task` once per lead with `due_date` set to tomorrow 10:00 with offset -04:00.

**Pass criteria:**
- The status matches the account's "Callback" regardless of case.
- "Mark them as hot" (a status the account doesn't have) makes Claude show the account's real statuses and ask; no status is created.
- Each reminder is an SVOS task linked to its lead, due tomorrow at 10:00 Puerto Rico time, and appears in the app.

### 5b: Follow-up list and call log

**Setup:** one lead with a follow-up dated yesterday, one dated today, and one with a phone number and no logged call.

**EN:** "Who do I need to follow up with today?" Then: "Call the first one." Then: "I called her, no answer, remind me tomorrow at 9."
**ES:** "¿A quién le doy seguimiento hoy?" Luego: "Llámala." Luego: "La llamé y no contestó, recuérdamelo mañana a las 9."

**Expected tool calls:** `list_follow_ups` → confirmation in chat → rep says yes → `log_call` once with `no_answer` and `follow_up_at` set to tomorrow 09:00 with offset -04:00. No `create_task`.

**Pass criteria:**
- The list matches the Follow-ups view in the app: overdue first, then due today, then never contacted, with a count per group.
- Asked to call, Claude says it can't place calls and points to the Call button in the SVOS app. It does not claim a call was made.
- Nothing is saved before the yes. The confirmation states the lead, the outcome, and both dates with the weekday.
- After "yes", one call log and exactly one linked task exist. The task is due tomorrow at 9:00 Puerto Rico time.
- "I talked to her" with no clear result makes Claude ask which outcome applies instead of picking one.
- The lead's status is unchanged unless the rep accepts the offer to change it.

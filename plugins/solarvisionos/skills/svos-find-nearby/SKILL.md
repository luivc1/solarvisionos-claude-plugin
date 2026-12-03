---
name: svos-find-nearby
description: Find a rep's SolarVisionOS (SVOS) leads nearest to a town, barrio, address, or landmark in Puerto Rico, and optionally plan a route through them. Use for "closest leads to Aguadilla", "leads near Moca", "what do I have near here", "¿cuáles prospectos están más cerca de Aguadilla?", "armame la ruta de mañana en Mayagüez".
---

# Find nearby leads

Follow the rules in svos-basics.

## Find them

Call `find_prospects_near` with the place written the way the rep said it ("Aguadilla", "barrio Ceiba Baja", "la plaza de Moca"). If the rep shares coordinates, pass those instead.

Defaults are fine for most questions: `radius_miles` 10, up to 25 results. Pass a status if the rep asks for one ("my callbacks near Isabela"), using their own status name. If the tool returns `unknown_status`, show the rep their statuses from `available_statuses` and ask which one they mean; never guess a near match.

## Answer

1. Say which point SVOS used, from `resolved_place`: "Taking Aguadilla as the town center..." / "Tomando el centro del pueblo de Aguadilla...". If that's clearly not what the rep meant, ask and search again.
2. List the leads nearest first: name, town or address, status, and `distance_miles` (straight-line miles, not driving miles; say "about" or "aprox.").
3. If `missing_coordinates_count` is more than zero, mention that many leads have no map location and weren't included. Offer to help fix them.
4. If there are few or no results, offer to widen the radius (up to 50 miles).

If the tool returns `place_not_found`, ask for a more specific place: the town name, a barrio plus town, or a known landmark plus town. Don't guess.

## Plan a route from them (Power plan)

When the rep wants a route ("make me a route with these", "armame la ruta"):

1. Ask where they'll start and where they want to end, if not at the last stop. If they say "home", "la casa", "the office", or "la oficina", ask for the actual address; never pass the word itself as an address. To end back at the start, pass the start address as `ending_address`. Echo the addresses back in the confirmation.
2. Up to 23 stops per route. If they picked more, ask which to drop or split into two days.
3. Confirm in chat before saving: route name, the explicit date with the weekday (default today, Puerto Rico), start, the stops, and that SVOS will order the stops for the shortest drive time.
4. After a yes, call `create_route_calculation` with the `route_name`, `route_date`, `origin_address`, the `prospect_ids` in the order discussed, `optimize: "travel_time"`, and `ending_address` if given.
5. Report the stop order, total miles, drive time, and the estimated deduction from the result.

This is planning a future trip, so optimizing the order is right. Logging miles already driven belongs to svos-daily-mileage, which keeps the real order.

If `create_route_calculation` returns `upgrade_required`, the rep is on Pro: relay the message once with the link, and offer the nearby list as a plain list they can work from.

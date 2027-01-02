# Regular checks

Each check takes the next part of the list, oldest first, reads it with `node build/read.js`, and compares it with real geography.
Look for: wrong place or wrong country, a fact that is out of date, an obvious answer that is refused, two entries for one place,
broken spelling, and points that make no sense for that question.

Rules
- Clear factual mistakes: fix them, add the example to `build/answers_test.js`, run every test in CLAUDE.md, push only if all pass.
- Debatable: change nothing. Write it under "To ask the owner" and ask in chat.
- The daily questions must not change: no question may appear, disappear, or change its `wide` or `hard` value or its order.
- No new features, looks or wording in these checks. Never touch players' records or the live score table.
- Nothing wrong found is a fine result. Do not make changes just to have some.

Parts, with the date last read
- Country facts (`^country t-`, `^country (n|f|m|l|r|p|h|g|sea)-`): 2027-01-02
- Borders, coasts, sizes and populations (`^country (b|s|w|pp|ab|as|ar|sz|ll)-`): sizes not yet read
- Capitals and capital letters (`^city (k|lk)`, `^country (kc|cl|ce)-`): letters not yet read
- Cities by continent and region (`^city (nc|nr|m|mr|ct|cp)-`): 2027-01-02, easy tiers only
- Cities by letter (`^city lt-`): not yet read
- Rivers and lakes (`^wild (ri|river|la|lake|lw-river|lw-lake|z-river|z-lake)`): 2027-01-02
- Mountains, volcanoes, ranges, deserts (`^wild (pe|vo|ra|de|peak|range|desert|lw-peak|z-peak)`): 2027-01-02, easy tiers only
- Islands, seas, straits, bays (`^wild (is|se|sr|gu|lw-island|z-island)`): 2027-01-02, easy tiers only
- Waterfalls, canyons, capes, peninsulas, territories, states (`^wild l-`, `^region`, `l-territory`): easy tiers only

Decided by the owner
- Turkey: accepted for 30 as a Balkan country, not listed. Istanbul, Edirne and Tekirdag are Balkan cities, Ankara is not (2 January 2027)
- Bermuda is not a Caribbean island (2 January 2027)
- New Zealand counts as a Pacific island country, and its cities as Pacific island cities (2 January 2027)

To ask the owner
- Nothing waiting

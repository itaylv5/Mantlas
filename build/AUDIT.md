# Regular checks

Every check has two steps, in this order:
1. **The next daily trails.** Run `node build/next.js` and go through today's remaining and the next three days' questions first, since those are
   what people play next. Read every list, then try what a player would naturally type with `node build/try.js <id> "Answer|Answer"`
   (20 or more obvious answers a question). A trail checked before needs another look only if its questions or answers changed.
2. **The bank.** Then take the next part of the list below, oldest first, read it with `node build/read.js`, and compare it with real geography.
Look for: wrong place or wrong country, a fact that is out of date, an obvious answer that is refused, two entries for one place,
broken spelling, and points that make no sense for that question.

What the owner has asked for, to check every time
- Points fit the question: the same country can be easy in one and a find in another. Every question with five answers or more uses 10, 30, 60, 85 and 100, with few 100s and not mostly 10s and 30s.
- A household name is never a rare find (Sweden is not an 85), and a surprising fact is worth more (Iraq has a coast).
- Places go by where they really are (Kazakhstan is not in Europe, Ankara is not in the Balkans).
- Real, legally named places count, small islands included (South Padre Island, Hans Lollik), with the short names people use (Antigua for Antigua Guatemala).
- Nothing that sounds made up or borrows a famous name (Alaska Island).
- Questions are simple, natural and not too niche: one idea each, no castles or landmarks, nothing inside one country for now.
- No two questions on the same theme in one trail.
- A question that breaks these is not removed in a check, since that would change the daily trails. Put it under "To ask the owner".

Rules
- Clear factual mistakes: fix them, add the example to `build/answers_test.js`, run every test in CLAUDE.md, push only if all pass.
- Debatable: change nothing. Write it under "To ask the owner" and ask in chat.
- The daily questions must not change: no question may appear, disappear, or change its `wide` or `hard` value or its order.
- No new features, looks or wording in these checks. Never touch players' records or the live score table.
- Nothing wrong found is a fine result. Do not make changes just to have some.

Daily trails checked up to and including: 2027-01-09

Parts, with the date last read
- Country facts (`^country t-`, `^country (n|f|m|l|r|p|h|g|sea)-`): 2027-01-02
- Borders, coasts, sizes and populations (`^country (b|s|w|pp|ab|as|ar|sz|ll)-`): 2027-01-02. Populations are the World Bank's for 2025, in `PEOPLE` in prompts.js; renew them once a year
- Capitals and capital letters (`^city (k|lk)`, `^country (kc|cl|ce)-`): 2027-01-02, letters included
- Cities by continent and region (`^city (nc|nr|m|mr|ct|cp)-`): 2027-01-02, easy tiers only
- Cities by letter (`^city lt-`): 2027-01-02, easy tiers only
- Rivers and lakes (`^wild (ri|river|la|lake|lw-river|lw-lake|z-river|z-lake)`): 2027-01-02
- Mountains, volcanoes, ranges, deserts (`^wild (pe|vo|ra|de|peak|range|desert|lw-peak|z-peak)`): 2027-01-02, easy tiers only
- Islands, seas, straits, bays (`^wild (is|se|sr|gu|lw-island|z-island)`): 2027-01-02, easy tiers only
- Waterfalls, canyons, capes, peninsulas, territories, states (`^wild l-`, `^region`, `l-territory`): easy tiers only

Decided by the owner
- Turkey: accepted for 30 as a Balkan country, not listed. Istanbul, Edirne and Tekirdag are Balkan cities, Ankara is not (2 January 2027)
- Bermuda is not a Caribbean island (2 January 2027)
- New Zealand counts as a Pacific island country, and its cities as Pacific island cities (2 January 2027)
- "Gulf of America" counts as the Gulf of Mexico and "West Philippine Sea" as the South China Sea. The lists keep the usual names (2 January 2027)
- Flag questions mean the national flag. A version only the government flies does not count, so Peru, Venezuela and Bolivia have no animal (2 January 2027)

To ask the owner
- Honolulu for "a city or town in Oceania": refused now. Hawaii is in Oceania on the map but belongs to the United States
- "A country with an active volcano" (daily trail of 8 January): China, Canada, Turkey, Uganda and Myanmar are refused now. Scientists count volcanoes there as active, but they have not erupted in living memory or hardly at all

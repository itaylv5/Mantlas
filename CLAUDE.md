# Working on Mantlas

- **Never lose a player's record.** It lives in each browser's localStorage under `mantlas-` keys. Do not rename, clear or change the shape of `mantlas-days` (the record: one list of six scores per daily trail), `mantlas-trail-<day>` (played trails) `mantlas-stats2` (the older record) or `mantlas-device` (the random number that stops a device counting twice in the curve). If a format must change, read the old one and carry it over.
- The record counts daily trails played on their own day. Free play, Swarm and past trails stay out of it.
- Questions may be added or removed freely. A finished daily trail keeps its scores even when its questions are gone.
- Before every push, run (and stop if anything fails) `node build/record_test.js` (needs Playwright), `QUIET=1 node build/check.js` and `node build/answers_test.js`.
- Pushing to `main` publishes the site.
- Questions should sound like something a person would ask: one plain idea, no thresholds that need a footnote. Points belong to the question, not the place: answers are ranked against each other inside each question, and every question with five answers or more has all five tiers. A household name (Sweden) is never an 85. Facts people could argue about go in `ALSO_OK` (accepted for 30, not listed).
- When a player reports a real place that was refused, or a wrong one that was accepted, add it to `build/answers_test.js` first, then fix it. Places missing from the sources go in `EXTRA` in `build/more.py`.
- The bell curve's database is the Supabase project `Mantlas`, set up by `build/tally.sql`. The key in `curve.js` is the publishable one and is meant to be public. Never commit a secret or service_role key. Keep test scores out of the live table.
- Cities go by where they stand. Towns in Russia and Turkey carry a side in `atlas.js` (e Europe, a Asia): Istanbul and Edirne are in the Balkans, Ankara is not. Turkey the country is accepted there but not listed, since most of it isn't. Rebuilding `atlas.js` drifts in other places, so compare before replacing it.
- Regular checks follow `build/AUDIT.md`, which also holds the owner's decisions on debatable places. Ask the owner about anything controversial instead of deciding it.

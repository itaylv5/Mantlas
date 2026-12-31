# Working on Mantlas

- **Never lose a player's record.** It lives in each browser's localStorage under `mantlas-` keys. Do not rename, clear or change the shape of `mantlas-days` (the record: one list of six scores per daily trail), `mantlas-trail-<day>` (played trails) or `mantlas-stats2` (the older record). If a format must change, read the old one and carry it over.
- The record counts daily trails played on their own day. Free play, Swarm and past trails stay out of it.
- Questions may be added or removed freely. A finished daily trail keeps its scores even when its questions are gone.
- Before every push, run (and stop if anything fails) `node build/record_test.js` (needs Playwright), `QUIET=1 node build/check.js` and `node build/answers_test.js`.
- Pushing to `main` publishes the site.
- When a player reports a real place that was refused, or a wrong one that was accepted, add it to `build/answers_test.js` first, then fix it. Places missing from the sources go in `EXTRA` in `build/more.py`.

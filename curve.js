// How everyone did: an anonymous tally of finished scores, and the curve drawn from it.
// Each trail is one Firestore document holding a count for every possible score (s0, s5 … s600). Nothing else is stored.
// To switch it on, paste your Firebase project ID and web API key here and publish build/firestore.rules in that
// project. Both values are meant to be public: the rules are what protect the tally. Left blank, nothing is sent or shown.
window.MANTLAS_STATS = window.MANTLAS_STATS || { project: '', key: '' };

window.makeCurve = () => {
  const { project, key, base = 'https://firestore.googleapis.com/v1' } = window.MANTLAS_STATS, ENOUGH = 20;
  const root = `projects/${project}/databases/(default)/documents`, on = !!project;
  const ask = async (path, body) => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000); try { const r = await fetch(`${base}/${path}?key=${encodeURIComponent(key)}`, { signal: stop.signal, ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}) }); if (r.status === 404) return {}; if (!r.ok) throw r.status; return await r.json() } finally { clearTimeout(t) } };

  // Add one to this score's count. The rules allow exactly that and nothing more
  const send = (id, score) => { const k = 's' + score; return ask(root + ':commit', { writes: [{ update: { name: `${root}/scores/${id}`, fields: { k: { stringValue: k } } }, updateMask: { fieldPaths: ['k'] }, updateTransforms: [{ fieldPath: k, increment: { integerValue: '1' } }] }] }) };
  const read = async id => { const f = (await ask(`${root}/scores/${id}`)).fields || {}, out = []; for (const k in f) { const s = /^s(\d{1,3})$/.exec(k), n = +(f[k].integerValue || 0); if (s && s[1] <= 600 && n > 0) out.push([+s[1], n]) } return out.sort((a, b) => a[0] - b[0]) };

  const sum = rows => { const n = rows.reduce((t, r) => t + r[1], 0), mean = rows.reduce((t, r) => t + r[0] * r[1], 0) / (n || 1), sd = Math.sqrt(rows.reduce((t, r) => t + r[1] * (r[0] - mean) ** 2, 0) / (n || 1)); return { n, mean, sd } };
  // The share of other players who scored less. My own result is already in the tally, so it is left out
  const beaten = (rows, me) => { const { n } = sum(rows), less = rows.reduce((t, r) => t + (r[0] < me ? r[1] : 0), 0); return n > 1 ? less / (n - 1) : 0 };
  // A smooth line through the real scores, with the ends folded back so the curve does not leak past 0 or 600
  const smooth = rows => { const { n, sd } = sum(rows), w = Math.max(20, Math.min(58, 1.06 * (sd || 40) * n ** -.2)), y = []; for (let x = 0; x <= 600; x += 5) { let v = 0; for (const [s, c] of rows) for (const at of [s, -s, 1200 - s]) v += c * Math.exp(-.5 * ((x - at) / w) ** 2); y.push(v) } return y };

  const draw = (box, rows, me) => {
    const svg = box.querySelector('svg'), tip = box.querySelector('.tip'), W = svg.clientWidth; if (!W) return;
    const H = 214, L = 8, R = W - 8, T = 52, B = H - 28, y = smooth(rows), top = Math.max(...y), X = s => L + (R - L) * s / 600, Y = v => B - (B - T) * v / top, { mean, n } = sum(rows);
    const three = n => Math.round(n / 3) * 3, pts = y.map((v, i) => `${three(X(i * 5))} ${three(Y(y[Math.max(0, i - 1)]))}L${three(X(i * 5))} ${three(Y(v))}`), at = s => Y(y[Math.round(s / 5)]);
    const area = (a, b) => { const p = pts.slice(Math.round(a / 5), Math.round(b / 5) + 1); return `M${X(a).toFixed(1)} ${B}L${p.join('L')}L${X(b).toFixed(1)} ${B}Z` };
    const fit = (s, w) => Math.max(L + w / 2, Math.min(R - w / 2, X(s))), avg = Math.round(mean), near = Math.abs(fit(me, 90) - fit(mean, 134)) < 118;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    svg.innerHTML = `<path d="${area(0, 600)}" fill="var(--curve-rest)"/>${me > 0 ? `<path d="${area(0, me)}" fill="var(--curve-below)"/>` : ''}<path d="M${pts.join('L')}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="miter"/>
      <path d="M${L} ${B}H${R}" stroke="var(--ink)" stroke-width="2"/>${[0, 100, 200, 300, 400, 500, 600].map(s => `<text x="${X(s)}" y="${H - 8}" text-anchor="${s ? s === 600 ? 'end' : 'middle' : 'start'}">${s}</text>`).join('')}
      <path d="M${X(mean)} ${B}V${near ? 24 : 44}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 5"/><text class="lab" x="${fit(mean, 134)}" y="${near ? 17 : 37}" text-anchor="middle">Average ${avg}</text>
      <path d="M${X(me)} ${B}V46" stroke="var(--ink)" stroke-width="3"/><rect x="${three(X(me)) - 6}" y="${three(at(me)) - 6}" width="12" height="12" fill="var(--pink)" stroke="var(--ink)" stroke-width="3"/><text class="lab you" x="${fit(me, 90)}" y="39" text-anchor="middle">You ${me}</text>
      <path class="cross" d="M0 ${T}V${B}" stroke="var(--ink)" stroke-width="1.5" visibility="hidden"/>`;
    const cross = svg.querySelector('.cross'), point = e => { const r = svg.getBoundingClientRect(), s = Math.max(0, Math.min(600, Math.round((e.clientX - r.left - L) / (R - L) * 120) * 5)), less = rows.reduce((t, q) => t + (q[0] < s ? q[1] : 0), 0); cross.setAttribute('transform', `translate(${X(s)} 0)`); cross.setAttribute('visibility', 'visible'); tip.textContent = `${s} points beats ${Math.round(less / n * 100)}% of players` };
    svg.onpointermove = svg.onpointerdown = point; svg.onpointerleave = () => { cross.setAttribute('visibility', 'hidden'); tip.textContent = tip.dataset.rest };
  };

  // Fill the box on the end screen. If the tally can't be reached the box simply stays hidden
  const show = async (box, id, me, { add, who }) => {
    if (!on || !box) return false; let sent = false;
    try { if (add) { await send(id, me); sent = true } const rows = await read(id), { n, mean } = sum(rows); if (!box.isConnected || !n) return sent;
      const num = x => x.toLocaleString('en-US'), pc = Math.round(beaten(rows, me) * 100), gap = Math.round(me - mean); box.hidden = false;
      if (n < ENOUGH) { box.innerHTML = `<h2>How everyone did</h2><p>${num(n)} ${n === 1 ? 'person has' : 'people have'} finished ${who} so far. The curve appears once ${ENOUGH} have, so send it to a friend.</p>`; return sent }
      const rest = `From ${num(n)} finished trails. Touch the curve to compare any score.`;
      box.innerHTML = `<h2>${pc ? `You did better than ${pc}% of players` : 'The curve got you this time'}</h2><p>The average for ${who} is <b>${Math.round(mean)}</b>. You scored <b>${me}</b>, ${gap ? `${Math.abs(gap)} ${gap > 0 ? 'above' : 'below'} it` : 'right on it'}.</p><svg shape-rendering="crispEdges" role="img" aria-label="Curve of all scores from 0 to 600. Average ${Math.round(mean)}, you ${me}, better than ${pc} percent of players."></svg><p class="tip" data-rest="${rest}">${rest}</p>`;
      const ro = new ResizeObserver(() => box.isConnected ? draw(box, rows, me) : ro.disconnect()); ro.observe(box);
    } catch { } return sent };
  return { on, show, send, read, beaten, sum, smooth };
};

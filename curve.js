// How everyone did: an anonymous tally of finished daily trails, and the curve drawn from it.
// Each device has a random number, made here and tied to nothing else. It counts once a day: day, number, score.
// To switch it on, run build/tally.sql in a Supabase project and put the project's address and its publishable (anon)
// key here. Both are meant to be public: the database only lets them add one score and read a day's counts.
// Left blank, nothing is sent or shown.
window.MANTLAS_STATS = window.MANTLAS_STATS || { url: 'https://rrnjieqdydlcgluxngdj.supabase.co', key: 'sb_publishable_wmGkz0rwZQ8hNgah_q0R-w_g3x0EIB8' };

window.makeCurve = () => {
  const { url, key } = window.MANTLAS_STATS, ENOUGH = 3, on = !!(url && key); // the curve needs three different devices
  const ask = async (name, body) => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000); try { const r = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', signal: stop.signal, headers: { apikey: key, 'content-type': 'application/json', ...(/^ey/.test(key) ? { authorization: 'Bearer ' + key } : {}) }, body: JSON.stringify(body) }); if (!r.ok) throw r.status; return await r.json() } finally { clearTimeout(t) } };
  const uuid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const h = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-') };
  const device = () => { let d = null; try { d = JSON.parse(localStorage.getItem('mantlas-device')) } catch { } if (!/^[0-9a-f-]{36}$/.test(d)) { d = uuid(); localStorage.setItem('mantlas-device', JSON.stringify(d)) } return d };
  // Sending the same day again changes nothing, so a failed send is simply repeated the next time the trail is opened
  const send = (day, score) => ask('add_score', { p_day: day, p_device: device(), p_score: score }).then(r => { const l = sent(); if (!l.includes(day)) localStorage.setItem('mantlas-sent', JSON.stringify(l.concat(day))); return r });
  const sent = () => { try { return JSON.parse(localStorage.getItem('mantlas-sent')) || [] } catch { return [] } };
  // Days finished on this device that never reached the tally: the connection failed, or it was before there was one
  const catchUp = async list => { if (!on) return; for (const [day, score] of list.filter(d => !sent().includes(d[0]))) try { await send(day, score) } catch { return } };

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
  const show = async (box, day, score, who) => {
    if (!on || !box) return;
    try { const got = await send(day, score), rows = Object.entries(got.scores || {}).map(([s, n]) => [+s, +n]).filter(r => r[0] >= 0 && r[0] <= 600 && r[1] > 0).sort((a, b) => a[0] - b[0]), me = got.mine ?? score, { n, mean } = sum(rows); if (!box.isConnected || !n) return;
      const num = x => x.toLocaleString('en-US'), pc = Math.round(beaten(rows, me) * 100), gap = Math.round(me - mean); box.hidden = false;
      if (n < ENOUGH) { box.innerHTML = `<h2>How everyone did</h2><p>${n === 1 ? 'You are the first to finish' : 'Two players have finished'} ${who}. The curve appears once three have, so send it to a friend.</p>`; return }
      const rest = `From ${num(n)} players, one score each. Touch the curve to compare any score.`;
      box.innerHTML = `<h2>${pc === 100 ? 'You beat everyone so far' : pc ? `You did better than ${pc}% of players` : 'The curve got you this time'}</h2><p>The average for ${who} is <b>${Math.round(mean)}</b>. You scored <b>${me}</b>, ${gap ? `${Math.abs(gap)} ${gap > 0 ? 'above' : 'below'} it` : 'right on it'}.</p><svg shape-rendering="crispEdges" role="img" aria-label="Curve of all scores from 0 to 600. Average ${Math.round(mean)}, you ${me}, better than ${pc} percent of players."></svg><p class="tip" data-rest="${rest}">${rest}</p>`;
      const ro = new ResizeObserver(() => box.isConnected ? draw(box, rows, me) : ro.disconnect()); ro.observe(box);
    } catch { } };
  return { on, show, send, catchUp, beaten, sum, smooth };
};

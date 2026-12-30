// Online parties. The host's browser runs the game and every guest connects straight to it over WebRTC.
// PeerJS (MIT) and its free public broker are only used to find each other by party code.
window.makeNet = () => {
  const PRE = 'mantlas-swarm-1-', LETTERS = 'BCDFGHJKMNPQRTVWXY346789', OPTS = window.MANTLAS_PEER || {};
  const QUIET = 14000; // a player who has said nothing for this long has gone
  const clean = c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const fresh = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), n => LETTERS[n % LETTERS.length]).join('');
  const why = e => /unavailable/.test(e.type) && !/peer/.test(e.type) ? 'taken' : e.type === 'peer-unavailable' ? 'nocode' : e.type === 'browser-incompatible' ? 'old' : 'offline';

  // on.message(id, data), on.leave(id)
  const host = on => new Promise((ok, no) => {
    const links = new Map(); let tries = 0, peer, open = false, beat;
    const drop = id => { const l = links.get(id); if (!l) return; links.delete(id); try { l.c.close() } catch {} on.leave(id) };
    const api = {
      code: '', send(id, m) { const l = links.get(id); if (l && l.c.open) l.c.send(m) }, all(m) { for (const id of links.keys()) api.send(id, m) },
      kick(id) { const l = links.get(id); if (l) { links.delete(id); setTimeout(() => l.c.close(), 400) } },
      close() { clearInterval(beat); api.all({ t: 'closed' }); links.clear(); setTimeout(() => peer.destroy(), 250) }
    };
    const start = () => {
      api.code = fresh(); peer = new Peer(PRE + api.code, OPTS);
      peer.on('open', () => { open = true; beat = setInterval(() => { api.all({ t: 'beat' }); for (const [id, l] of links) if (Date.now() - l.at > QUIET) drop(id) }, 3000); ok(api) });
      peer.on('connection', c => { const id = c.connectionId; c.on('open', () => links.set(id, { c, at: Date.now() })); c.on('data', m => { const l = links.get(id); if (!l || !m || typeof m !== 'object') return; l.at = Date.now(); if (m.t !== 'beat') on.message(id, m) }); c.on('close', () => drop(id)); c.on('error', () => drop(id)) });
      peer.on('disconnected', () => { if (open && !peer.destroyed) setTimeout(() => { try { peer.reconnect() } catch {} }, 1500) });
      peer.on('error', e => { if (open) return; const w = why(e); peer.destroy(); w === 'taken' && ++tries < 5 ? start() : no(w) });
    };
    if (!window.Peer) return no('offline');
    start(); setTimeout(() => { if (!open) { try { peer.destroy() } catch {} no('offline') } }, 15000);
  });

  const join = (code, on) => new Promise((ok, no) => {
    if (!window.Peer) return no('offline');
    const peer = new Peer(OPTS); let c, open = false, at = Date.now(), beat, over = false;
    const end = w => { if (over) return; over = true; clearInterval(beat); try { peer.destroy() } catch {} open ? on.leave() : no(w) };
    peer.on('open', () => {
      c = peer.connect(PRE + clean(code), { reliable: true });
      c.on('open', () => { open = true; at = Date.now(); beat = setInterval(() => { if (c.open) c.send({ t: 'beat' }); if (Date.now() - at > QUIET) end() }, 3000); ok({ code: clean(code), send(m) { if (c.open) c.send(m) }, close() { over = true; clearInterval(beat); try { c.send({ t: 'bye' }) } catch {} setTimeout(() => peer.destroy(), 200) } }) });
      c.on('data', m => { at = Date.now(); if (m && typeof m === 'object' && m.t !== 'beat') on.message(m) });
      c.on('close', () => end('offline'));
    });
    peer.on('error', e => { if (!open) end(why(e)) });
    setTimeout(() => { if (!open) end('offline') }, 18000);
  });
  return { host, join, clean };
};

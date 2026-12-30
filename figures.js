(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Figures = make(); })(this, function () {
  const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), utf = s => new TextEncoder().encode(s), BY = 900000000;
  const txt = v => String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim();
  const nm = s => txt(s).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(), key = s => nm(s).replace(/ /g, '');
  const near = (a, b) => Math.abs((+a || 0) - (+b || 0)) < 0.011;
  const hash = s => { let h = 2166136261; for (const c of utf(s)) h = Math.imul(h ^ c, 16777619) >>> 0; return BY + h % 99999999; };

  let last = null;
  async function keys(word, salt, n) {
    if (last && last.word === word && last.salt === salt && last.n === n) return last; const S = crypto.subtle, base = await S.importKey('raw', utf(word), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un(salt), iterations: n }, base, 512));
    return last = { word, salt, n, enc: await S.importKey('raw', b.slice(0, 32), 'AES-CBC', false, ['decrypt']), mac: await S.importKey('raw', b.slice(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']) };
  }
  async function open(blob, word) {
    const p = String(blob).split('.'); if (p.length !== 6 || p[0] !== '1' || !(+p[1] >= 1e3 && +p[1] <= 5e6)) throw Error('shape'); const k = await keys(word, p[2], +p[1]);
    if (!await crypto.subtle.verify('HMAC', k.mac, un(p[5]), utf(p.slice(0, 5).join('.')))) throw Error('pin');
    const z = await crypto.subtle.decrypt({ name: 'AES-CBC', iv: un(p[3]) }, k.enc, un(p[4]));
    const c = JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    for (const k in c.rec) c.rec[k] = JSON.stringify(c.rec[k]); return c;
  }

  function records(db) {
    const o = {}; for (const k in db) {
      const v = db[k]; if (k === 'next' || v === undefined || typeof v === 'function') continue;
      if (Array.isArray(v) && 'FTPHKYMZ'.includes(k)) for (const x of v) o['N' + k + '_' + x.id] = JSON.stringify(x); else o['NX_' + k] = JSON.stringify(v);
    } return o;
  }
  function plain(rec, over) {
    const db = { F: [], T: [], P: [], H: [], K: [], Y: [], M: [], C: [] }, all = Object.assign({}, rec, over);
    for (const k in all) { if (all[k] === null || all[k] === undefined) continue; const m = /^N([A-Z])_(\w+)$/.exec(k); if (!m) continue; const v = JSON.parse(all[k]); if (m[1] === 'X') db[m[2]] = v; else (db[m[1]] = db[m[1]] || []).push(v); }
    for (const k in db) if (Array.isArray(db[k]) && db[k][0] && db[k][0].id) db[k].sort((a, b) => a.id - b.id); return db;
  }

  function build(c, over) {
    over = over || {}; const xl = +c.xl || 0, db = plain(c.rec, over), add = [], fix = [], gone = [], due = new Set(), held = (c.wait || []).map(w => typeof w === 'string' ? { k: w } : w), wait = new Set([...held.map(w => w.k), ...Object.keys(over).map(k => k.replace(/^NM_/, '')).flatMap(k => ['S' + k, 'R' + k])]);
    for (const k in over) { const m = /^NY_/.test(k) && over[k] && JSON.parse(over[k]); if (m) wait.add('R' + m.r); }
    const name = (l, id) => { const x = (l || []).find(x => x.id === id); return x ? nm(x.n) : ''; }, type = id => { const t = db.T.find(x => x.id === id); return t && !t.u ? nm(t.no || t.nm || t.n) : ''; };
    const SAME = db.same || {}, real = t => { const a = SAME[txt(t)] || LINK.same(t, db.T); return a && db.T.some(x => !x.u && nm(x.no) === nm(a)) ? a : t; }, no = m => nm(m.tno) || type(m.t);
    const cut = (id, c) => db.M.reduce((s, x) => x.k === 'D' && x.v !== 'fix' && x.r === id && (!c || x.c === c.id) ? s + (+x.kg || 0) : s, c ? +c.fr || 0 : 0), net = (id, m, c) => Math.max(0, Math.round((m.kg - cut(id, c)) * 1e3) / 1e3), eq = (id, m, v) => near(m.kg, v) || near(net(id, m), v);
    const full = (id, m, v, c) => { const q = cut(id, c), n = net(id, m, c); if (!q || near(n, v)) return q ? m.kg : v; if (near(m.kg, v)) { due.add('R' + id); return v; } return Math.abs(v - n) < Math.abs(v - m.kg) ? Math.round((v + q) * 1e3) / 1e3 : v; };
    const put = (m, k, v, why) => { if (typeof v === 'number' ? near(m[k], v) : txt(m[k]) === txt(v)) return; fix.push([why, k, m[k] === undefined ? '' : m[k], v]); m[k] = v; };
    const S = db.M.filter(m => m.k === 'S'), R = db.M.filter(m => m.k === 'R' && !m.to || m.k === 'D' && m.v === 'move'), votes = {}, know = {};
    const vote = (n, f) => { if (!n || !f) return; const v = votes[nm(n)] = votes[nm(n)] || {}; v[f] = (v[f] || 0) + 1; };
    for (const x of c.slips) for (const m of S) if (x.doc && m.doc === x.doc && near(m.kg, x.kg)) vote(x.f, m.f); for (const x of c.permits) for (const m of R) if (x.doc && m.doc === x.doc && eq(m.id, m, x.kg)) vote(x.f, m.f);
    for (const n in votes) know[n] = +Object.keys(votes[n]).sort((a, b) => votes[n][b] - votes[n][a])[0]; for (const m of R) if (m.buy && !(nm(m.buy) in know)) know[nm(m.buy)] = 0; for (const f of db.F) know[nm(f.n)] = f.id;
    const got = (l, n, mk) => { let x = l.find(x => nm(x.n) === nm(n)); if (!x && txt(n)) { x = Object.assign({ id: hash(mk + nm(n)), n: txt(n) }); l.push(x); } return x ? x.id : 0; };
    const fac = n => know[nm(n)] ?? (know[nm(n)] = got(db.F, n, 'F')), yarn = t0 => { const t = real(t0), x = db.T.find(x => !x.u && nm(x.no || x.nm || x.n) === nm(t)); if (x) return x.id; const id = got(db.T, t, 'T'), y = db.T.find(x => x.id === id); if (y && t.includes('/')) y.no = txt(t); return id; };
    c = Object.assign({}, c, { permits: c.permits.flatMap(x => {
      const ds = /^\d+(\+\d+)+$/.test(x.doc) ? x.doc.split('+') : null; if (!ds) return [x]; const bare = d => txt(d).replace(/^0+(?=\d)/, ''), H = m => { const y = db.Y.find(y => y.r === m.id); return name(db.H, (y && y.dh) || m.dh) || name(db.H, m.dh); };
      const J = (db.J || []).filter(j => j.k === 'R').map(j => j.m.map(id => R.find(m => m.id === id)).filter(Boolean)).find(l => l.length >= ds.length && ds.every(d => l.some(m => bare(m.doc) === d)));
      const ms = ds.map(d => (J || R).filter(m => bare(m.doc) === d && (H(m) === nm(x.dh) || name(db.H, m.dh) === nm(x.dh))).sort((a, b) => Math.abs(Date.parse(a.d) - Date.parse(x.d)) - Math.abs(Date.parse(b.d) - Date.parse(x.d)))[0]);
      const W = held.find(w => w.was && w.was.mg && txt(w.was.doc) === txt(x.doc)); if (W) W.was.mg.forEach((g, i) => { ms[i] = R.find(m => txt(m.id) === txt(g.id)); });
      else if (ms.some(m => !m)) { const l = (db.J || []).filter(j => j.k === 'R').map(j => j.m.map(id => R.find(m => m.id === id)).filter(Boolean).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.id - b.id)).find(l => l.length === ds.length && l.some(m => ds.includes(bare(m.doc)))); if (l) l.forEach((m, i) => { ms[i] = m; }); }
      const ok = ms.filter(Boolean); if (!ok.length || (!W && ok.length < ms.length) || new Set(ok).size < ok.length) return [x];
      const cs = ms.map((m, i) => (m ? (db.Y.find(y => y.r === m.id) || { c: [] }).c : (W.was.c || []).filter(b => W.was.mg[i].ci.map(txt).includes(txt(b.id)))).map(b => ({ b }))), at = x.c.map(() => -1); let last = 0;
      for (const same of [(a, b) => key(a.n) === key(b.n) && near(a.kg, b.kg), (a, b) => key(a.n) === key(b.n)]) x.c.forEach((a, i) => { if (at[i] >= 0) return; for (let j = 0; j < cs.length; j++) { const h = cs[j].find(q => !q.t && same(a, q.b)); if (h) { h.t = 1; at[i] = j; return; } } });
      const whole = near(ok.reduce((s, m) => s + m.kg, 0), x.kg); const fn = m => { const f = db.F.find(f => f.id === m.f); return m.buy || (f ? f.n : ''); };
      return ms.map((m, j) => m && Object.assign({}, x, { doc: txt(m.doc), f: fn(m), kg: whole ? m.kg : net(m.id, m), d: m.d, hf: '', c: x.c.filter((a, i) => { if (at[i] >= 0) last = at[i]; return (at[i] >= 0 ? at[i] : last) === j; }).map(a => a.m === x.doc ? Object.assign({}, a, { m: txt(m.doc) }) : a) })).filter(Boolean);
    }) });
    const pair = (xs, ms, tests) => { const a = new Map([...mine].filter(([x, m]) => m && xs.includes(x))), used = new Set(a.values()); for (const t of tests) for (const x of xs) { if (a.has(x)) continue; const h = ms.filter(m => !used.has(m) && t(x, m)); if (h.length) { a.set(x, h[0]); used.add(h[0]); } } return { a, used }; };
    const mine = new Map(), was = k => held.filter(w => w.k[0] === k && w.was); for (const w of was('S')) { const x = c.slips.find(x => !mine.has(x) && txt(x.doc) === txt(w.was.doc) && near(x.kg, w.was.kg) && (w.was.doc || x.d === w.was.d)); if (x) mine.set(x, 0); }
    for (const w of was('R')) { const x = c.permits.find(x => !mine.has(x) && nm(x.dh) === nm(w.was.dh) && txt(x.doc) === txt(w.was.doc) && (near(x.kg, w.was.kg) || fac(x.f) === fac(w.was.f))); if (x) mine.set(x, R.find(m => 'R' + m.id === w.k) || 0); }
    const src = m => name(db.P, m.p), srcOk = (x, m) => !m.p || src(m) === nm(x.p);
    const s = pair(c.slips, S, [
      (x, m) => x.doc && m.doc === x.doc && srcOk(x, m) && near(m.kg, x.kg) && no(m) === nm(x.t), (x, m) => x.doc && m.doc === x.doc && srcOk(x, m) && no(m) === nm(x.t), (x, m) => x.doc && m.doc === x.doc && srcOk(x, m) && (near(m.kg, x.kg) || m.d === x.d),
      (x, m) => !x.doc && !m.doc && srcOk(x, m) && m.d === x.d && near(m.kg, x.kg), (x, m) => (!x.doc || !m.doc) && srcOk(x, m) && x.kg && near(m.kg, x.kg) && fac(x.f) === m.f, (x, m) => !x.doc && !m.doc && srcOk(x, m) && m.d === x.d && fac(x.f) === m.f,
      (x, m) => x.kg && srcOk(x, m) && near(m.kg, x.kg) && m.d === x.d && fac(x.f) === m.f]);
    for (const x of c.slips) {
      if (mine.has(x)) continue; let m = s.a.get(x);
      if (!m) { if (!x.kg) continue; const id = hash(['S', x.p, x.doc, x.d, x.kg, x.t, nm(x.f)].join('|')); if (over['NM_' + id] !== undefined || db.M.some(m => m.id === id)) continue; m = { id, k: 'S', f: fac(x.f), t: yarn(x.t), p: got(db.P, x.p, 'P'), d: x.d, kg: x.kg, doc: x.doc, n: x.n, xl: 1 }; if (real(x.t) !== x.t) m.tno = x.t; db.M.push(m); add.push('S' + id); continue; }
      if (wait.has('S' + m.id)) continue; const w = 'وصل ' + (x.doc || m.id);
      if (x.kg) put(m, 'kg', x.kg, w); if (x.n) put(m, 'n', x.n, w); if (x.d) put(m, 'd', x.d, w); if (x.doc) put(m, 'doc', x.doc, w); if (fac(x.f) !== m.f) put(m, 'f', fac(x.f), w); if (x.t && (nm(x.t) !== no(m) || !db.T.some(t => t.id === m.t))) { put(m, 't', yarn(x.t), w); if (real(x.t) !== x.t) m.tno = x.t; else delete m.tno; }
    }
    for (const m of S) if (!s.used.has(m) && !wait.has('S' + m.id)) gone.push('S' + m.id);

    const from = db.Y.map(y => y.d).filter(Boolean).sort()[0] || '', dh = m => name(db.H, m.dh);
    const p = pair(c.permits, R, [
      (x, m) => dh(m) === nm(x.dh) && x.doc && m.doc === x.doc && eq(m.id, m, x.kg) && fac(x.f) === m.f, (x, m) => dh(m) === nm(x.dh) && x.doc && m.doc === x.doc && eq(m.id, m, x.kg), (x, m) => dh(m) === nm(x.dh) && x.doc && m.doc === x.doc && fac(x.f) === m.f,
      (x, m) => dh(m) === nm(x.dh) && eq(m.id, m, x.kg) && m.d === x.d && fac(x.f) === m.f]);
    let old = 0;
    for (const x of c.permits) {
      if (mine.has(x) && !mine.get(x)) continue; let m = p.a.get(x), w = 'إذن ' + x.doc, busy = false;
      if (!m) {
        const id = hash(['R', x.dh, x.doc, nm(x.f), x.kg].join('|')); if (!x.d || (from && x.d < from) || over['NM_' + id] !== undefined || db.M.some(m => m.id === id)) { old++; continue; }
        m = { id, k: 'R', f: fac(x.f), t: fac(x.f) ? guess(db, fac(x.f)) : 0, d: x.d, kg: x.kg, doc: x.doc, n: 0, dh: got(db.H, x.dh, 'H'), xl: 1 }; if (!m.f) m.buy = x.f; if (x.mc) m.mc = x.mc; if (x.hf) m.hf = x.hf; db.M.push(m); add.push('R' + id);
      } else if (wait.has('R' + m.id)) busy = true;
      else { if (!m.parts && !m.z) put(m, 'kg', full(m.id, m, x.kg), w); if (x.d && m.d) put(m, 'd', x.d, w); if (x.doc) put(m, 'doc', x.doc, w); if (x.hf && !m.z) put(m, 'hf', x.hf, w); }
      if (m.z || !x.c.length) continue;
      let y = db.Y.find(y => y.r === m.id); if (!y) { if (busy) continue; const id = hash('Y|' + m.id); y = { id, r: m.id, dh: m.dh, d: x.d || m.d, c: [], xl: 1 }; db.Y.push(y); add.push('Y' + id); }
      const cs = pair(x.c, y.c, [(a, b) => key(a.n) === key(b.n) && (near(a.kg, b.kg) || near(a.kg, net(m.id, b, b))), (a, b) => key(a.n) === key(b.n)]);
      x.c.forEach((a, i) => {
        let b = cs.a.get(a); const tag = `${m.id}|${key(a.n)}|${i}`; if (!b) { if (busy && !a.r.length) return; b = { id: hash('C|' + tag), n: a.n, kg: a.kg, m: a.m, o: a.o, r: [] }; y.c.push(b); add.push('C' + b.id); }
        else if (!busy) { if (a.kg) put(b, 'kg', full(m.id, b, a.kg, b), w); if (a.o) put(b, 'o', a.o, w); if (a.m && b.m) put(b, 'm', a.m, w); }
        const was = (b.r || []).slice(); b.r = a.r.map((r, j) => { const s = txt(r.s).replace(/ \d+$/, ''), k = was.findIndex(q => q && q.d === r.d && q.x === r.x && near(q.k, r.k) && near(q.a, r.a)), old = k < 0 ? null : was.splice(k, 1)[0]; return Object.assign(old || { id: hash(`r|${tag}|${j}|${r.d}|${r.x}`) }, { d: r.d, x: r.x, a: r.a, k: r.k, n: r.n, s }, r.q ? { q: 1 } : {}); });
      });
    }
    for (const m of R) if (!m.z && !p.used.has(m) && m.dh && !wait.has('R' + m.id) && !(m.kg > 0 && !net(m.id, m))) gone.push('R' + m.id);
    db.next = Math.max(...[...['M', 'Y', 'K', 'F', 'T', 'P', 'H'].flatMap(k => (db[k] || []).map(x => x.id)), ...db.Y.flatMap(y => y.c.flatMap(c => [c.id, ...c.r.map(r => r.id)])), 0].filter(x => x < BY)) + 1;
    return { db, add, fix, gone, due: [...due], old, at: c.at, xl };
  }
  const guess = (db, f) => { const l = db.M.filter(m => m.k === 'R' && m.f === f && !m.parts && m.t).sort((a, b) => a.d < b.d ? 1 : -1); return l.length ? l[0].t : (db.T.find(t => t.u) || db.T[0] || {}).id; };
  return { open, records, plain, build };
});

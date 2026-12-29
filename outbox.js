(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Outbox = make(); })(this, function () {
  const txt = v => String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim();
  const num = v => Math.round((Number(v) || 0) * 1e3) / 1e3;
  const calc = s => { const p = s.match(/[-+*/]|[\d.]+/g), l = [+p[0]]; for (let i = 1; i < p.length; i += 2) { const n = +p[i + 1]; if (p[i] === '*') l.push(l.pop() * n); else if (p[i] === '/') l.push(l.pop() / n); else l.push(p[i] === '-' ? -n : n); } return l.reduce((a, b) => a + b, 0); };
  const expr = (s, v) => { s = String(s || '').replace(/\s/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); return /^\d+(\.\d+)?([-+*/]\d+(\.\d+)?)+$/.test(s) && Math.abs(calc(s) - v) < 0.006 ? s : ''; };
  function units(db) {
    const o = {}, nm = (l, id) => { const x = (l || []).find(x => x.id === id); return x && !x.u ? x : null; }, yarn = id => { const t = nm(db.T, id); return t ? txt(t.no || t.nm || t.n) : ''; };
    for (const m of db.M) {
      if (m.k === 'S') {
        const k = m.b && (db.K || []).find(k => k.id === m.b);
        o['S' + m.id] = { id: txt(m.id), doc: txt(m.doc), f: txt(nm(db.F, m.f)?.n), t: txt(m.tno) || yarn(m.t), p: txt(nm(db.P, m.p)?.n), d: m.d, kg: num(m.kg), kx: expr(m.kx, num(m.kg)), n: num(m.n), nx: expr(m.nx, num(m.n)), b: txt(m.b), done: k && k.close ? 1 : 0 };
      } else if (m.k === 'R' && !m.to && !m.buy) {
        const y = (db.Y || []).find(y => y.r === m.id), dh = txt(nm(db.H, y?.dh || m.dh)?.n); if (!dh) continue;
        o['R' + m.id] = { id: txt(m.id), dh, doc: txt(m.doc), hf: LINK.isCo(dh) ? txt(m.hf) : '', f: txt(nm(db.F, m.f)?.n), mc: txt(m.mc), d: m.d, kg: num(m.kg), kx: expr(m.kx, num(m.kg)), dw: num(m.dw), dx: expr(m.dx, num(m.dw)), c: (y?.c || []).map(c => ({ id: txt(c.id), n: txt(c.n), kg: num(c.kg), kx: expr(c.kx, num(c.kg)), o: txt(c.o), m: txt(c.m) })) };
      }
    }
    for (const k of db.K || []) {
      const open = db.K.filter(x => !x.close && x.p === k.p && x.t === k.t).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.id - a.id)[0];
      o['K' + k.id] = { id: txt(k.id), p: txt(nm(db.P, k.p)?.n), t: yarn(k.t), kg: num(k.kg), cur: open && open.id === k.id ? 1 : 0 };
    }
    return o;
  }
  const near = (all, u, key) => { if (!u || !u.b || key[0] !== 'S') return ''; for (const k in all) if (k !== key && k[0] === 'S' && all[k].b === u.b && all[k].doc) return all[k].doc; return ''; };
  function diff(prev, next) {
    const a = [], b = [], c = [];
    for (const k in prev) if (!next[k]) { if (k[0] !== 'K') a.push({ k, was: prev[k], now: null }); } else if (JSON.stringify(prev[k]) !== JSON.stringify(next[k])) b.push({ k, was: prev[k], now: next[k], near: near(prev, next[k], k) });
    for (const k in next) if (!prev[k]) { if (k[0] !== 'K' || next[k].cur) c.push({ k, was: null, now: next[k], near: near(prev, next[k], k) }); }
    return [...a, ...b, ...c];
  }
  function follow(S, next) {
    for (const k in next) {
      if (k[0] !== 'R') continue; const a = S.last && S.last[k], b = next[k], old = S.old[k] = S.old[k] || [];
      if (a && a.doc && a.doc !== b.doc && !old.includes(a.doc)) old.push(a.doc); if (!old.length) delete S.old[k];
      for (const c of b.c) if (c.m === b.doc || old.includes(c.m)) c.m = '';
    }
    return next;
  }
  function create(cfg) {
    const F = cfg.figs, NAME = cfg.name || 'jotex-excel', FIG = NAME + '-fig', S = Object.assign({ last: null, old: {}, q: [], pend: [], n: 0, recs: null, over: {}, was: {}, figrev: 0, next: 0, err: '', lap: 0, me: null }, JSON.parse(cfg.store.getItem(NAME) || '{}')); let fly = false;
    const keep = () => cfg.store.setItem(NAME, JSON.stringify(S));
    const post = async o => (await (cfg.fetch || fetch)(cfg.url, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ pin: cfg.pin, key: cfg.key, who: cfg.who, ph: cfg.ph || '' }, o)) })).json();
    const wiped = async () => { const lost = S.q.length; if (cfg.wipe) await cfg.wipe(lost); for (const n of [NAME, FIG]) cfg.store.removeItem ? cfg.store.removeItem(n) : cfg.store.setItem(n, '{}'); Object.assign(S, { last: null, old: {}, q: [], pend: [], recs: null, over: {}, figrev: 0, next: 0, err: 'wipe', me: null }); try { await post({ pin: '', do: 'wiped', lost }); } catch (e) {} };
    const lane = db => {
      if (!S.me) return Math.max(db.next || 0, S.next); const a = S.me.base, z = a + 999999, own = n => n >= a && n <= z; let top = Math.max(a - 1, own(S.next) ? S.next - 1 : 0);
      const see = x => { if (x && own(x.id) && x.id > top) top = x.id; }; for (const k of 'MYKFTPHZ') for (const x of db[k] || []) see(x); for (const y of db.Y || []) for (const c of y.c || []) { see(c); (c.r || []).forEach(see); } return top + 1;
    };
    const take = c => {
      const over = {}; for (const k in S.over) over[k] = S.over[k].now; const wait = [...(c.wait || []), ...S.q.map(x => x.k), ...S.pend.map(x => x.k)].map(w => typeof w === 'string' && S.was[w] ? { k: w, was: S.was[w] } : w), r = F.build(Object.assign({}, c, { wait }), over);
      r.db.next = lane(r.db); S.next = r.db.next; S.last = follow(S, units(r.db)); S.recs = F.records(r.db); keep(); return r;
    };
    const api = {
      units, diff, data: S, on: () => !!S.last,
      start(db) { S.last = null; S.old = {}; S.last = follow(S, units(db)); S.q = []; if (F) { S.recs = F.records(db); S.over = {}; S.was = {}; S.next = db.next || 0; } keep(); },
      record(db) {
        if (!S.last) return 0; const next = follow(S, units(db)), l = diff(S.last, next);
        if (F) {
          const r = F.records(db), old = S.recs || {}; for (const k in old) if (!(k in r)) l.push({ k, was: 1, now: null }); for (const k in r) if (r[k] !== old[k]) l.push({ k, was: 1, now: r[k] });
          for (const op of l) if (op.k[0] === 'N') S.over[op.k] = { now: op.now, rev: 0 }; else if (!S.was[op.k] && op.was) S.was[op.k] = op.was;
          S.recs = r; S.next = Math.max(S.next, db.next || 0);
        }
        for (const op of l) {
          const i = S.q.map(x => x.k).lastIndexOf(op.k), x = S.q[i];
          if (x && !x.sent) { x.now = op.now; x.near = op.near || x.near; delete x.bad; if (x.k[0] !== 'N' && !x.now && !x.was || x.k[0] !== 'N' && JSON.stringify(x.now) === JSON.stringify(x.was)) S.q.splice(i, 1); }
          else S.q.push({ id: (cfg.key || 'x').slice(0, 10) + '-' + Date.now().toString(36) + '-' + (++S.n).toString(36), at: Date.now(), ...op });
        }
        S.last = next; keep(); return l.length;
      },
      async send() {
        if (fly) return false; fly = true; const ops = S.q.filter(x => !x.bad).slice(0, 40); for (const x of ops) x.sent = 1; keep();
        try {
          const r = await post({ ops: ops.map(({ sent, bad, ...x }) => x) }); S.err = r.ok ? '' : r.error || 'server'; if (r.me) S.me = r.me;
          if (r.error === 'wipe') { await wiped(); return false; } if (!r.ok) { if (['pin', 'wait', 'stop', 'view', 'locked', 'setpass', 'busy'].includes(r.error)) for (const x of ops) delete x.sent; return false; }
          const gone = new Set(r.got); for (const [id, why] of r.bad || []) { const x = S.q.find(x => x.id === id); if (x && why !== 'full') x.bad = why; if (x) delete x.sent; }
          S.q = S.q.filter(x => !gone.has(x.id)); S.pend = r.pend || []; S.lap = r.lap || 0; S.figrev = r.figrev || 0; const live = new Set([...S.q, ...S.pend].map(x => x.k)); for (const k in S.over) if (!live.has(k) && !S.over[k].rev) S.over[k].rev = S.figrev || 1; for (const k in S.was) if (!live.has(k)) delete S.was[k]; return true;
        } catch (e) { S.err = 'net'; return false; } finally { fly = false; if (S.err !== 'wipe') keep(); }
      },
      async figures(all) {
        const have = JSON.parse(cfg.store.getItem(FIG) || '{}'); if (!all && (!S.figrev || have.rev === S.figrev)) return null; const r = await post({ do: 'fig' }); if (!r.ok) { S.err = r.error || 'server'; if (r.error === 'wipe') await wiped(); return null; }
        if (!r.fig) return null; const c = await F.open(r.fig, cfg.pin); if (!Object.keys(c.rec).length) return null; cfg.store.setItem(FIG, JSON.stringify({ rev: r.figrev, fig: r.fig })); for (const k in S.over) if (S.over[k].rev && r.figrev >= S.over[k].rev) delete S.over[k]; S.figrev = r.figrev; return take(c);
      },
      async cached() { const h = JSON.parse(cfg.store.getItem(FIG) || '{}'); return h.fig ? take(await F.open(h.fig, cfg.pin)) : null; },
      async check() { try { const r = await post({ pin: '', do: 'chk' }); if (r.wipe) { await wiped(); return 'wipe'; } return ''; } catch (e) { return ''; } },
      me: () => S.me, phones: () => post({ do: 'phones' }), phone: (id, set) => post({ do: 'phone', id, set }),
      state(k) { const l = S.q.filter(x => x.k === k), b = l.find(x => x.bad); if (b) return { hold: { id: 'رقم التسجيل مو من أرقام هالموبايل', big: 'التسجيل كبير كتير', shape: 'تسجيل مو مفهوم' }[b.bad] || b.bad }; if (l.length) return 'phone'; const p = S.pend.find(x => x.k === k); return !p ? '' : p.msg ? { hold: p.msg } : 'way'; }
    };
    return api;
  }
  return { units, diff, create, expr };
});

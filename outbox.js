(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Outbox = make(); })(this, function () {
  const txt = v => String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim();
  const num = v => Math.round((Number(v) || 0) * 1e3) / 1e3;
  const calc = s => { const p = s.match(/[-+*/]|[\d.]+/g), l = [+p[0]]; for (let i = 1; i < p.length; i += 2) { const n = +p[i + 1]; if (p[i] === '*') l.push(l.pop() * n); else if (p[i] === '/') l.push(l.pop() / n); else l.push(p[i] === '-' ? -n : n); } return l.reduce((a, b) => a + b, 0); };
  const expr = (s, v) => { s = String(s || '').replace(/\s/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); return /^\d+(\.\d+)?([-+*/]\d+(\.\d+)?)+$/.test(s) && Math.abs(calc(s) - v) < 0.006 ? s : ''; };
  /* خام طلع من إذن بعد ما انكتب (بلا صبغ، أو لمصبغة تانية): وزن الإذن بينقص بالإكسل، والنقص بيبيّن بالخانة: 1e3-500. وإذا طلع من لون بينقص وزن اللون كمان،
     ومتله باقي اللون اللي نزل برصيد الكسور (fr). والمنتقل لمصبغة تانية بيصير إذن لحاله هنيك. gross: أذونات لسا وزنها الكامل بالإكسل */
  const from = (db, m) => { for (let i = 0; m && m.k === 'D' && i < 9; i++) m = db.M.find(x => x.id === m.r); return m; };
  const cuts = (db, r, c) => db.M.filter(x => x.k === 'D' && x.v !== 'fix' && x.r === r && (c === undefined || (x.c || 0) === c) && x.kg > 0).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.id - b.id).map(x => num(x.kg));
  const less = (kg, kx, l) => { const v = num(Math.max(0, kg - l.reduce((a, b) => a + b, 0))); return { kg: v, kx: l.length ? expr([kx || kg, ...l].join('-'), v) : kx }; };
  function units(db, gross) {
    const o = {}, nm = (l, id) => { const x = (l || []).find(x => x.id === id); return x && !x.u ? x : null; }, yarn = id => { const t = nm(db.T, id); return t ? txt(t.no || t.nm || t.n) : ''; };
    for (const m of db.M) {
      if (m.k === 'S') {
        const k = m.b && (db.K || []).find(k => k.id === m.b);
        o['S' + m.id] = { id: txt(m.id), doc: txt(m.doc), f: txt(nm(db.F, m.f)?.n), t: txt(m.tno) || yarn(m.t), p: txt(nm(db.P, m.p)?.n), d: m.d, kg: num(m.kg), kx: expr(m.kx, num(m.kg)), n: num(m.n), nx: expr(m.nx, num(m.n)), b: txt(m.b), done: k && k.close ? 1 : 0 };
      } else if ((m.k === 'R' && !m.to && !m.buy) || (m.k === 'D' && m.v === 'move' && from(db, m) && !from(db, m).buy)) {
        const g = gross && gross.has('R' + m.id), W = less(num(m.kg), expr(m.kx, num(m.kg)), g ? [] : cuts(db, m.id)); // خام خارج، ومعه تشكيله. بلا مصبغة = لسا ما إله ورقة. مشترى (buy) = ما إله مكان بالإكسل لسا، بيوصل للابتوب وللموبايلات كتسجيل بس
        const y = (db.Y || []).find(y => y.r === m.id), dh = txt(nm(db.H, y?.dh || m.dh)?.n); if (!dh || (m.kg > 0 && !W.kg)) continue; // طلع كله: ما ضل إله سطر بالإكسل
        o['R' + m.id] = { id: txt(m.id), dh, doc: txt(m.doc), hf: LINK.isCo(dh) ? txt(m.hf) : '', f: txt(nm(db.F, m.f)?.n), mc: txt(m.mc), d: m.d, ...W, dw: num(m.dw), dx: expr(m.dx, num(m.dw)), c: (y?.c || []).map(c => ({ id: txt(c.id), n: txt(c.n), ...less(num(c.kg), expr(c.kx, num(c.kg)), g ? [] : [...cuts(db, m.id, c.id), ...(c.fr ? [num(c.fr)] : [])]), o: txt(c.o), m: txt(c.m) })) };
      }
    }
    for (const k of db.K || []) {
      const open = db.K.filter(x => !x.close && x.p === k.p && x.t === k.t).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.id - a.id)[0];
      o['K' + k.id] = { id: txt(k.id), p: txt(nm(db.P, k.p)?.n), t: yarn(k.t), kg: num(k.kg), cur: open && open.id === k.id ? 1 : 0 };
    }
    return o;
  }
  const dr = j => { const m = JSON.parse(j || '{}'); return m.k === 'D' && m.v !== 'fix' ? ['R' + m.r] : []; }; // حركة المصبغة مكتوبة على إذنها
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
  /* إذنين مدموجين بالتطبيق (db.J) = سطر واحد بالإكسل: مفتاح الأول بيحمل الكل (157+158، 1e3+500، والألوان كلها)، والتاني بيقول وين صار (in).
     mg بتقول شو لكل واحد لحاله، حتى الفك يرجّع كل شي لإذنه. برنامج لابتوب أقدم من 10 ما بيعرفها، فبيضلوا سطرين لحد ما يتركّب */
  const uniq = (l, s) => [...new Set(l.map(txt).filter(Boolean))].join(s);
  function groups(db, o) {
    for (const j of db.J || []) {
      if (j.k !== 'R') continue; const l = j.m.map(id => (db.M || []).find(m => m.id === id)).filter(m => m && (m.k === 'R' || m.k === 'D') && !m.z).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.id - b.id), u = l.map(m => o['R' + m.id]); if (u.length < 2 || u.some(x => !x || x.in || x.mg || x.dh !== u[0].dh || !x.doc)) continue;
      const raw = m => m.w ? 'w' + m.w : (m.parts || [m]).map(p => p.t).join('+'); if (l.some(m => m.buy || raw(m) !== raw(l[0]))) continue;
      const ex = x => x.kx || String(x.kg), dw = u.some(x => x.dw), of = x => x.dw || x.kg, k0 = 'R' + l[0].id;
      o[k0] = { ...u[0], doc: u.map(x => x.doc).join('+'), f: uniq(u.map(x => x.f), ' + '), mc: uniq(u.map(x => x.mc), '+'), hf: uniq(u.map(x => x.hf), '+'), d: u.map(x => x.d).sort().pop(), kg: num(u.reduce((s, x) => s + x.kg, 0)), kx: u.map(ex).join('+'), dw: dw ? num(u.reduce((s, x) => s + of(x), 0)) : 0, dx: dw ? u.map(x => x.dx || String(of(x))).join('+') : '', c: u.flatMap(x => x.c), mg: u.map(x => ({ id: x.id, doc: x.doc, f: x.f, mc: x.mc, hf: x.hf, d: x.d, kg: x.kg, kx: x.kx, ci: x.c.map(c => c.id) })) };
      u.slice(1).forEach(x => { o['R' + x.id] = { ...x, in: k0 }; });
    }
    return o;
  }
  /* سجل الحركات: كل تسجيل بخاناته وبأسمائه، متل ما بيبيّن بالتطبيق. key مفتاح التسجيل (NM_12)، j نصه، db للأسماء */
  function describe(key, j, db) {
    const x = JSON.parse(j), g = key[1], N = (l, id) => { const z = (db[l] || []).find(z => z.id === id); return z ? txt((z.s || z).n) : ''; }, cn = db.cn || {}, col = n => txt(cn[n] || n), nn = v => v === undefined || v === null || v === '' ? '' : num(v);
    const T = id => N('T', id), W = id => N('W', id), cnt = m => { const t = (db.T || []).find(t => t.id === m.t); return txt(m.tno) || (t && !t.u ? txt(t.no) : ''); }, o = { note: txt(x.note), d: txt(x.d), by: txt(x.bn), more: [] }, add = (a, v) => { if (v !== '' && v !== undefined && v !== 0) o.more.push([a, v]); };
    const from = r => { for (let i = 0, m = (db.M || []).find(m => m.id === r); m && i < 9; i++) { if (m.k !== 'D') return m; m = db.M.find(z => z.id === m.r); } return {}; };
    if (g === 'M') {
      const m = x; Object.assign(o, { f: N('F', m.f), no: txt(m.doc), t: m.parts ? m.parts.map(p => `${T(p.t)} ${num(p.kg)}`).join(' + ') : T(m.t), kg: nn(m.kg), n: nn(m.n) || '', hf: txt(m.hf), mc: txt(m.mc), fd: txt(m.fd) });
      if (m.k === 'S') { Object.assign(o, { g: 'خيط داخل', p: N('P', m.p), no2: cnt(m) }); add('التثبيت', m.b); }
      else if (m.k === 'R') {
        o.g = m.buy ? 'خام مشترى' : m.to ? 'خام خارج، مو للمصبغة' : 'خام خارج'; o.h = N('H', m.dh); if (m.buy) o.p = txt(m.buy); if (m.w) o.t = W(m.w) || o.t; o.n = '';
        add('وزن المصبغة', nn(m.dw)); add('وزن الخيط المحسوب على المصنع', nn(m.yk)); if (m.to) add('لوين', [{ sale: 'بيع', me: 'لعندي', oth: 'غير هيك', src: 'للمورّد', fac: 'لمصنع تاني' }[m.to], txt(m.who || m.why)].filter(Boolean).join(' ')); if (m.g) add('نوع الخيط', 'تقدير');
      }
      else if (m.k === 'Y') { o.g = { sale: 'بيع خيط', fac: 'نقل خيط لمصنع تاني', src: 'خيط رجع للمورّد', me: 'خيط رجع لعندي' }[m.to] || 'خيط خارج'; o.h = m.to === 'fac' ? N('F', m.tf) : m.to === 'src' ? N('P', m.p) : txt(m.who || m.why); }
      else if (m.k === 'T') { o.g = 'ترصيد'; o.t = (m.lines || []).map(l => T(l.t)).join(' + '); o.kg = ''; add('كيف', { mark: 'تأشير بلا تغيير', zero: 'تصفير', left: 'باقي بالوزن' }[m.mode] || 'باقي بالوزن'); for (const l of m.lines || []) { if (l.w !== undefined && m.mode !== 'mark') add('الباقي ' + T(l.t), m.mode === 'zero' ? '0' : String(num(l.w))); if (l.waste) add('الفرق ' + T(l.t), 'هالك'); } }
      else if (m.k === 'O') o.g = 'رصيد بداية';
      else if (m.k === 'D') { const r = from(m.r), y = (db.Y || []).find(y => y.r === m.r), c = y && y.c.find(c => c.id === m.c); Object.assign(o, { g: { back: 'خام طلع بلا صبغ', move: 'إذن انتقل لمصبغة تانية', fix: 'جاهز رجع للتصليح' }[m.v] || 'حركة مصبغة', no: txt(r.doc), f: N('F', r.f), h: N('H', m.dh || (y || {}).dh || r.dh), t: c ? col(c.n) : T(r.t) }); if (r.buy) o.p = txt(r.buy); if (m.back) add('رجع بتاريخ', txt(m.back)); }
      if (m.kx) add('الحسبة', txt(m.kx));
    } else if (g === 'Y') {
      const m = from(x.r), c = x.c || []; Object.assign(o, { g: 'تشكيل إذن', no: txt(m.doc), f: N('F', m.f), h: N('H', x.dh || m.dh), hf: txt(m.hf), t: c.map(c => col(c.n)).join(' + '), kg: num(c.reduce((a, c) => a + (+c.kg || 0), 0)) || '' }); if (m.buy) o.p = txt(m.buy);
      for (const z of c) add(col(z.n) || 'بلا اسم', num(z.kg) + ' كغ' + (z.o ? `، أمر ${txt(z.o)}` : '') + (z.m ? `، رسالة ${txt(z.m)}` : '')); if (x.rest) add('الباقي بلا لون', x.rest === 'left' ? 'بده تشكيل' : x.rest === 'frac' ? 'نزل برصيد الكسور' : 'فرق وزن'); add('دخل من رصيد الكسور', nn(x.use)); for (const z of x.tr || []) { const b = c.find(q => q.id === z.t); if (b) add(`${col(z.n)} تحوّل لـ ${col(b.n)}`, num(z.kg)); } for (const z of c) if (z.fr) add('باقي ' + col(z.n) + ' للكسور', nn(z.fr));
    } else if (g === 'K') { Object.assign(o, { g: x.close ? 'تثبيت خيط، مصفّى' : 'تثبيت خيط', p: N('P', x.p), t: T(x.t), kg: nn(x.kg) }); add('رقم التثبيت', x.id); if (x.close) { add('تصفّى بتاريخ', txt(x.close.d)); add('ملاحظة التصفية', txt(x.close.note)); } }
    else if (g === 'Z') Object.assign(o, { g: 'تصفير رصيد الكسور', h: N('H', x.dh), kg: nn(x.kg) });
    else if ('FTPH'.includes(g)) { const z = x.s || x; Object.assign(o, { g: { F: 'اسم مصنع', T: 'نوع خيط', P: 'اسم مصدر', H: 'اسم مصبغة' }[g], [{ F: 'f', T: 't', P: 'p', H: 'h' }[g]]: txt(z.n), no2: g === 'T' ? txt(z.no) : '' }); if (x.s) add('اسمه بالإكسل', txt(x.n)); if (x.del) add('الحالة', 'مخفي'); }
    else if (key === 'NX_J') { const k = x.length && x.every(j => j.k === 'S') ? 'S' : 'R'; o.g = k === 'S' ? 'دمج وصولات' : 'دمج أذونات'; o.no = x.map(j => (j.m || []).map(id => txt(((db.M || []).find(m => m.id === id) || {}).doc) || 'بلا رقم').join('+')).join('، '); }
    else o.g = { NX_W: 'أسماء الخام', NX_C: 'قائمة الألوان', NX_CX: 'ألوان مخفية', NX_cn: 'أسماء الألوان' }[key] || 'إعداد';
    return o;
  }
  const FIELDS = [['g', 'النوع'], ['d', 'التاريخ'], ['no', 'الرقم'], ['f', 'المصنع'], ['h', 'المصبغة أو لمين'], ['p', 'المصدر'], ['t', 'الصنف'], ['no2', 'النمرة'], ['kg', 'الوزن'], ['n', 'العلب'], ['hf', 'الحافظة'], ['mc', 'الماكينة'], ['fd', 'وصل المصنع'], ['note', 'الملاحظة']];
  function joinLine(was, now, db, x) {
    const A = JSON.parse(was || '[]'), B = JSON.parse(now || '[]'), id = j => j.k + (j.m || []).slice().sort().join(), a = new Set(A.map(id)), b = new Set(B.map(id)), add = B.filter(j => !a.has(id(j))), off = A.filter(j => !b.has(id(j))), l = add.length ? add : off; if (!l.length) return null;
    const ms = l.flatMap(j => (j.m || []).map(i => (db.M || []).find(m => m.id === i)).filter(Boolean)), N = (k, i) => { const z = (db[k] || []).find(z => z.id === i); return z ? txt((z.s || z).n) : ''; }, nos = l => l.map(j => (j.m || []).map(i => txt(((db.M || []).find(m => m.id === i) || {}).doc) || 'بلا رقم').join('+')).join('، ');
    const w = l[0].k === 'S' ? 'وصولات' : 'أذونات', kg = m => txt(m.doc || 'بلا رقم') + ': ' + num(m.kg) + ' كغ';
    return { g: (add.length ? 'دمج ' : 'فك دمج ') + w, d: ms.length ? ms.map(m => m.d).sort().pop() : '', no: nos(l), f: uniq(ms.map(m => N('F', m.f)), ' + '), h: uniq(ms.map(m => N('H', m.dh)), ' + '), t: '', kg: num(ms.reduce((s, m) => s + (+m.kg || 0), 0)), more: ms.map(kg).join('، '), a: add.length ? 'جديد' : 'حذف', ch: add.length && off.length ? 'كان: ' + nos(off) : '', x: x || '', j: now || was };
  }
  function line(key, was, now, db, x) {
    if (!was && !now || was === now) return null; if (key === 'NX_J') return joinLine(was, now, db, x); const bare = j => key[1] !== 'Y' || !j ? j : JSON.stringify(JSON.parse(j), (k, v) => k === 'r' && Array.isArray(v) ? undefined : v); if (was && now && bare(was) === bare(now)) return null;
    const b = describe(key, now || was, db), a = was && now ? describe(key, was, db) : null, ch = [], say = v => v === undefined || v === '' ? 'فاضي' : v;
    if (a) { for (const [k, n] of FIELDS) if (say(a[k]) !== say(b[k])) ch.push(`${n}: كان ${say(a[k])}، صار ${say(b[k])}`); const A = Object.fromEntries(a.more), B = Object.fromEntries(b.more); for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (say(A[k]) !== say(B[k])) ch.push(`${k}: كان ${say(A[k])}، صار ${say(B[k])}`); }
    return { ...b, a: !was ? 'جديد' : !now ? 'حذف' : 'تعديل', more: b.more.map(([n, v]) => `${n}: ${v}`).join('، '), ch: ch.join(' | '), x: x || '', j: now || was };
  }
  function create(cfg) {
    const F = cfg.figs, NAME = cfg.name || 'jotex-excel', FIG = NAME + '-fig', S = Object.assign({ last: null, old: {}, q: [], pend: [], n: 0, recs: null, over: {}, was: {}, figrev: 0, next: 0, err: '', lap: 0, me: null, xl: 0 }, JSON.parse(cfg.store.getItem(NAME) || '{}')); let fly = false;
    const all = (db, gross) => S.xl >= 10 ? groups(db, follow(S, units(db, gross))) : follow(S, units(db, gross));
    const keep = () => cfg.store.setItem(NAME, JSON.stringify(S));
    const post = async o => (await (cfg.fetch || fetch)(cfg.url, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ pin: cfg.pin, key: cfg.key, who: cfg.who, ph: cfg.ph || '' }, o)) })).json();
    const wiped = async () => { const lost = S.q.length; if (cfg.wipe) await cfg.wipe(lost); for (const n of [NAME, FIG]) cfg.store.removeItem ? cfg.store.removeItem(n) : cfg.store.setItem(n, '{}'); Object.assign(S, { last: null, old: {}, q: [], pend: [], recs: null, over: {}, figrev: 0, next: 0, err: 'wipe', me: null }); try { await post({ pin: '', do: 'wiped', lost }); } catch (e) {} };
    const lane = db => {
      if (!S.me) return Math.max(db.next || 0, S.next); const a = S.me.base, z = a + 999999, own = n => n >= a && n <= z; let top = Math.max(a - 1, own(S.next) ? S.next - 1 : 0);
      const see = x => { if (x && own(x.id) && x.id > top) top = x.id; }; for (const k of 'MYKFTPHZ') for (const x of db[k] || []) see(x); for (const y of db.Y || []) for (const c of y.c || []) { see(c); (c.r || []).forEach(see); } return top + 1;
    };
    const take = c => {
      const over = {}; for (const k in S.over) over[k] = S.over[k].now; const wait = [...(c.wait || []), ...S.q.map(x => x.k), ...S.pend.map(x => x.k)].map(w => typeof w === 'string' && S.was[w] ? { k: w, was: S.was[w] } : w), r = F.build(Object.assign({}, c, { wait }), over);
      r.db.next = lane(r.db); S.next = r.db.next; const up = r.xl > S.xl && S.me && S.me.own; if (!up) S.xl = Math.max(S.xl, r.xl);
      const U = units(r.db), sig = k => U[k] ? JSON.stringify([U[k].kg, U[k].c.map(c => c.kg)]) : '', own = S.me && S.me.own, due = (own && r.due || []).filter(k => (S.cut || {})[k] !== sig(k)); S.last = all(r.db, new Set(due)); S.recs = F.records(r.db);
      if (up) S.xl = r.xl; if (due.length) { S.cut = S.cut || {}; for (const k of due) S.cut[k] = sig(k); } if (up || due.length) api.record(r.db);
      keep(); return r;
    };
    const api = {
      units, groups, diff, data: S, on: () => !!S.last,
      start(db) { S.last = null; S.old = {}; S.last = all(db); S.q = []; if (F) { S.recs = F.records(db); S.over = {}; S.was = {}; S.next = db.next || 0; } keep(); },
      record(db) {
        if (!S.last) return 0; const next = all(db), l = diff(S.last, next);
        if (F) {
          const r = F.records(db), old = S.recs || {}, xl = l.map(o => o.k); for (const k in old) if (!(k in r)) l.push({ k, was: 1, now: null }); for (const k in r) if (r[k] !== old[k]) l.push({ k, was: 1, now: r[k] });
          for (const op of l) if (op.k[0] === 'N') { const o = old[op.k] || '', y = op.k[1] === 'Y' && JSON.parse(op.now || o).r, x = op.k[1] === 'M' ? ['S', 'R'].map(c => c + op.k.slice(3)).concat(dr(op.now || o)).find(k => xl.includes(k)) : y ? (xl.includes('R' + y) ? 'R' + y : '') : op.k[1] === 'K' && xl.includes('K' + op.k.slice(3)) ? 'K' + op.k.slice(3) : op.k === 'NX_J' ? (l.find(z => z.k[0] === 'R' && ((z.now && z.now.mg) || (z.was && z.was.mg))) || {}).k || '' : '';
            const e = S.q.find(q => q.k === op.k && !q.sent && !q.bad), o0 = e && 'o' in e ? e.o : o; op.o = o0; const names = op.now ? db : F.plain(old, {}); try { op.log = line(op.k, o0, op.now, names, x || (e && e.log && e.log.x)); } catch (er) { op.log = { a: 'تعديل', g: 'تسجيل', ch: '', more: '', j: op.now || o0 }; } }
          for (const op of l) if (op.k[0] === 'N') S.over[op.k] = { now: op.now, rev: 0 }; else if (!S.was[op.k] && op.was) S.was[op.k] = op.was;
          S.recs = r; S.next = Math.max(S.next, db.next || 0);
        }
        for (const op of l) {
          const i = S.q.map(x => x.k).lastIndexOf(op.k), x = S.q[i];
          if (x && !x.sent) { x.now = op.now; if ('log' in op) x.log = op.log; x.near = op.near || x.near; delete x.bad; if (x.k[0] !== 'N' && !x.now && !x.was || x.k[0] !== 'N' && JSON.stringify(x.now) === JSON.stringify(x.was)) S.q.splice(i, 1); }
          else S.q.push({ id: (cfg.key || 'x').slice(0, 10) + '-' + Date.now().toString(36) + '-' + (++S.n).toString(36), at: Date.now(), ...op });
        }
        S.last = next; keep(); return l.length;
      },
      async send() {
        if (fly) return false; fly = true; const ops = S.q.filter(x => !x.bad).slice(0, 40); for (const x of ops) x.sent = 1; keep();
        try {
          const r = await post({ ops: ops.map(({ sent, bad, o, ...x }) => x) }); S.err = r.ok ? '' : r.error || 'server'; if (r.me) S.me = r.me;
          if (r.error === 'wipe') { await wiped(); return false; } if (!r.ok) { if (['pin', 'wait', 'stop', 'view', 'locked', 'setpass', 'busy'].includes(r.error)) for (const x of ops) delete x.sent; return false; }
          const gone = new Set(r.got); for (const [id, why] of r.bad || []) { const x = S.q.find(x => x.id === id); if (x && why !== 'full') x.bad = why; if (x) delete x.sent; }
          S.q = S.q.filter(x => !gone.has(x.id)); S.pend = r.pend || []; S.lap = r.lap || 0; S.figrev = r.figrev || 0; if (F && r.logold && S.me && S.me.own && S.recs) { try { const db = F.plain(S.recs, {}), u = units(db), rows = []; for (const k in S.recs) { const y = k[1] === 'Y' && JSON.parse(S.recs[k]).r, x = k[1] === 'M' ? ['S', 'R'].map(c => c + k.slice(3)).concat(dr(S.recs[k])).find(q => u[q]) : y && u['R' + y] ? 'R' + y : '', b = line(k, '', S.recs[k], db, x); if (b) rows.push({ ...b, k }); } await post({ do: 'logold', rows }); } catch (e) {} } const live = new Set([...S.q, ...S.pend].map(x => x.k)); for (const k in S.over) if (!live.has(k) && !S.over[k].rev) S.over[k].rev = S.figrev || 1; for (const k in S.was) if (!live.has(k)) delete S.was[k]; return true;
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
  return { units, groups, diff, create, expr, describe, line };
});

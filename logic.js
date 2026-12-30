// الحساب لحاله، بدون شاشات. حركة: k = S خيط داخل للمصنع · R خام خارج منه · Y خيط خارج منه · T ترصيد · O رصيد بداية · D حركة عند المصبغة
// Y: to = sale بيع (who) · fac لمصنع تاني (tf) · src للمورّد (p) · me لعندي · oth غير هيك (why). R إله to بس إذا مو للمصبغة
// R مشترى: buy = من مين، وf = t = 0، فما بيدخل بحساب أي مصنع
// D: r إذن، c لون (0 بلا لون)، v = back خام طلع بلا صبغ · move لمصبغة تانية (dh، وبيصير إذن ناطر تشكيل هنيك) · fix جاهز للتصليح (back: يوم وصل)
// خام من كذا خيط: parts = [{t, kg}]، ومجموعهن = kg، وكل وزن بينزل من رصيد خيطه
const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const ago = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return iso(d); };

const byTime = (a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.id - b.id;
// خام إله وزنين: kg وزن المصنع، dw وزن المصبغة (بيضل فاضي إذا مو معروف)، uw = 1 إذا حساب المصنع على وزن المصبغة. التشكيل دايماً على وزن المصبغة إذا موجود
// yk: وزن الخيط المحسوب على المصنع إذا غير وزن الخام (متل برنامج حساباته)، والخام الحقيقي بيضل kg
const dyeKg = m => m.dw || m.kg, accKg = m => m.yk || (m.uw && m.dw ? m.dw : m.kg);
// الحساب بيبدا من يوم from برصيد بداية. اللي قبله (أو old بلا تاريخ) بيضل للعرض، وskip مو محسوب بقرار. التصبيغ والمصادر ما إلهن علاقة
let FROM = '';
const old = m => m.k !== 'O' && !!(m.d ? FROM && m.d < FROM : m.old), off = m => !!m.skip || old(m);
const partOf = (m, t) => {
  if (!m.parts) return m.t === t ? accKg(m) : null;
  const i = m.parts.findIndex(p => p.t === t); if (i < 0) return null; if (accKg(m) === m.kg) return m.parts[i].kg;
  const K = accKg(m), w = p => r2(p.kg * K / m.kg); // الفرق بيتوزّع على الخيوط بنفس النسبة، والأخير بياخد الباقي
  return i < m.parts.length - 1 ? w(m.parts[i]) : r2(K - m.parts.slice(0, -1).reduce((s, p) => s + w(p), 0));
};
const touches = (m, f, t) => m.k === 'D' || off(m) ? false : m.k === 'Y' ? m.t === t && (m.f === f || m.tf === f) : m.f === f && (m.k === 'T' ? m.lines.some(l => l.t === t) : partOf(m, t) !== null);

// حساب مصنع بنوع خيط واحد. الباقي = أول المدة + الخيط اللي راح − الخام اللي رجع، والهالك جوّاته لحد الترصيد
function account(db, f, t, list) {
  const a = { bal: 0, open: 0, sent: 0, raw: 0, out: 0, ret: 0, inn: 0, since: null, waste: 0, wraw: 0, known: false, lastSettle: null, after: {}, settle: {}, count: 0 };
  for (const m of (list || db.M).filter(m => touches(m, f, t)).sort(byTime)) {
    a.count++;
    if (m.k === 'S') { a.sent = r2(a.sent + partOf(m, t)); a.bal = r2(a.bal + partOf(m, t)); }
    else if (m.k === 'O') { a.open = r2(a.open + m.kg); a.bal = r2(a.bal + m.kg); } // رصيد بداية
    else if (m.k === 'R') { a.raw = r2(a.raw + partOf(m, t)); a.bal = r2(a.bal - partOf(m, t)); }
    else if (m.k === 'Y') { const k = m.f !== f ? 'inn' : m.to === 'src' ? 'ret' : 'out'; a[k] = r2(a[k] + m.kg); a.bal = r2(a.bal + (k === 'inn' ? m.kg : -m.kg)); } // مو خام ولا هالك
    else {
      const l = m.lines.find(l => l.t === t), was = a.bal, now = m.mode === 'mark' ? was : m.mode === 'zero' ? 0 : l.w, diff = r2(was - now);
      const s = a.settle[m.id] = { was, now, diff, waste: 0, pct: null, isWaste: false };
      if (m.mode !== 'mark') {
        if (diff === 0 || (diff > 0 && l.waste)) {
          s.isWaste = diff > 0; s.waste = diff; s.pct = a.raw > 0 ? diff / (a.raw + diff) * 100 : null;
          a.waste = r2(a.waste + diff); a.wraw = r2(a.wraw + a.raw); a.known = true;
        }
        a.bal = a.open = now; a.sent = a.raw = a.out = a.ret = a.inn = 0; a.since = m.d;
      }
      a.lastSettle = m;
    }
    a.after[m.id] = a.bal;
  }
  return a;
}
// الحساب متل ما كان قبل ترصيد معيّن
function before(db, f, t, d, id) { return account(db, f, t, db.M.filter(m => m.id !== id && byTime(m, { d, id }) < 0)); }
function sum(as) {
  const o = { bal: 0, open: 0, sent: 0, raw: 0, out: 0, ret: 0, inn: 0, waste: 0, wraw: 0, known: false };
  for (const a of as) { for (const k of ['bal', 'open', 'sent', 'raw', 'out', 'ret', 'inn', 'waste', 'wraw']) o[k] = r2(o[k] + a[k]); o.known = o.known || a.known; }
  o.pct = o.known && o.waste + o.wraw > 0 ? o.waste / (o.waste + o.wraw) * 100 : null;
  return o;
}
// بيكمّل خانة وحدة فاضية بس، ولا بيقسم الوزن من عنده
function split(kg, list) {
  const empty = list.filter(x => x.kg === null), got = r2(list.reduce((s, x) => s + (x.kg || 0), 0)), left = r2(kg - got);
  const fill = kg > 0 && empty.length === 1 && list.length > 1 && left > 0 ? empty[0].t : 0;
  const parts = list.map(x => ({ t: x.t, kg: x.t === fill ? left : x.kg || 0 }));
  return { parts, fill, left: fill ? 0 : left, empty: empty.length, ok: list.length > 1 && kg > 0 && parts.every(p => p.kg > 0) && (fill > 0 || left === 0) };
}
// بيان الحركة لخيط واحد: بمصنع واحد (f)، أو بكل المصانع (f = 0). آخر رصيد = الباقي بباقي الصفحة
function ledger(db, f, t) {
  const F = f ? [f] : db.F.map(x => x.id), ac = Object.fromEntries(F.map(x => [x, account(db, x, t)])); let bal = 0;
  return db.M.filter(m => F.some(x => touches(m, x, t))).sort(byTime).map(m => {
    const o = { m, t, op: 0, inn: 0, out: 0, adj: 0, mv: 0 };
    if (m.k === 'T') { const s = ac[m.f].settle[m.id]; o.adj = r2(s.now - s.was); } else if (m.k === 'R') o.out = partOf(m, t); else if (m.k === 'O') o.op = m.kg; else if (m.k !== 'Y') o.inn = m.kg;
    else if (m.tf && F.includes(m.f) && F.includes(m.tf)) o.mv = m.kg; else if (F.includes(m.f)) o.out = m.kg; else o.inn = m.kg;
    o.bal = bal = r2(bal + o.op + o.inn - o.out + o.adj); return o;
  });
}
function between(rows, from, to) {
  const l = rows.filter(x => (!from || x.m.d >= from) && (!to || x.m.d <= to)), open = from ? rows.filter(x => x.m.d < from).at(-1)?.bal || 0 : 0;
  return { rows: l, op: add(l, 'op'), open: r2(open + add(l, 'op')), inn: add(l, 'inn'), out: add(l, 'out'), adj: add(l, 'adj'), close: l.length ? l.at(-1).bal : open };
}
const typesOf = (db, f) => db.T.filter(t => db.M.some(m => touches(m, f, t.id)));
// مجموع الخيط الرايح حسب المصدر. المصدر ما بيقسم رصيد المصنع
function sources(db, f, t) {
  const o = {};
  for (const m of db.M) if (m.k === 'S' && (!f || (m.f === f && !off(m))) && (!t || m.t === t)) { const x = o[m.p || 0] ||= { p: m.p || 0, kg: 0, n: 0, c: 0, z: 0 }; x.kg = r2(x.kg + m.kg); x.n += m.n || 0; x.c++; if (!m.kg) x.z++; }
  return Object.values(o).sort((a, b) => b.kg - a.kg);
}
// الوصل مكرر إذا نفس الرقم ونفس المصدر. إذا المصدر مو معروف بواحد منهن منقول «ممكن»
function twins(db, m) {
  if (!m.doc) return null;
  const l = db.M.filter(x => x.k === 'S' && x.id !== m.id && x.doc === m.doc), same = l.find(x => (x.p || 0) === (m.p || 0)), maybe = l.find(x => !x.p || !m.p);
  return same ? { m: same, sure: true } : maybe ? { m: maybe, sure: false } : null;
}
// تثبيت الخيط عند المصدر: K = {id, p مصدر, t خيط, d, kg, close: {d, note}}. كل وصل بيحمل رقم تثبيته b
const openOf = (db, p, t) => db.K.filter(k => !k.close && k.p === p && k.t === t).sort(byTime)[0];
function link(db) { FROM = db.from || ''; // الوصل بيضل على تثبيته، واللي بلا تثبيت بينزل على أقدم واحد مفتوح لنفس المصدر والخيط
  for (const m of db.M) if (m.k === 'S' || (m.k === 'Y' && m.to === 'src')) { // والخيط اللي طلع للمورّد بينزاد على نفس التثبيت
    const k = m.b && db.K.find(k => k.id === m.b);
    if (!k || k.p !== (m.p || 0) || k.t !== m.t) { const o = m.p && !m.x && openOf(db, m.p, m.t); // x: وصل قديم من الملف ما بينزل على تثبيت جديد
      if (o) m.b = o.id; else delete m.b; }
  }
  return db;
}
function booking(db, k) {
  const slips = db.M.filter(m => m.k === 'S' && m.b === k.id).sort(byTime), drawn = r2(slips.reduce((s, m) => s + m.kg, 0)), backs = db.M.filter(m => m.k === 'Y' && m.b === k.id).sort(byTime), back = r2(backs.reduce((s, m) => s + m.kg, 0)), diff = r2(drawn - back - k.kg);
  return { k, slips, drawn, backs, back, n: slips.reduce((s, m) => s + (m.n || 0), 0), diff, left: k.close ? 0 : r2(-diff) };
}
// تحديد نوع خيط لخام لسا بلا نوع: بيتغيّر الجزء المجهول بس، والوزن بيضل متل ما هو
const unkPart = (db, m) => { const u = db.T.find(t => t.u)?.id; return m.k === 'R' && u ? partOf(m, u) : null; };
function setYarn(db, m, t) {
  const u = unkPart(db, m) !== null ? db.T.find(t => t.u).id : m.g; // المجهول، أو اللي نوعه تقدير (g)
  if (m.g && u === m.g) m.g = t;
  if (!m.parts) { if (m.t === u) m.t = t; return m; }
  const o = []; for (const p of m.parts) { const id = p.t === u ? t : p.t, x = o.find(x => x.t === id); if (x) x.kg = r2(x.kg + p.kg); else o.push({ t: id, kg: p.kg }); }
  if (o.length > 1) m.parts = o; else { delete m.parts; m.t = o[0].t; }
  return m;
}
// النمرة والاسم خانتين: النمرة متل ما هي بالملف، والاسم للعرض بس
const yarnName = t => [t.nm, t.no].filter(Boolean).join(' ');
const yarnOf = s => { const no = (s.match(/\d+\s*\/\s*\d+/) || [''])[0]; return { no: no.replace(/\s/g, ''), nm: s.replace(no, ' ').trim().replace(/\s+/g, ' ') }; };
const hits = (l, s) => { const q = plain(s); return q ? l.filter(x => !x.u && plain(x.n).includes(q)) : []; };
const exact = (l, s) => { const q = plain(s); return q ? l.find(x => plain(x.n) === q) || l.find(x => !x.u && [x.no, x.nm].some(y => y && plain(y) === q)) || l.find(x => x.x && x.x.no === undefined && plain(x.x.n) === q) : null; };
const plain = s => s.trim().replace(/\s+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
// الآلة الحاسبة: + − × ÷، والضرب والقسمة قبل. العملية الناقصة بالآخر ما بتنحسب
const total = s => {
  const p = String(s || '').replace(/[+\-*/.]+$/, '').split(/([+\-*/])/), a = [parseFloat(p[0]) || 0];
  for (let i = 1; i < p.length; i += 2) { const x = parseFloat(p[i + 1]) || 0; if (p[i] === '+') a.push(x); else if (p[i] === '-') a.push(-x); else if (p[i] === '*') a.push(a.pop() * x); else { const y = a.pop(); a.push(x ? y / x : 0); } }
  return Math.max(0, r2(a.reduce((x, y) => x + y, 0)));
};
/* ---------- التشكيل والمصبغة ----------
   Y = {id, r: رقم حركة الخام (الإذن), dh مصبغة, hf رقم الحافظة, rest, use, c: [{id, n لون, kg, m رقم رسالة, o أمر تشغيل, r: [{id, d, x إذن المصبغة, a خام رجع, k جاهز, n توب, s مستودع, q درجة تانية}]}]}
   التشكيل على الكيلو الكامل: 1,234.5 بتتشكّل 1,234، والخام الرايح بيضل محسوب بكسوره.
   الكسر (0.5) ما بيضيع: بيضل «رصيد كسور» عند نفس المصبغة، وبيبيّن لما ينفتح الإذن اللي بعده. use = كيلوات دخلت من هالرصيد بهالتشكيل.
   كيلو أو أكتر بلا لون: rest = left (باقي بدو تشكيل) أو diff (فرق وزن وخلص) أو frac (نزل برصيد الكسور)، وبلا جواب بتنسأل.
   وباقي لون وصل أغلبه ممكن ينزل برصيد الكسور كمان: c.fr = كيلوات طلعت من اللون للرصيد */
const whole = kg => Math.floor(kg + 1e-6);
// lim: من كم كيلو بنسأل. من كيلو لتحت الحد بتنحسب فرق وزن لحالها (rest = auto إذا انحفظت هيك، بلا جواب منه)
function spread(kg, sum, rest, use = 0, lim = 1, w = whole(kg)) { // w: الكيلو الكامل. بالدمج مجموع كل إذن لحاله، حتى كسورهن ما تصير كيلو
  if (rest === 'auto') rest = 'diff'; else if (!rest && lim > 1 && sum && w + use - sum < lim) rest = 'diff';
  if (!sum) return { left: kg, diff: 0, frac: 0, ask: false };
  const l = r2(w + use - sum), over = r2(sum - kg - use);
  if (l < 0) return { left: 0, diff: -over, frac: 0, ask: false };           // الألوان أكتر من الإذن
  const frac = r2(kg - w + (l < 1 || rest === 'frac' ? l : 0)); if (rest === 'frac' && l >= 1) return { left: 0, diff: 0, frac, ask: false };
  return l < 1 ? { left: 0, diff: 0, frac, ask: false } : { left: rest === 'diff' ? 0 : l, diff: rest === 'diff' ? l : 0, frac, ask: !rest };
}
const add = (l, k) => r2(l.reduce((s, x) => s + (x[k] || 0), 0));
// التسكير متل تطبيق المصابغ: على مجموع الإذن كله، ولون ما رجع منه شي بيخلّي الإذن مفتوح
const dye = (db, m) => dyeX(db, m, db.Y.find(y => y.r === m.id), db.M.filter(x => x.k === 'D' && x.r === m.id), dyeKg(m));
function dyeX(db, m, y, D, kg, w) {
  const out = D.filter(x => x.v !== 'fix'), g = c => add(out.filter(x => (x.c || 0) === c), 'kg'), base = Math.max(0, r2(kg - g(0)));
  const c = (y?.c || []).map(x => {
    const f = D.filter(z => z.v === 'fix' && !z.back && z.c === x.id), fix = add(f, 'kg'), gone = r2(g(x.id) + (x.fr || 0)), need = Math.max(0, r2(x.kg - gone)), a = add(x.r, 'a'), gk = add(x.r, 'k'), open = Math.max(0, r2(need - Math.max(a, gk))), done = x.r.length > 0 && open <= Math.max(30, need * .05);
    return { x, a, gk, k: r2(gk - fix), fix, gone, need, open, n: add(x.r, 'n') - add(f, 'n'), rem: done ? 0 : open, st: !x.r.length ? gone && !need ? 'gone' : 'wait' : done ? 'done' : 'part' };
  });
  const sum = add(c.map(c => c.x), 'kg'), has = c.length > 0, sp = has ? spread(base, sum, y.rest, y.use, db.lim, w) : { left: base, diff: 0, frac: 0, ask: false }, all = has && c.every(c => c.st === 'done' || c.st === 'gone');
  if (all && sp.ask) Object.assign(sp, { diff: sp.left, left: 0, ask: false }); // رجع كله قبل ما ينسأل: الفرق خلص
  sp.frac = r2(sp.frac + c.reduce((s, c) => s + (c.x.fr || 0), 0)); // باقي الألوان اللي نزل برصيد الكسور
  const a = add(c, 'a'), gk = add(c, 'gk'), fix = add(c, 'fix'), sent = has ? Math.max(0, r2(Math.min(sum + sp.left, base + (y.use || 0)) - add(c, 'gone'))) : base, wait = r2(add(c.filter(c => c.st === 'wait'), 'need') + (has ? sp.left : 0));
  const tot = Math.max(0, r2(sent - Math.max(a, gk)), Math.min(wait, sent)), done = has ? !sp.left && (all || (!wait && tot <= Math.max(30, sent * .02))) : !base;
  return { m, y, c, sum, ...sp, base, D, back: add(out.filter(x => x.v === 'back'), 'kg'), move: add(out.filter(x => x.v === 'move'), 'kg'), fix, a, k: add(c, 'k'), n: add(c, 'n'), sent, rem: !has ? base : done ? 0 : tot, st: done ? fix ? 'in' : 'done' : has ? 'in' : 'wait', pct: sent ? Math.min(100, a / sent * 100) : 0 };
}
// هالك المصبغة لإذن: خام وصل مقابل جاهزه (مع الدرجة التانية). سالب = زيادة. هاد غير هالك الخيط تبع الترصيد.
// الإذن الخالص على مجموعه كله متل التسكير. والخام بينكتب مرة وحدة مع أول وصول، فإذا الفرق أكبر من FAR بالمية منفوت لون لون، وبعدها وصول وصول،
// واللي فرقه لسا كبير (جاهزه ما كمل، أو خامه مكتوب بمحل تاني) بينذكر لحاله وما بينحسب
const FAR = 10;
function loss(p) {
  if (p.P && !p.m.J.j.s) { const L = p.P.map(loss), a = add(L, 'a'), k = add(L, 'k'), z = r2(a - k); return { a, k, z, pct: a ? z / a * 100 : null, miss: L.flatMap(x => x.miss) }; }
  const far = (a, k) => a <= 0 || Math.abs(a - k) > a * FAR / 100, miss = []; // c.cl: صاحب التطبيق قال احسبه متل ما هو
  let a = 0, k = 0;
  const S = p.c.filter(c => c.a || c.gk), A = add(S, 'a'), K = add(S, 'gk');
  if (p.st === 'done' && A > 0 && !far(A, K)) { a = A; k = K; }
  else for (const c of S) {
    if (!far(c.a, c.gk) || (c.x.cl && c.a > 0)) { a += c.a; k += c.gk; continue; }
    const G = []; for (const x of c.x.r.slice().sort(byTime)) { if (x.a || !G.length) G.push({ a: x.a || 0, k: 0 }); G.at(-1).k += x.k || 0; } // كل خام مع الجاهز اللي إجا بعده
    let m = 0; for (const g of G) if (far(g.a, g.k)) m += g.a - g.k; else { a += g.a; k += g.k; }
    if (r2(m)) miss.push({ n: c.x.n, id: c.x.id, a: c.a, k: c.gk, kg: r2(m) });
  }
  a = r2(a); const z = r2(a - k); return { a, k: r2(k), z, pct: a ? z / a * 100 : null, miss };
}
/* ليش الهالك فوق HI بالمية، ووين: من الأرقام المكتوبة بس. at = الألوان اللي عليها الهالك وسبب كل واحد إذا مبيّن، even = موزّع على الكل.
   السبب احتمال من الأرقام مو حكم، واللي ما إله تفسير بيرجع بلا سبب وما بينخترع */
const HI = 2;
function lossWhy(p) {
  const ls = loss(p); if (ls.pct === null || ls.pct <= HI) return null;
  const miss = new Set(ls.miss.map(x => x.id)), C = p.c.filter(c => c.a > 0 && c.gk > 0 && !miss.has(c.x.id)).map(c => ({ c, id: c.x.id, n: c.x.n, z: r2(c.a - c.gk), pct: (c.a - c.gk) / c.a * 100 })), up = C.filter(x => x.z > 0).sort((a, b) => b.z - a.z);
  const at = up.filter(x => x.pct > HI), gain = C.filter(x => x.z < 0).sort((a, b) => a.z - b.z)[0];
  for (const x of at) {
    const c = x.c, w = x.why = [], avg = c.n ? c.gk / c.n : 0, m = avg ? Math.round(x.z / avg) : 0, over = r2(c.a - c.x.kg), R = c.x.r.slice().sort(byTime), G = [];
    for (const r of R) { if (r.a || !G.length) G.push({ r, a: r.a || 0, k: 0 }); G.at(-1).k += r.k || 0; }
    const none = R.filter(r => r.a > 0 && !r.k); if (none.length) w.push({ t: 'none', r: none[0] });
    if (G.length > 1) { const g = G.map(g => ({ r: g.r, z: r2(g.a - g.k) })).sort((a, b) => b.z - a.z)[0]; if (g.z >= x.z * .6) x.r = g; }
    if (over >= 1 && over >= x.z * .4) w.push({ t: 'over', kg: over, was: c.x.kg, a: c.a });
    if ((m === 1 || m === 2) && Math.abs(x.z - m * avg) <= avg * .15) w.push({ t: 'roll', m, avg: r2(avg) });
    if (gain && -gain.z >= x.z * .4) w.push({ t: 'swap', n: gain.n, kg: -gain.z });
  }
  return { z: ls.z, pct: ls.pct, at, even: at.length > 1 && at.length === C.length };
}
/* تصحيح الجاهز من صاحب التطبيق، بالتطبيق بس: الوصول بييجي من الإكسل (السكنر بيكتبه)، والتصحيح بيضل لحاله على اللون.
   c.re = {بصمة الوصول الأصلي: {a, k, n، أو x: 1 مو محسوب}}، وc.rx = [{id, d, x, a, k, n, note}] وصول ناقص انضاف بالإيد.
   إذا تغيّر الأصل بالإكسل تصحيحه بيوقف، وإذا انكتب الوصول الناقص هنيك (نفس الوزن) المضاف بيختفي، فما في شي بينحسب مرتين */
const rkey = r => [r.d || '', r.x || '', r.a || 0, r.k || 0].join('|');
const bareR = c => (c.r || []).filter(r => !r.hd).map(r => r.o || r);
function lay(c) {
  const B = bareR(c); if (!c.re && !c.rx) { c.r = B; return c; } const used = new Set();
  const keep = (c.rx || []).filter(x => { const i = B.findIndex((r, i) => !used.has(i) && x.k > 0 && Math.abs((r.k || 0) - x.k) <= .5 && Math.abs((r.a || 0) - (x.a || 0)) <= Math.max(.5, x.a ? 0 : 1e9)); if (i < 0) return true; used.add(i); return false; });
  c.r = B.map(r => { const e = c.re?.[rkey(r)]; return !e ? r : { ...r, ...(e.x ? { a: 0, k: 0, n: 0, off: 1 } : { a: e.a, k: e.k, n: e.n }), ...(e.note ? { note: e.note } : {}), o: r }; }).concat(keep.map(x => ({ ...x, hd: 1 })));
  return c;
}
const layAll = db => { for (const y of db.Y) for (const c of y.c) if (c.re || c.rx) lay(c); return db; };
// مجموع كذا إذن: الهالك لحاله، والزيادة لحالها، والصافي بيناتهن
function losses(l) {
  const L = l.map(loss), C = L.filter(x => x.pct !== null), up = C.filter(x => x.z > 0), dn = C.filter(x => x.z < 0), a = add(C, 'a'), z = add(C, 'z');
  return { n: C.length, a, up: add(up, 'z'), nu: up.length, dn: r2(-add(dn, 'z')), nd: dn.length, z, pct: a ? z / a * 100 : null, miss: L.filter(x => x.miss.length).length };
}
const isPermit = m => (m.k === 'R' && !m.z && !m.to) || (m.k === 'D' && m.v === 'move'); // z: إذن قديم، تصبيغه مو معروض
const permits = db => { const seen = new Set(), o = []; for (const m of db.M) if (isPermit(m) && !seen.has(m.id)) { const G = joint(db, m.id); if (G) for (const x of G.l) seen.add(x.id); o.push(G ? joined(db, G) : dye(db, m)); } return o; };
/* الدمج: db.J = [{k: R إذن أو S وصل، m: [أرقام الحركات]، s: 1 إذا تشكّلوا سوا، rest}]. بيبيّنوا واحد بالتطبيق، وكل حركة وتشكيلها بيضلوا مسجّلين لحالهن متل ما هنن.
   إذا تغيّرت مصبغة واحد منهن أو نوعه أو انحذف، الدمج بيوقف لحاله */
const dhOf = (db, m) => db.Y.find(y => y.r === m.id)?.dh || m.dh || 0, rawOf = m => m.w ? 'w' + m.w : m.buy ? 'b' : (m.parts || [m]).map(p => p.t).join('+');
const canJoin = (db, a, b) => a.k === b.k && a.id !== b.id && (a.k === 'R' ? isPermit(a) && isPermit(b) && !!dhOf(db, a) && dhOf(db, a) === dhOf(db, b) && rawOf(a) === rawOf(b) : a.k === 'S' && (a.p || 0) === (b.p || 0) && a.f === b.f && a.t === b.t && !!off(a) === !!off(b) && a.kg > 0 && b.kg > 0);
function joint(db, id) {
  const j = db.J?.length && db.J.find(j => j.m.includes(id)); if (!j) return null;
  const l = j.m.map(i => db.M.find(m => m.id === i)).filter(Boolean).sort(byTime); return l.length > 1 && l.slice(1).every(m => canJoin(db, l[0], m)) ? { j, l } : null;
}
const uniq = l => [...new Set(l.filter(Boolean))];
// الحركة المدموجة للعرض بس، وما بتنحفظ
function joinM(G) {
  const l = G.l, m = { ...l[0], J: G, doc: l.map(x => x.doc || 'بلا رقم').join('+'), kg: add(l, 'kg'), n: l.reduce((s, x) => s + (x.n || 0), 0) }; for (const k of ['kx', 'nx', 'dx', 'dw', 'uw', 'yk', 'tno', 'fb', 'by', 'bn']) delete m[k];
  for (const [k, c] of [['note', '، '], ['hf', ' + '], ['fd', ' + '], ['mc', ' + ']]) { const v = uniq(l.map(x => x[k])).join(c); if (v) m[k] = v; else delete m[k]; }
  if (l[0].k === 'R' && l.some(x => x.dw)) m.dw = r2(l.reduce((s, x) => s + dyeKg(x), 0)); return m;
}
function joined(db, G) {
  const P = G.l.map(m => dye(db, m)), Y = P.map(p => p.y).filter(Boolean), m = joinM(G), w = P.reduce((s, p) => s + whole(p.base), 0), j = G.j; let p;
  const y = Y.length ? { ...Y[0], c: Y.flatMap(y => y.c), use: add(Y, 'use'), note: uniq(Y.map(y => y.note)).join('، '), rest: j.s ? j.rest : '' } : undefined, D = P.flatMap(p => p.D);
  if (j.s && y) p = dyeX(db, m, y, D, r2(G.l.reduce((s, x) => s + dyeKg(x), 0)), w);
  else { // كل واحد متشكّل لحاله: المجموع هو مجموعهن بالظبط
    p = { m, y, c: P.flatMap(p => p.c), D }; for (const k of ['sum', 'left', 'diff', 'frac', 'base', 'back', 'move', 'fix', 'a', 'k', 'n', 'sent', 'rem']) p[k] = add(P, k);
    const q = P.find(p => p.ask); if (q) { p.askKg = q.left; p.askId = q.m.id; } p.ask = !!q; p.st = P.every(p => p.st === 'done') ? 'done' : P.every(p => p.st === 'wait') ? 'wait' : 'in'; p.pct = p.sent ? Math.min(100, p.a / p.sent * 100) : 0;
  }
  p.P = P; p.w = w; for (const c of p.c) c.at = G.l.find(m => db.Y.find(y => y.r === m.id)?.c.includes(c.x)); return p;
}
// وين بينحط اللون الجديد: أول إذن باقي فيه نص وزنه أو أكتر، وإلا اللي باقي فيه أكتر. واللون ما بينقسم على إذنين، لأن رقم الرسالة بالإكسل بمكان واحد
function place(P, list) { // list = [{kg، at: إذنه إذا مسجّل أو مختار}]
  const rem = new Map(P.map(p => [p.m.id, whole(p.base)])), o = list.map(x => x.at || 0), put = (i, id) => { o[i] = id; rem.set(id, rem.get(id) - list[i].kg); };
  o.forEach((id, i) => id && put(i, id)); o.forEach((id, i) => { if (!id) put(i, (P.find(p => rem.get(p.m.id) > 0 && rem.get(p.m.id) >= list[i].kg / 2) || P.slice().sort((a, b) => rem.get(b.m.id) - rem.get(a.m.id))[0]).m.id); }); return o;
}
// رصيد الكسور عند المصبغة من باقي الأذونات (بلا الإذن المفتوح)
const carry = (db, dh, no) => r2(permits(db).filter(p => p.y && p.y.dh === dh && p.m.id !== no).reduce((s, p) => s + p.frac - (p.y.use || 0), 0) - (db.Z || []).filter(z => z.dh === dh).reduce((s, z) => s + z.kg, 0)); // Z: تصفير الرصيد {id, dh, d, kg}
// لون واحد بلا وزن بياخد الباقي لحاله، بالكيلو الكامل
function shape(kg, list, use = 0, w = whole(kg)) {
  const empty = list.filter(x => !x.kg && !x.has), got = r2(list.reduce((s, x) => s + (x.kg || 0), 0)), l = r2(w + use - got), fill = empty.length === 1 && l > 0 ? list.indexOf(empty[0]) : -1;
  const ws = list.map((x, i) => i === fill ? l : x.kg || 0);
  return { ws, fill, got, left: l, sum: r2(got + (fill >= 0 ? l : 0)), empty: fill >= 0 ? 0 : empty.length };
}
if (typeof module !== 'undefined') module.exports = { r2, iso, ago, sources, twins, openOf, link, booking, unkPart, setYarn, yarnName, yarnOf, hits, exact, account, before, sum, typesOf, plain, total, byTime, partOf, split, whole, spread, dye, permits, carry, shape, ledger, between, loss, losses, isPermit, dyeKg, accKg, off, old, canJoin, lossWhy, HI, lay, layAll, bareR, rkey, joint, joined, joinM, place };

/* الربط بالإكسل: بين التطبيق وoutbox.js / figures.js. بلا ربط ما بيعمل شي، والتطبيق بيضل تجربة بأرقام مخترعة.
   رابط الممر واسم صاحب الموبايل ومفتاحه بذاكرة هالموبايل بس، ومو مكتوبين بالكود. كلمة السر بيفحصها السيرفر، والأرقام بتوصل مقفولة وبتنفك هون. */
window.LINK = (() => {
  const KEY = 'jotex-factory-link', URL_OK = /^https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/, EVERY = 20e3, BASE = 1e6;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let dead = false; // بعد «مسح كل شيء» ما بينكتب شي على الموبايل
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  const store = { getItem: k => localStorage.getItem(k), setItem: (k, v) => { if (!dead) localStorage.setItem(k, v); }, removeItem: k => localStorage.removeItem(k) };
  const put = o => store.setItem(KEY, JSON.stringify(o));
  let c = read(), box = null, word = '', app = null, sig = '', copyErr = '', shown = 0, busy = false, dirty = 0;
  const phone = () => { const u = navigator.userAgent, a = /Android[^;)]*;\s*([^;)]+)/.exec(u); return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : a ? a[1].replace(/ Build.*/, '').trim().slice(0, 40) : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : ''; };
  const newKey = () => 'p' + [...crypto.getRandomValues(new Uint8Array(23))].map(x => (x % 36).toString(36)).join('');

  async function wipe() { // المسح: كل شي حطّه التطبيق على هالموبايل
    dead = true; try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
    try { for (const k of await caches.keys()) await caches.delete(k); } catch (e) {}
    try { for (const d of await indexedDB.databases()) indexedDB.deleteDatabase(d.name); } catch (e) {}
  }
  /* الأسماء والنمر: بالتسجيل بيضل n وno متل ما هنن بالإكسل، وs = كيف بيبيّنوا هون. فتغيير الاسم ما بيغيّر ولا سطر بالإكسل.
     بالصفحة العكس: n وno اللي بيبيّنوا، وx اللي بالإكسل. الألوان: cn = {الاسم بالإكسل: الاسم هون} */
  const NM = ['T', 'F', 'P', 'H'], canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
  let src0 = new Map();
  function show(db, src) {
    src0 = new Map(); for (const k of NM) for (const x of src[k] || []) src0.set(k + x.id, x); for (const y of src.Y || []) src0.set('Y' + y.id, y);
    for (const k of NM) for (const x of db[k] || []) if (x.s) { x.x = k === 'T' ? { n: x.n, no: x.no || '', nm: x.nm || '' } : { n: x.n }; Object.assign(x, x.s); delete x.s; }
    const cn = db.cn || {}, d = n => cn[n] || n; if (Object.keys(cn).length) { for (const y of db.Y) for (const c of y.c) c.n = d(c.n); db.C = db.C.map(d); if (db.CX) db.CX = db.CX.map(d); }
  }
  // تصحيحات الجاهز بتنحط فوق اللي من الإكسل بالعرض بس (logic.js: lay)، وبالتسجيل بيضل الأصل ومعه التصحيح لحاله
  const bareY = y => y.c.some(c => c.re || c.rx || c.r?.some(r => r.o || r.hd)) ? { ...y, c: y.c.map(c => ({ ...c, r: bareR(c) })) } : y;
  function hide(o) { // اللي ما تغيّر بيرجع هو نفسه حرف بحرف، حتى ما ينبعت شي ما صار
    const was = (k, x) => { const a = src0.get(k + x.id); return a && canon(a) === canon(x) ? a : x; };
    for (const k of NM) o[k] = (o[k] || []).map(x => { if (!x.x) return was(k, x); const { x: e, ...y } = x, s = { n: y.n }; if (k === 'T') { s.no = y.no || ''; s.nm = y.nm || ''; if (y.mu) s.mu = 1; delete y.mu; } return was(k, { ...y, ...e, s }); });
    const back = new Map(Object.entries(o.cn || {}).map(([a, b]) => [b, a])), e = n => back.get(n) || n; if (back.size) { o.C = o.C.map(e); if (o.CX) o.CX = o.CX.map(e); }
    o.Y = o.Y.map(bareY).map(y => was('Y', back.size ? { ...y, c: y.c.map(c => ({ ...c, n: e(c.n) })) } : y)); return o;
  }
  // الإكسل ما بيعرف غير النمرة، ونفس النمرة ممكن تكون لخيطين. الوصل اللي نمرته ما تغيّرت بالإكسل بيضل على خيطه
  function build(c, over) {
    const r = Figures.build(c, over), all = { ...c.rec, ...over }, no = m => nm(m.tno) || (t => t ? nm(t.no || t.nm || t.n) : '')(r.db.T.find(t => t.id === m.t));
    for (const m of r.db.M) { if (m.k !== 'S' || !all['NM_' + m.id]) continue; const o = JSON.parse(all['NM_' + m.id]); if (o.t === m.t && nm(o.tno) === nm(m.tno)) continue; if (no(o) !== no(m) || !r.db.T.some(t => t.id === o.t)) continue; m.t = o.t; if (o.tno) m.tno = o.tno; else delete m.tno; }
    r.db.T = r.db.T.filter(t => t.id < 9e8 || all['NT_' + t.id] || r.db.M.some(m => m.t === t.id) || (r.db.K || []).some(k => k.t === t.id)); return r;
  }
  const make = pin => Outbox.create({ store, url: c.url, key: c.key, who: c.who, ph: phone(), pin, figs: { ...Figures, build }, wipe });
  const gone = () => { location.hash = ''; location.reload(); };

  /* ---------- الدخول (gate.js) ---------- */
  // true بيفتح، أو سبب من WHY. أول مرة لازم نت وسماح ونسخة، وبعدها بيفتح من نسخة الموبايل ولو بلا نت
  async function enter(pin, started) {
    if (started && box && pin === word) return true;
    const b = make(pin); let f = null, other = false;
    try { f = await b.cached(); } catch (e) { if (e.message !== 'pin') throw e; other = true; }
    if (!f) {
      await b.send(); if (b.data.err === 'wipe') { gone(); return 'busy'; } if (b.data.err) return b.data.err === 'pin' || (other && b.data.err === 'net') ? 'bad' : b.data.err;
      try { f = await b.figures(true); } catch (e) { if (e.message !== 'pin') throw e; return 'relock'; }
      if (!f) return b.data.err || 'empty';
    }
    box = b; word = pin; shown = f.at || 0; lost = new Set(f.gone); late = new Set(f.due); copyErr = ''; if (started) app?.adopt({ db: f.db, src: clone(f.db) }); else window.REAL = f.db; return true;
  }
  const WHY = {
    wait: 'انبعت الطلب. أول ما ينسمح لهالموبايل بتنفتح لحالها.', stop: 'هالموبايل موقوف. صاحب التطبيق بيرجع يسمح له.', empty: 'اللابتوب لسا ما بعت الأرقام. شغّله، وبتنفتح لحالها.', relock: 'كلمة المرور تغيّرت، واللابتوب لسا ما قفل الأرقام فيها. شغّله، وبتنفتح لحالها.',
    setpass: 'كلمة السر لسا مو مكتوبة بالممر.', locked: 'محاولات كتير. جرّب بعد 5 دقايق.', busy: 'الممر مشغول. جرّب كمان مرة.', who: 'اكتب اسم صاحب الموبايل من «غيّر الربط».'
  }, AGAIN = ['wait', 'empty', 'relock'];
  // قبل البصمة: لازم ينمسح؟ بلا نت أو بنت بطيء بيكمّل، والجواب إذا تأخر بيمسح وقت ما يوصل
  const check = () => Promise.race([make('').check().then(r => { if (r === 'wipe') { gone(); return new Promise(() => {}); } }), new Promise(f => setTimeout(f, 3e3))]);

  /* ---------- أول ربط ---------- */
  async function save(url, who) {
    url = url.trim().replace(/[?#].*$/, ''); who = who.trim().replace(/\s+/g, ' '); if (!URL_OK.test(url)) return 'الرابط مو هو. لازم يبدا بـ script.google.com وينتهي بـ exec'; if (!who) return 'اكتب اسم صاحب الموبايل';
    let r; try { r = await (await fetch(url)).json(); } catch (e) { return 'ما ردّ الرابط. شوف النت، وإنو الرابط كامل'; }
    if (r?.app !== 'jotex-factory') return 'هاد الرابط مو لممر التصنيع'; if (!r.ready) return WHY.setpass;
    const n = { ...(c || { key: newKey() }), url, who }; put(n); c = n; return '';
  }

  /* ---------- الحفظ والنسخة ---------- */
  const clone = x => JSON.parse(JSON.stringify(x));
  const me = () => { const m = box?.me(); return m ? { ...m, n: Math.round(m.base / BASE) } : { own: 0, rec: 0, who: c?.who || '', n: 0, base: 0 }; };
  const mine = id => { const b = me().base; return !!b && id >= b && id < b + BASE; };
  let auto = new Map(), miss = [], lost = new Set(), late = new Set(); // lost: مسجّل بالتطبيق وما لقاه اللابتوب بالإكسل. late: وزنه بالإكسل لسا قبل النقص
  // أرقام التسجيل لازم تضل من مليون هالموبايل، والتثبيت اللي بيحطه التطبيق لحاله على وصل من الإكسل مو تعديل منه
  function prep(db, src, next) {
    const m0 = new Map(src.M.map(m => [m.id, m])); auto = new Map(); for (const m of db.M) { const o = m0.get(m.id); if (o && o.b !== m.b) auto.set(m.id, o); }
    miss = ['CX', 'U', 'W', 'J'].filter(k => !(k in src)); show(db, src);
    const l = ['M', 'Y', 'K', 'Z', 'W', 'F', 'T', 'P', 'H'].flatMap(k => (db[k] || []).map(x => x.id)).concat(db.Y.flatMap(y => y.c.map(x => x.id))).filter(mine);
    db.next = Math.max(me().base, ...l.map(x => x + 1), mine(next) ? next : 0, mine(c.nx) ? c.nx : 0);
  }
  const bare = ({ b, ...m }) => JSON.stringify(m);
  const clean = db => { const o = { ...db, M: db.M.map(m => { const s = auto.get(m.id); return s && bare(s) === bare(m) ? s : m; }) }; if (miss.includes('CX') && !o.CX?.length) delete o.CX; if (miss.includes('W') && !o.W?.length) delete o.W; if (miss.includes('J') && !o.J?.length) delete o.J; if (miss.includes('U')) delete o.U; return hide(o); };
  function rec(db) {
    if (!box || !me().rec) return; if (db.next !== c.nx && mine(db.next)) { c.nx = db.next; put(c); }
    if (box.record(clean(db))) { clearTimeout(dirty); dirty = setTimeout(sync, 400); }
  }
  const look = () => JSON.stringify([box.data.err, copyErr, box.data.q.map(x => [x.k, x.bad]), box.data.pend, box.me(), shown, Math.floor((Date.now() - (box.data.lap || 0)) / 36e5)]);
  async function sync() {
    if (Date.now() - cdTry > 36e5) codesNow(); if (busy || !box || !app || dead) return; busy = true; const b = box;
    try {
      const ok = await b.send(); if (b.data.err === 'wipe') return gone(); if (b !== box) return;
      if (b.data.err === 'pin') { word = ''; return api.relock('كلمة المرور تغيّرت. اكتب الجديدة'); }
      if (ok && !app.busy()) { try { const f = await b.figures(); if (b.data.err === 'wipe') return gone(); copyErr = ''; if (f && b === box) { shown = f.at || 0; lost = new Set(f.gone); late = new Set(f.due); app.adopt({ db: f.db, src: clone(f.db) }); sig = look(); } } catch (e) { copyErr = e.message === 'pin' ? 'relock' : ''; } }
      if (look() !== sig) { if (!app.busy()) sig = look(); app.draw(); }
    } finally { busy = false; }
  }
  function run(a) {
    app = a; sig = look(); codesNow(() => app.draw()); setInterval(() => { if (!document.hidden && !api.locked()) sync(); }, EVERY); addEventListener('online', sync);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !api.locked()) sync(); }); sync();
  }

  /* ---------- شيت الأكواد: نفس الورقة المنشورة اللي بيقراها السكنر (كود، لون)، قراءة بس ---------- */
  const CK = 'jotex-factory-codes', CU = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQVWkApTY8dytMKHy7aIlmfnnX7NINAV3ZTJBk6qX-dA2mBB3-v0A9Z4Tq4vdq6kOTjGtNZlSruDNuJ/pub?gid=0&single=true&output=csv';
  let cd = (() => { try { const x = JSON.parse(localStorage.getItem(CK)); return Array.isArray(x?.l) ? x : null; } catch (e) { return null; } })() || { t: 0, l: [] }, cdTry = 0, cdErr = false;
  const csv = t => { const R = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f); R.push(r); r = []; f = ''; } else if (c !== '\r') f += c; } if (f || r.length) { r.push(f); R.push(r); } return R; };
  const dig = s => String(s || '').trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  async function codesNow(done) {
    cdTry = Date.now(); try { const r = await fetch(CU, { cache: 'no-store' }); if (!r.ok) throw 0; const l = csv(await r.text()).map(r => [dig(r[0]), String(r[1] || '').replace(/\s+/g, ' ').trim()]).filter(r => /^\d{1,8}$/.test(r[0]) && r[1]).map(r => r[1] + ' ' + +r[0]); if (!l.length) throw 0; cd = { t: Date.now(), l }; cdErr = false; store.setItem(CK, JSON.stringify(cd)); } catch (e) { cdErr = true; } done?.();
  }
  const codesT = () => cd.l.length ? `<bdi>${cd.l.length}</bdi> كود، آخر تحديث ${at(cd.t)}${cdErr ? '. هلق ما قدرت أقراه' : ''}` : cdErr ? 'ما قدرت أقراه هلق. الألوان القديمة موجودة' : 'لسا ما انقرا';
  /* ---------- وين وصلت كل تسجيلة ---------- */
  // وقت التسجيلة مكتوب برقمها. ليش لسا ناطرة: اللابتوب مطفي، أو شغّال وما كتب
  const born = x => Math.min(...(x.ids || [x.id]).map(i => parseInt(String(i).split('-').at(-2), 36) || Date.now())), MIN = 6e4;
  const slow = k => { const p = box.data.pend.find(x => x.k === k && !x.msg); if (!p || Date.now() - born(p) < 10 * MIN) return ''; const l = box.data.lap; return !l || Date.now() - l > 10 * MIN ? `اللابتوب ما عم يرد${l ? `، آخر مرة ${at(l).replace(/<[^>]+>/g, '')}` : ''}. بتنكتب لحالها أول ما يشتغل ويكون في نت` : 'اللابتوب شغّال بس لسا ما كتبها. شوف إذا ملف الإكسل مفتوح أو عم يترفع، والسبب مكتوب بشباك البرنامج هنيك'; };
  const LOST = 'مو موجودة بالإكسل. يا سطرها انحذف أو تغيّر هنيك بالإيد، يا انتركت بلا كتابة من شباك البرنامج';
  const LATE = 'الوزن بالإكسل لسا قبل ما طلع منه الخام. إذا ضل هيك، افتح الإذن واحفظه من جديد', lostT = k => lost.has(k) ? LOST : LATE;
  const gone1 = (k, m) => (lost.has(k) || late.has(k)) && m.by !== undefined && !box.data.q.some(x => x.k === k) && !box.data.pend.some(x => x.k === k);
  // كل شي ما انكتب، ومعه سببه: اللي وقف أول، وبعده اللي مو موجود، وبعده اللي ناطر من زمان
  function alerts(db) {
    if (!box) return []; const o = [], had = new Set(), put = (k, t) => { const id = +k.replace(/^N?[A-Z]_?/, ''), m = db.M.find(m => m.id === id); if (had.has(k)) return; had.add(k); o.push({ k, id: m ? id : 0, n: nmOf(db, k), t }); };
    for (const x of [...box.data.q.filter(x => x.bad), ...box.data.pend.filter(x => x.msg)]) put(x.k, box.state(x.k).hold || x.msg);
    for (const m of db.M) { const k = xl(db, m); if (k && gone1(k, m)) put(k, lostT(k)); } for (const x of box.data.pend) if (/^[SR]/.test(x.k)) { const t = slow(x.k); if (t) put(x.k, t); }
    return o;
  }
  const xl = (db, m) => m.k === 'D' ? m.v === 'fix' ? '' : (r => r && (m.v === 'move' && xl(db, r) ? 'R' + m.id : xl(db, r)))(db.M.find(x => x.id === m.r)) || '' : m.k === 'S' ? 'S' + m.id : m.k === 'R' && !m.to && !m.buy && ((db.Y.find(y => y.r === m.id) || {}).dh || m.dh) ? 'R' + m.id : '';
  function state(db, m) {
    const k = xl(db, m), s = box.state(k || 'NM_' + m.id); if (s.hold) return { t: `وقفت، ما انكتبت: ${s.hold}`, bad: 1 };
    if (s === 'phone') return { t: 'لسا على الموبايل' }; if (k && s === 'way') return { t: slow(k) || 'ناطرة اللابتوب', bad: !!slow(k) }; if (k && gone1(k, m)) return { t: lostT(k), bad: 1 }; if (m.by === undefined) return null;
    return { t: k ? 'انكتبت بالإكسل' : m.k === 'R' && !m.to && !m.buy ? 'بالتطبيق بس، لحد ما تختار المصبغة' : 'بالتطبيق بس' };
  }
  const D = box => box.data, uniq = l => new Set(l.filter(x => !x.k.startsWith('NX_')).map(x => x.k.startsWith('NY_') && x.now ? String(JSON.parse(x.now).r) : x.k.replace(/^N?[A-Z]_?/, ''))).size;
  const cnt = n => n === 1 ? 'تسجيلة وحدة' : n === 2 ? 'تسجيلتين' : `<bdi>${n}</bdi> ${n < 11 ? 'تسجيلات' : 'تسجيلة'}`;
  const at = t => { const d = new Date(t), n = new Date(); return `${d.toDateString() === n.toDateString() ? '' : `${d.getDate()}/${d.getMonth() + 1} `}<bdi>${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}</bdi> ${d.getHours() < 12 ? 'الصبح' : 'المسا'}`; };
  const ERR = { net: 'ما في نت. اللي بتسجّله محفوظ على الموبايل', wait: 'هالموبايل ناطر السماح', stop: 'هالموبايل موقوف', view: 'هالموبايل بيشوف بس', locked: 'الممر مسكّر 5 دقايق من كتر المحاولات', relock: 'ناطرين اللابتوب يقفل الأرقام بكلمة المرور الجديدة' };
  function now() {
    const d = D(box), held = [...d.q.filter(x => x.bad), ...d.pend.filter(x => x.msg)], q = uniq(d.q), w = uniq(d.pend.filter(x => x.k[0] !== 'N' && x.k[0] !== 'K')), e = d.err || copyErr;
    const t = held.length ? `${cnt(uniq(held))} ما انكتبت بالإكسل` : e ? ERR[e] || 'الممر ما عم يرد. اللي بتسجّله محفوظ على الموبايل' : q ? `${cnt(q)} لسا على الموبايل` : w ? `${cnt(w)} ناطرة اللابتوب` : 'ما في شي ناطر الإكسل';
    return { t, bad: held.length || (e && e !== 'net'), s: [shown && `آخر تحديث ${at(shown)}`, d.lap && Date.now() - d.lap > 36e5 && `اللابتوب آخر مرة ${at(d.lap)}`, (held.length || e) && q && `${cnt(q)} لسا على الموبايل`].filter(Boolean).join(' · ') };
  }
  const bar = () => { const n = now(); return `<button class="grp mv lkb" data-a="xl"><span><b${n.bad ? ' class="neg"' : ''}>${n.t}</b><small>${n.s}</small></span><span class="go">شوف</span></button>`; };
  const nmOf = (db, k) => { const id = +k.replace(/^\D+/, ''), m = db.M.find(m => m.id === id); if (!m) return k[0] === 'K' ? 'تثبيت' : 'تسجيلة محذوفة'; const f = db.F.find(f => f.id === m.f)?.n || (m.buy ? `مشترى من ${m.buy}` : ''); return `${m.k === 'S' ? 'وصل' : m.k === 'R' ? 'إذن' : 'حركة'} ${m.doc || 'بلا رقم'}${f ? `، ${f}` : ''}`; };
  function xlForm(db) {
    const d = D(box), n = now(), l = new Map(); for (const x of [...d.q, ...d.pend]) if (/^[SR]/.test(x.k) || x.bad || x.msg) { const s = box.state(x.k); l.set(x.k, s === 'way' && slow(x.k) ? { hold: slow(x.k) } : s); } for (const x of alerts(db)) if (!l.has(x.k)) l.set(x.k, { hold: x.t });
    return { title: 'الربط بالإكسل', nofoot: 1, body: `<p class="lead" style="margin-top:6px">${n.t}</p><p class="sub">${n.s}</p>
${l.size ? `<div class="grp" style="margin-top:14px">${[...l].map(([k, s]) => `<div class="mv"><span><b>${esc(nmOf(db, k))}</b><small class="xs${s.hold ? ' b' : ''}">${s.hold ? esc(s.hold) : s === 'phone' ? 'لسا على الموبايل' : 'ناطرة اللابتوب'}</small></span></div>`).join('')}</div>` : ''}
<div class="sec"><h2>بينكتب بالإكسل</h2></div><p class="sub">الخيط الداخل، والخام الخارج من المصانع للمصبغة، وتشكيله. وتعديلهن وحذفهن كمان. الجاهز بيضل من السكنر.</p>
<div class="sec"><h2>بيضل بالتطبيق بس</h2></div><p class="sub">الخام المشترى، الخيط الخارج، الخام اللي ما راح لمصبغة، النقل بين المصابغ والتصليح، الترصيد، الكسور، الملاحظات، ومين سجّل. والتثبيت بيعدّل الباقي بالإكسل بس.</p><p class="sub" style="margin-top:8px">ما بيضيعوا: بينحفظوا، وبيبيّنوا على باقي الموبايلات المسموحة.</p>
<button class="lnk" data-a="link">غيّر رابط الممر</button>` };
  }
  // بالإعدادات: صف الربط
  const row = () => `<div class="fd"><span class="lb">الإكسل</span><div class="grp"><button class="mv" data-a="${c ? 'xl' : 'link'}"><span><b>${c ? 'هالموبايل مربوط' : 'اربط هالموبايل بالإكسل'}</b><small>${c ? esc(c.who) : 'هلق اللي بتسجّله ما بينكتب بالإكسل'}</small></span><span class="go">${c ? 'شوف' : 'اربط'}</span></button></div></div>`;

  /* ---------- إخواتي: لصاحب التطبيق بس، والسيرفر بيفحص ---------- */
  const PE = { owner: 'هاي لصاحب التطبيق بس.', self: 'موبايلك إنت ما بيتغيّر من هون.', sheet: 'هاد صاحب تطبيق كمان. بيتغيّر من ورقة «الموبايلات» بس.', none: 'ما لقيت هالموبايل.', net: 'ما في اتصال. جرّب كمان مرة.' };
  async function phones(F, paint, a) {
    if (a?.k === 'ask') { F.ask = +a.id === F.ask ? 0 : +a.id; return paint(); } if (F.wait) return; F.wait = 1; F.e = ''; paint(); let r;
    try { r = a ? await box.phone(+a.id, a.k === 'rec' ? { rec: +a.v } : { st: a.v }) : await box.phones(); } catch (e) { r = { ok: false, error: 'net' }; }
    F.wait = 0; F.ask = 0; if (r.ok) F.l = r.phones; else F.e = PE[r.error] || 'ما زبطت. جرّب كمان مرة.'; paint();
  }
  const ST = { ok: 'مسموح', wait: 'ناطر السماح', stop: 'موقوف', wipe: 'بينمسح أول ما ينفتح' };
  function phonesForm(F) {
    const bt = (p, k, v, t, on) => `<button class="chip" data-a="phs" data-id="${p.id}" data-k="${k}" data-v="${v}"${on === undefined ? '' : ` aria-pressed="${on}"`}${F.wait ? ' disabled' : ''}>${t}</button>`;
    const one = p => `<div class="fd"><b class="pn">${esc(p.who)}${p.me ? '، هالموبايل' : ''}</b><small class="xs${p.st === 'wait' ? ' w' : ''}">${[p.own ? 'صاحب التطبيق' : p.lap ? 'اللابتوب اللي بيكتب بالإكسل' : '', p.own && p.st === 'ok' ? '' : ST[p.st], esc(p.ph), p.last && `آخر مرة ${at(p.last)}`, esc(p.note)].filter(Boolean).join(' · ')}</small>${p.me || p.own ? '' : p.st !== 'ok' ? `<div class="chips">${bt(p, 'st', 'ok', 'اسمح له')}${p.st === 'wait' ? bt(p, 'st', 'stop', 'لا تسمح') : ''}</div>` : `<div class="chips">${p.lap ? '' : bt(p, 'rec', 0, 'يشوف بس', !p.rec) + bt(p, 'rec', 1, 'يسجّل', !!p.rec)}${bt(p, 'st', 'stop', 'وقّفه')}</div>`}${p.me || p.own || p.lap || p.st === 'wipe' || p.st === 'wait' ? '' : F.ask === p.id ? `<div class="ask"><b>أمسح التطبيق عن موبايل ${esc(p.who)}؟</b><p class="sub">بينمسح كل شي عنده أول ما يفتحه وفي نت، واللي سجّله ولسا ما وصل بيضيع. الإكسل ما بينلمس.</p><div class="chips">${bt(p, 'st', 'wipe', 'امسح كل شيء')}${bt(p, 'ask', 0, 'تراجع')}</div></div>` : `<button class="lnk" data-a="phs" data-k="ask" data-id="${p.id}">مسح كل شيء</button>`}</div>`;
    return { title: 'إخواتي', nofoot: 1, body: `<p class="sub" style="margin-top:4px">كل موبايل بينربط بيطلع هون ناطر سماحك. «يشوف بس» لحد ما تخليه يسجّل.</p>${F.e ? `<p class="hint">${F.e}</p>` : ''}${F.l ? F.l.map(one).join('') : F.wait ? '<p class="empty">لحظة...</p>' : ''}` };
  }

  /* ---------- أسماء ونمر معروفة بلا ما تنكتب بالكود: بصمة الاسم بس ---------- */
  const nm = s => String(s ?? '').replace(/\s+/g, ' ').trim().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  const hs = s => { let h = 2166136261; for (const x of new TextEncoder().encode(nm(s))) h = Math.imul(h ^ x, 16777619) >>> 0; return h; };
  const isCo = n => hs(n) === 3437085429, same = (t, T) => hs(t) === 2272010694 ? T.find(x => !x.u && hs(x.no) === 315583199)?.no : undefined;
  const cfg = db => ({ hf: db.H.find(h => isCo(h.n))?.id || 0, src: db.P.find(p => hs(p.n) === 1306680080)?.n || '', furNo: db.T.find(t => hs(t.no) === 315583199)?.no || '', isF: n => /فرو|وشين/.test(n) });

  const api = { alerts, codes: () => cd, codesNow, codesT, on: !!c, saved: () => c, enter, WHY, AGAIN, check, save, me, mine, prep, rec, run, state, bar, xlForm, row, phones, phonesForm, cfg, isCo, same, locked: () => false, relock() {}, setup() {} };
  return api;
})();

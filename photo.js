/* صورة الوصل: بتتشارك من الواتس أو بتنختار من الموبايل، وبتضل قدامه فوق الخانات. القراءة على الموبايل نفسه، والصورة ما بتطلع منه.
   ما بينكتب شي لحاله: بتعبّي خانات شباك «تسجيل حركة»، وهو بيراجع وبيحفظ. مطفية من الإعدادات = الشباك متل ما كان. app.js بيعطيها A (شوف boot). */
window.SLIP = (() => {
  const CN = 'jotex-slip', DAY = 864e5, m = /[?&](photo|text)=(\d+)/.exec(location.search), $ = id => document.getElementById(id);
  let shared = m ? +m[2] : -1, kind = m?.[1], A = null, P = null, job = null, box = null, last = false;
  if (m) try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) {}
  const get = k => { try { return localStorage.getItem(k) !== '0'; } catch (e) { return true; } }, on = () => get('fy-ph'), onT = () => get('fy-txt'), pasteOn = () => get('fy-paste') && !!navigator.clipboard?.readText;
  const flip = k => { try { get(k) ? localStorage.setItem(k, '0') : localStorage.removeItem(k); } catch (e) {} };
  // وحدة ورا التانية، حتى الصورة الجديدة ما تنمسح مع القديمة
  let q1 = Promise.resolve(); const store = f => { if (!window.caches) return Promise.reject(); const p = q1.then(() => caches.open(CN)).then(f); q1 = p.catch(() => {}); return p; };

  /* ---------- مين المصنع: بصمة أول كلمة من اسمه، والأسماء بتجي من البيانات ---------- */
  const nm = s => String(s ?? '').replace(/\s+/g, ' ').trim().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  const hs = s => { let h = 2166136261; for (const x of new TextEncoder().encode(nm(s))) h = Math.imul(h ^ x, 16777619) >>> 0; return h; }, h1 = x => hs(nm(x.x?.n || x.n).split(' ')[0]);
  const WHO = { a: 2727322694, b: 1082150407, c: 413564374, d: 820029322, e: 1271936312, f: 3014141289, g: 231110802, x: 1306680080, y: 149410181, z: 2166429790 };
  const idOf = (l, k) => { const r = k ? l.filter(x => !x.del && h1(x) === WHO[k]) : []; return r.length === 1 ? r[0].id : 0; };

  /* ---------- الصورة ---------- */
  const stop = () => { if (job) { clearTimeout(job.t); job.w.terminate(); job = null; } };
  function drop() { stop(); if (P?.url) URL.revokeObjectURL(P.url); P = null; last = false; box = null; store(c => Promise.all([c.delete('photo'), c.delete('text')])).catch(() => {}); }
  function load(blob) {
    return new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => ok({ i, u }); i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u; });
  }
  async function open(blob, keep) {
    let x; try { x = await load(blob); } catch (e) { return A.openSheet({ kind: 'ph', m: 'bad' }); }
    stop(); if (P?.url) URL.revokeObjectURL(P.url); P = { url: x.u, w: x.i.naturalWidth, h: x.i.naturalHeight, s: 0, x: 0, y: 0, k: 'all', keep: {}, hide: false, out: null, st: 'read' }; last = false; box = null;
    if (!keep) store(c => c.delete('text').then(() => c.put('photo', new Response(blob, { headers: { 'Content-Type': blob.type || 'image/jpeg', 'x-at': String(Date.now()) } })))).catch(() => {});
    const G = A.form; if (G?.kind === 'move' && !G.id && (G.kg || G.doc || G.n || G.note)) { G.ph = 1; A.sheet(); return read(x.i); }
    A.form && ['ph', 'move', 'shape'].includes(A.form.kind) && !A.form.id ? (A.form = { kind: 'ph' }, A.sheet()) : A.openSheet({ kind: 'ph' }); read(x.i);
  }
  function read(im) {
    const p = P, end = async r => { if (P !== p) return; stop(); const o = r?.out; if (o) { if (o.rot) await turn(p, im, o.rot); if (P !== p) return; p.out = o; p.st = ['yarn', 'raw', 'split'].includes(o.kind) ? 'ok' : o.kind || 'none'; } else p.st = 'none'; done(); };
    try {
      const k = Math.min(1, 2600 / Math.max(p.w, p.h)), c = document.createElement('canvas'); c.width = Math.round(p.w * k); c.height = Math.round(p.h * k);
      const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), w = new Worker('read/2/work.js'); job = { w };
      job.t = setTimeout(end, 12e4); w.onmessage = e => end(e.data); w.onerror = () => end();
      w.postMessage({ data: d.data, width: d.width, height: d.height, last: lastNos(), colors: words(), yarns: A.db.T.filter(t => !t.u && !t.del).map(t => ({ id: t.id, no: t.x?.no || t.no || '', fur: /فرو|وشين/.test(t.x?.n || t.n) ? 1 : 0 })) }, [d.data.buffer]);
    } catch (e) { end(); }
  }
  // الورقة المصوّرة عالجنب بتنعدل
  async function turn(p, im, r) {
    const c = document.createElement('canvas'), q = r % 180 !== 0; c.width = q ? p.h : p.w; c.height = q ? p.w : p.h; const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2); x.rotate(r * Math.PI / 180); x.drawImage(im, -p.w / 2, -p.h / 2);
    const b = await new Promise(f => c.toBlob(f, 'image/jpeg', .9)); if (!b || P !== p) return; URL.revokeObjectURL(p.url); Object.assign(p, { url: URL.createObjectURL(b), w: c.width, h: c.height, keep: {}, s: 0 }); box = null;
  }
  // آخر أرقام كل مصنع: رقم بعيد عنهن بينترك فاضي
  function lastNos() { const o = {}; for (const k of 'abcdefg') { const f = idOf(A.db.F, k), l = f ? A.db.M.filter(m => m.k === 'R' && m.f === f && /^\d{1,6}$/.test(m.doc || '')).sort((a, b) => (a.d || '') < (b.d || '') ? -1 : 1).slice(-8).map(m => +m.doc) : []; if (l.length) o[k] = l; } return o; }

  /* ---------- تعبية الخانات ---------- */
  // اللي كتبه أو اختاره بإيده ما بيتغيّر
  function fill(F) {
    const o = P.out, h = F.h ||= {}, S = F.k === 'S', put = (k, v, sure) => { if (v && !F[k]) { F[k] = String(v); if (!sure) (F.q ||= {})[k] = F[k]; } }; F.ph = 1; if (!o || o.kind !== (S ? 'yarn' : 'raw')) return;
    const f = idOf(A.db.F, o.who), s = S && idOf(A.db.P, o.src); if (f && !h.f) { F.f = f; h.f = 1; } if (s && !h.p) { F.p = s; h.p = 1; } if (S && o.t && !h.t && A.db.T.some(t => t.id === o.t)) { F.t = o.t; h.t = 1; F.rt = o.t; }
    put('doc', o.no && String(o.no).replace(/^0+(?=\d)/, ''), o.noSure); if (S) { put('kg', o.kg, o.kgSure); put('n', o.n, o.nSure); }
    if (o.d && /^\d{4}-\d\d-\d\d$/.test(o.d) && o.d <= A.ago(0) && o.d >= A.ago(60)) { if (!F.rd) { F.d = o.d; F.rd = o.dSure ? 1 : 2; } }
  }
  function start(k) { if (k === 'split') return split(); const F = A.newMove(k); F.f = 0; F.h = {}; if (k === 'R') F.p = 0; fill(F); A.form = F; A.sheet(); A.sh.querySelector('.shb').scrollTop = 0; }
  function done() {
    const F = A.form; if (!F) return; if (F.kind === 'ph' && P.st === 'ok') return start(KO());
    if (F.kind === 'move' && F.ph && !A.pad()) { fill(F); A.sheet(); } else if (F.kind === 'move' && F.ph) { fill(F); A.sheet(); A.drawPad(); } else if (F.kind === 'ph') A.sheet();
  }

  const KO = () => ({ yarn: 'S', split: 'split' })[P.out.kind] || 'R';

  /* ---------- تشكيلة المصبغة رسالة: «تشكيل الأذن N»، وكل لون بسطر: اسم، كود إذا في، : وزن كغ ---------- */
  const num = t => String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u0640\u064b-\u0652]/g, '').replace(/[\u00a0\t]/g, ' ').replace(/٫/g, '.').replace(/٬/g, ',');
  function parse(raw) {
    const L = [], KG = '(?:كغم|كغ|كجم|كج|كلغ|كيلو(?:\\s*غرام|\\s*جرام)?|كلو|kgs?)', STAMP = /^\s*\[?\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4}\s*[،,]?\s*\d{1,2}:\d{2}(?::\d{2})?\s*(?:ص|م|am|pm)?\s*\]?\s*(?:-\s*)?[^:\n]{1,60}?:\s*/i;
    const HEAD = /تشكيل\S*\s+(?:ال)?(?:[أإا]ذن|[أإآا]ذن|إذون\S*|اذون\S*)?\s*(?:رقم)?\s*[:#\-]?\s*(\d{1,7})/, SKIP = /^(?:العرض|عرض|المقطع|مقطع|وزن المتر|الغراماج|غراماج|التاريخ|تاريخ|العميل|الخام[هة]?|نوع|المصنع|التسليم|رقم)/, SUM = /^(?:ال)?(?:مجموع|[إا]جمالي|وزن الخام|الوزن)/, NOTE = /^\*?(?:ال)?ملاحظ/;
    let p = null, note = 0;
    for (let l of num(raw).split(/\r?\n/)) {
      const st = STAMP.test(l); if (st) { l = l.replace(STAMP, ''); p = null; note = 0; } l = l.replace(/[*_~]/g, '').replace(/ {2,}/g, ' ').trim(); if (!l) { note = 0; continue; }
      const h = HEAD.exec(l); if (h) { L.push(p = { no: h[1].replace(/^0+(?=\d)/, ''), raw: 0, rows: [], text: [l], odd: [] }); note = 0; continue; }
      if (!p) { if (!new RegExp('\\d\\s*' + KG, 'i').test(l)) continue; L.push(p = { no: '', raw: 0, rows: [], text: [], odd: [] }); } p.text.push(l);
      if (NOTE.test(l)) { note = 1; continue; } if (note) continue; if (SKIP.test(l)) continue;
      const k = new RegExp('^(.*?)[\\s:=\\-–]*(\\d[\\d,.]*)\\s*' + KG + '\\.?\\s*$', 'i').exec(l), c = k || /^(.*?)\s*[:=]\s*(\d[\d,.]*)\s*$/.exec(l); if (!c) { if (/\d/.test(l)) p.odd.push(l); continue; }
      let w = c[2].replace(/[.,]$/, ''), q = k ? [] : ['kg']; if (/^\d{1,3}([.,]\d{3})+$/.test(w)) { if (w.includes('.')) q = ['kg']; w = w.replace(/[.,]/g, ''); } else w = /^\d{1,3}(,\d{3})+\.\d+$/.test(w) ? w.replace(/,/g, '') : w.replace(',', '.'); if (SUM.test(c[1])) { p.raw = +w; continue; }
      let n = c[1].replace(/(?:^|\s)(?:ال)?كود\s*[:#]?/g, ' ').replace(/^[\s•\-–.)(]+|[\s:()\-–]+$/g, ''), cd = (n.match(/(?:^|\D)(\d{1,6})(?!\d)/g) || []).map(x => x.replace(/\D/g, '')); const lab = /عين[هة]/.test(n); n = n.replace(/\d+/g, ' ').replace(/عين[هة]/g, ' ').replace(/(?:^|\s)لون(?=\s)/g, ' ').replace(/[:()#]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!n || !+w || cd.length > 1) { p.odd.push(l); continue; } p.rows.push({ mat: '', col: n, code: cd[0] || '', kg: w, lab, job: '', q });
    }
    // نفس الإذن برسالتين: الأخيرة
    const R = L.filter(x => x.rows.length); return R.filter((x, i) => { const d = x.no && R.some((y, j) => j > i && y.no === x.no); if (d) R.find((y, j) => j > i && y.no === x.no).dup = 1; return !d; }).map(x => ({ ...x, text: x.text.join('\n') }));
  }
  // الكود من صفحة الأكواد: لون واحد إله هالاسم وهالقماش بيتعبّى، وأكتر أو ولا واحد بيختاره هو. العينة بلا كود بتنكتب «عينه» متل ما بيسجّلها
  function textColour(r, m) {
    const w = flat(r.col).replace(/^(اوف ?وايت|اوفوايت|اف ?وايت|off ?white)$/i, 'افويت'), fur = FUR.test(w) || FUR.test(A.db.T.find(t => t.id === m.t)?.n || ''), b = base(w) || w, same = n => base(n) === b && FUR.test(n) === fur;
    if (r.code) { const l = names().filter(n => code(n) === r.code), c = l.find(same); return c ? { n: c, q: r.lab } : l.length ? { n: r.col, nc: l } : { n: `${r.col} ${r.code}`, q: 1 }; }
    if (r.lab) return { n: `${flat(r.col)} عينه`, q: 1 };
    const S = A.sheetC(), h = new Set((S.length ? S : names()).map(flat)), l = names().filter(n => h.has(flat(n)) && code(n) && same(n)), x = l.filter(n => flat(n).replace(/\s*\d+$/, '') === (fur && !FUR.test(w) ? 'فرو ' + w : w)), y = x.length ? x : l; return y.length === 1 ? { n: y[0] } : { n: r.col, nc: y };
  }
  function openText(t, keep) {
    const perms = parse(t); stop(); if (P?.url) URL.revokeObjectURL(P.url); box = null;
    if (!perms.length) { P = null; last = false; if (A.form?.kind === 'ph' || !A.form) store(c => c.delete('text')).catch(() => {}); return say1('ntxt'); }
    P = { txt: 1, all: perms.map(p => p.text).join('\n\n'), keep: {}, hide: false, st: 'ok', out: { kind: 'split', perms } }; last = false; if (!keep) store(c => c.delete('photo').then(() => c.put('text', new Response(String(t).slice(0, 2e4), { headers: { 'x-at': String(Date.now()) } })))).catch(() => {});
    if (!A.form) A.openSheet({ kind: 'ph', m: 'many' }); split();
  }
  const say1 = m => A.form ? (A.form = { kind: 'ph', m }, A.sheet()) : A.openSheet({ kind: 'ph', m });
  const grab = () => navigator.clipboard?.readText ? navigator.clipboard.readText().then(t => t.trim() ? openText(t) : say1('ptxt'), () => say1('ptxt')) : say1('ptxt');
  document.addEventListener('paste', e => { if (e.target.id === 'pht') setTimeout(() => { const v = $('pht')?.value; if (v?.trim()) openText(v); }); });

  /* ---------- تشكيلة المصبغة: جدول، كل لون بسطر ---------- */
  const TB = ['many', 'was', 'which', 'noperm'];
  const flat = s => String(s || '').replace(/\s+/g, ' ').trim().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'), FUR = /فرو|وشين/, code = n => (n.match(/(\d+)\s*$/) || [])[1] || '';
  const names = () => { const m = new Map(); for (const n of [...A.sheetC(), ...A.db.C]) { const k = flat(n); if (!m.has(k)) m.set(k, A.db.C.find(x => flat(x) === k) || n); } return [...m.values()].filter(n => !A.db.CX.includes(n)); };
  const base = n => { const q = new Set(['فرو', 'وشين', 'كلوز', 'كش', 'عينه', 'جديد', 'خيط', ...A.db.T.flatMap(t => flat(t.n).split(' '))]); return flat(n).replace(/\d+\s*$/, '').split(' ').filter(w => w && !q.has(w)).join(' '); }, words = () => [...new Set(names().map(base).filter(w => w.length > 2))];
  // الفرو: وجهين = وشين، ووجه واحد = بلا وشين، ورقم الكارتلة رقم المصبغة مو كوده. غير الفرو: الكود من الكارتلة
  function colour(r, m) {
    const w = flat(r.col), is = n => base(n) === w || base(n).split(' ')[0] === w, L = names().filter(is), fur = r.mat ? FUR.test(flat(r.mat)) : FUR.test(A.db.T.find(t => t.id === m.t)?.n || ''), cl = r.code ? L.filter(n => code(n) === r.code) : [], c = cl.find(n => r.mat && flat(n).includes(flat(r.mat))) || cl[0], sure = !r.q.includes('col');
    if (c && FUR.test(c) === fur) return { n: c, q: !sure || r.q.includes('code') };
    if (fur) { const l = L.filter(n => /فرو/.test(n) && code(n)), o = l.filter(n => /وشين/.test(n) === (r.two === 2)); return r.two && o.length === 1 && sure ? { n: o[0], q: 1 } : { n: r.col || 'لون', nc: l }; }
    if (r.code && r.col) return { n: `${r.col} ${r.code}`, q: 1 };
    const D = L.filter(n => !FUR.test(n) && code(n)), used = D.filter(n => A.db.Y.some(y => y.dh === m.dh && y.c.some(x => flat(x.n) === flat(n)))); return used.length === 1 && sure ? { n: used[0], q: 1 } : { n: r.col || 'لون', nc: (used.length ? used : D).slice(0, 8) };
  }
  const kgOf = p => p.m.dw || p.m.kg, close = (p, raw) => raw && Math.abs(kgOf(p) - raw) <= raw * .02, tabMsg = F => { A.form = { kind: 'ph', ...F }; A.sheet(); };
  function split(i, r) {
    const T = P.out.perms, D = P.txt ? A.HF : idOf(A.db.H, 'z'), at = p => !A.dh(p) || !D || A.dh(p) === D, left = T.map((t, i) => i).filter(i => !P.did?.includes(i)); if (i === undefined) { if (left.length !== 1) return tabMsg({ m: 'many' }); i = left[0]; } P.at = i; const t = T[i];
    let l = r ? A.waits().filter(p => p.m.id === r) : t.no ? A.waits(t.no).filter(at) : []; if (l.length > 1) { const n = l.filter(p => close(p, t.raw)); if (n.length) l = n; const w = l.filter(p => p.st === 'wait'); if (w.length) l = w; }
    if (l.length > 1) return tabMsg({ m: 'which', l: l.map(p => p.m.id) }); if (!l.length) return tabMsg({ m: 'noperm', l: A.waits().filter(p => p.st === 'wait' && at(p) && close(p, t.raw)).map(p => p.m.id) });
    const p = l[0]; if (p.st !== 'wait') return tabMsg({ m: 'was', r: p.m.id });
    const F = A.shapeOf(p.m.id), ms = A.msg(p.m.id), q = F.q = {}; if (!F.dh && D) F.dh = D; F.ph = 1; F.qc = {}; F.t0 = i;
    for (const x of t.rows) { const u = ++F.u, c = (P.txt ? textColour : colour)(x, { ...p.m, dh: F.dh }); F.cs.push({ u, id: 0, n: c.n, r: [], ...(c.nc ? { nc: c.nc } : {}) }); F['k' + u] = +x.kg ? String(Math.floor(+x.kg)) : ''; F['m' + u] = ms; F['o' + u] = x.job || ''; if (c.q) F.qc[u] = c.n; for (const [a, b] of [['kg', 'k'], ['job', 'o']]) if (x.q.includes(a) && F[b + u]) q[b + u] = F[b + u]; }
    A.joinB(F); P.k = 'kg'; A.form = F; A.sheet(); const sb = A.sh.querySelector('.shb'), c1 = sb.querySelector('.cc'); if (c1) sb.scrollTop += c1.getBoundingClientRect().top - sb.getBoundingClientRect().top - 4; // الألوان قدامه على طول
  }
  // بعد حفظ إذن: إذا بالجدول إذن تاني بتضل الصورة إله
  function shaped(F) { if (P?.out?.kind !== 'split') return; (P.did ||= []).push(F.t0); if (P.did.length >= P.out.perms.length) drop(); }
  function saySplit(F) {
    const t = P.out.perms[F.t0], S = t.rows.reduce((s, r) => s + (+r.kg || 0), 0), p = A.waits().find(p => p.m.id === F.r), kg = p && kgOf(p), un = t.rows.some(r => !r.kg);
    const X = P.txt ? 'الرسالة' : 'الجدول'; return [`راجعه مع ${P.txt ? 'الرسالة' : 'الصورة'} قبل ما تحفظ.`, t.odd?.length && `<b class="phw">في سطر ما فهمته: ${A.esc(t.odd.join(' / '))}.</b>`, t.dup && 'هالإذن مكتوب برسالتين، وهي الأخيرة.', F.cs.some(x => x.nc) && 'في لون بدك تختاره.', un && 'في سطر وزنه ما انقرا.', !un && t.raw && Math.abs(S - t.raw) >= 1 && `<b class="phw">مجموع الألوان ب${X.replace('ال', 'ال')} ${A.N(S)}، ${P.txt ? 'والمجموع المكتوب' : 'ووزن الخام فيه'} ${A.N(t.raw)}.</b>`, t.raw && kg && Math.abs(kg - t.raw) >= 1 && `${X} ${P.txt ? 'كاتبة' : 'كاتب'} الخام ${A.N(t.raw)}، وعندك ${A.N(kg)}.`, P.out.perms.length > 1 && `ب${X} ${P.out.perms.length} أذونات، وهاد ${A.esc(t.no)}.`].filter(Boolean).join(' ');
  }
  const PB = r => { const p = A.waits().find(p => p.m.id === r); return `<button class="mv" data-a="ph" data-v="p${r}"><span><b>${A.dn(p)}</b><small>${A.frm(p.m)} · ${A.near(p.m.d)}</small></span><span class="q">${A.N(kgOf(p))}<small>كيلو</small></span></button>`; };
  function tabForm(F) {
    const t = P.out.perms[P.at || 0], e = A.esc, W = (a, b, c = '') => ({ title: 'تشكيلة المصبغة', nofoot: 1, body: `<p class="lead" style="margin-top:8px" role="status">${a}</p><p class="sub">${b}</p>${c}` }), L = l => l.length ? `<div class="grp" style="margin-top:10px">${l.map(PB).join('')}</div>` : '';
    const made = x => { const l = x.no ? A.waits(x.no) : []; return l.length && l.every(p => p.st !== 'wait'); };
    if (F.m === 'many') return W(`${P.txt ? 'بالرسالة' : 'بالجدول'} ${P.out.perms.length} أذونات.`, 'كل إذن بينفتح ويتحفظ لحاله. اختار واحد:', `<div class="two" style="margin-top:12px">${P.out.perms.map((x, i) => `<button class="chip" data-a="ph" data-v="t${i}"${P.did?.includes(i) ? ' disabled' : ''}>إذن ${e(x.no || 'بلا رقم')}${P.did?.includes(i) ? '، انحفظ' : made(x) ? '، متشكّل' : ''}</button>`).join('')}</div>`);
    if (F.m === 'was') return W(`إذن <bdi>${e(t.no)}</bdi> متشكّل من قبل.`, 'ما غيّرت عليه شي. إذا بدك تعدّله، افتحه.', `<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="o${F.r}">افتح الإذن</button>`);
    if (F.m === 'which') return W(`في أكتر من إذن رقمه <bdi>${e(t.no)}</bdi>.`, 'أي واحد؟', L(F.l));
    return W(t.no ? `إذن <bdi>${e(t.no)}</bdi> مو موجود بالتطبيق عند هالمصبغة.` : 'رقم الإذن ما انقرا.', F.l.length ? 'إذا الرقم انقرا غلط، هدول وزنهن قريب:' : `سجّله خام خارج أول، وبعدها رجّع ${P.txt ? 'الرسالة من «آخر رسالة»' : 'الصورة من «آخر صورة»'}.`, L(F.l));
  }

  /* ---------- الشباك قبل ما نعرف شو الورقة ---------- */
  const KD = `<div class="two" style="margin-top:12px"><button class="chip" data-a="ph" data-v="S">خيط داخل</button><button class="chip" data-a="ph" data-v="R">خام خارج</button></div>`;
  const MSG = {
    read: ['صورة الوصل', 'عم اقرا الصورة...', 'ما بدك تنطر؟ اختار شو هي، وكمّل بإيدك.', KD],
    none: ['صورة الوصل', 'ما عرفت شو هالورقة. شو هي؟', 'الخانات بتضل عليك، والصورة قدامك.', KD],
    pay: ['وصل دفع', 'هاد باين وصل دفع.', 'الدفعات ما إلها مكان بهالتطبيق، فما في شي ينكتب منه هون. إذا كان وصل مصنع، اختار شو هو:', KD],
    dye: ['إذن مصبغة', 'هاد باين إذن جاهز من المصبغة.', 'الجاهز بيتسجّل بتطبيق السكنر. شاركه عليه من الواتس. إذا كان وصل مصنع، اختار شو هو:', KD],
    tab: ['تشكيلة المصبغة', 'هاد جدول تشكيل، بس ما انقرا منيح.', 'ما عبّيت شي منه. جرّب الصورة الأصلية من الواتس مو لقطة الشاشة، أو شكّله بإيدك.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="pick">اختار صورة تانية</button>'],
    ptxt: ['رسالة التشكيل', 'الصق الرسالة هون.', 'كبسة طويلة بالخانة، وبعدها «لصق».', '<textarea id="pht" class="pht" rows="4" aria-label="نص الرسالة"></textarea><button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="rd">اقراها</button>'],
    ntxt: ['رسالة التشكيل', 'ما لقيت تشكيلة بهالنص.', 'لازم يكون فيها رقم الإذن، وكل لون مع وزنه. ما تغيّر شي.', '<textarea id="pht" class="pht" rows="4" aria-label="نص الرسالة"></textarea><button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="rd">اقراها</button>'],
    offt: ['رسالة التشكيل', 'رسالة التشكيل مطفية بهالموبايل.', 'بتشغّلها من هون، أو من الإعدادات.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="ont">شغّلها وافتح الرسالة</button>'],
    lost: ['صورة الوصل', 'ما وصلت الصورة.', 'جرّب شاركها مرة تانية، أو اختارها من الموبايل.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="pick">اختار صورة</button>'],
    bad: ['صورة الوصل', 'هالملف ما انفتح كصورة.', 'جرّب صورة تانية، أو صوّرها من جديد.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="pick">اختار صورة</button>'],
    off: ['صورة الوصل', 'صورة الوصل مطفية بهالموبايل.', 'بتشغّلها من هون، أو من الإعدادات.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="on">شغّلها وافتح الصورة</button>'],
    ro: ['صورة الوصل', 'هالموبايل بيشوف بس، وما بيسجّل.', 'صاحب التطبيق بيسمحله يسجّل من «إخواتي».', '']
  };
  const formOf = F => { if (TB.includes(F.m) && P?.out?.perms) return tabForm(F); const x = MSG[F.m || P?.st] || MSG.none; return { title: x[0], nofoot: 1, body: `<p class="lead" style="margin-top:8px" role="status">${x[1]}</p><p class="sub">${x[2]}</p>${x[3]}` }; };

  /* ---------- فوق الخانات ---------- */
  const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.500h3.200L9 6h6l1.800 2.500H20V19H4z"/><circle cx="12" cy="13.200" r="3.400"/></svg>';
  const B = (v, t) => `<button class="chip" data-a="ph" data-v="${v}">${t}</button>`;
  const FV = (v, t) => `<button class="chip fvb" data-a="ph" data-v="${v}" aria-expanded="${v === 'hide'}">${t}<svg class="fv" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
  function put() { // بعد كل رسم للشباك
    const F = A?.form, sh = A?.sh; if (!F || !(on() || onT()) || sh.hidden) return; const mv = F.kind === 'move' && !F.id && !F.to, sp = F.kind === 'shape' && F.ph, tb = F.kind === 'ph' && TB.includes(F.m);
    if (!(P && (!F.m || tb) && (F.kind === 'ph' || sp || (mv && F.ph)))) { if ((mv || (F.kind === 'shape' && !F.id && !F.cs.length)) && A.can()) sh.querySelector('.shb').insertAdjacentHTML('afterbegin', `<div class="phn">${on() ? `<button class="chip" data-a="ph" data-v="pick">${CAM}صورة الوصل</button>` : ''}${onT() && !F.kg && !F.doc ? B('ptxt', 'لصق تشكيلة') : ''}${P || last ? B('last', P?.txt || last === 't' ? 'آخر رسالة' : 'آخر صورة') : ''}</div>`); return; }
    const ty = !!A.pad(), top = sh.querySelector('.sht'), bar = document.createElement('div'); bar.className = 'phb';
    if (P.hide) { bar.innerHTML = FV('show', P.txt ? 'الرسالة' : 'الصورة') + B('del', 'احذفها'); top.after(bar); }
    else if (P.txt) {
      const v = document.createElement('div'); v.className = 'pht'; v.tabIndex = 0; v.textContent = sp ? P.out.perms[F.t0].text : P.all; v.style.maxHeight = Math.round(ty ? Math.max(104, Math.min(innerHeight * .4, innerHeight * .94 - A.padH() - 170)) : innerHeight * .32) + 'px'; top.after(v); if (!ty) { bar.innerHTML = FV('hide', P.txt ? 'الرسالة' : 'الصورة') + B('del', 'احذفها'); v.after(bar); }
    }
    else {
      const v = view(); v.style.height = Math.round(ty ? Math.max(104, Math.min(innerHeight * .4, innerHeight * .94 - A.padH() - 170)) : Math.max(150, Math.min(innerHeight * (sp ? .36 : .32), 400))) + 'px'; top.after(v);
      if (ty) look(A.pad() === 'doc' ? 'no' : A.pad() === 'kg' || sp ? 'kg' : 'all'); else { bar.innerHTML = B('kg', sp ? 'الألوان' : 'الوزن') + B('all', 'كاملة') + FV('hide', P.txt ? 'الرسالة' : 'الصورة') + B('del', 'احذفها'); v.after(bar); look(P.k); }
    }
    if (sp) { sh.querySelector('.rem')?.style.setProperty('position', 'static'); [...sh.querySelectorAll('.cc')].forEach((c, i) => { const x = F.cs[i]; if (x && !x.nc && F.qc?.[x.u] === x.n) c.querySelector('.r b').classList.add('phq'); }); for (const k in F.q || {}) if (F[k] === F.q[k]) $('l_' + k)?.classList.add('phq'); if (!ty) { const s = document.createElement('p'); s.className = 'phs'; s.innerHTML = saySplit(F); bar.after(s); } return; }
    if (!mv) return; for (const k in F.q || {}) if (F[k] === F.q[k]) $('l_' + k)?.classList.add('phq');
    const t = say(F); if (!ty && t) { const s = document.createElement('p'); s.className = 'phs'; s.innerHTML = t; bar.after(s); } brief(F);
  }
  // شو بيضل عليه، وبينقص مع كل خانة بيعبّيها
  function say(F) {
    const S = F.k === 'S', o = P.out, l = [!F.f && 'المصنع', S && !F.p && 'المصدر', !F.t && 'نوع الخيط', !F.doc && (S ? 'رقم الوصل' : 'رقم الإذن'), !F.kg && 'الوزن', S && !F.n && 'عدد العلب'].filter(Boolean), q = Object.keys(F.q || {}).some(k => F[k] === F.q[k]);
    const r = !S && F.f && F.doc && A.db.M.find(m => m.k === 'R' && m.f === F.f && m.doc === F.doc), e = A.esc;
    return [P.st === 'read' ? 'عم اقرا الصورة...' : !o || P.st !== 'ok' ? 'اكتب من الصورة.' : o.kind !== (S ? 'yarn' : 'raw') ? `الصورة باينة ${S ? 'خام خارج' : 'خيط داخل'}، فما عبّيت منها شي.` : l.length ? `بيضل عليك: ${l.join('، ')}.` : 'راجعه مع الصورة قبل ما تحفظ.',
      q && 'اللي مكتوب جنبه «راجعه» انقرا بلا تأكيد.', P.st === 'ok' && !F.rd && F.d === A.ago(0) && 'التاريخ محطوط اليوم، غيّره إذا الورقة من قبل.', F.rd === 2 && F.d === o?.d && 'وراجع التاريخ.', r && `<b class="phw">إذن <bdi>${e(F.doc)}</bdi> مسجّل من قبل لنفس المصنع، ${A.near(r.d)}.</b>`].filter(Boolean).join(' ');
  }
  // بطاقة وحدة محل قوائم الاختيار، و«غيّرها» بترجّعهن
  function brief(F) {
    const S = F.k === 'S', e = A.esc; if (F.phx || !P.out || !F.h?.f || !F.f || !F.t || (S && !F.p) || F.multi || F.add || F.bt || F.buy !== undefined) return;
    const b = A.sh.querySelector('.shb'), k = [...b.children].find(x => x.querySelector('[data-a=fig][data-k=kg]')); if (!k) return; for (const x of [...b.children]) { if (x === k) break; x.hidden = true; }
    const w = S ? F.rt === F.t ? '' : `خيط ${e(A.tn(F.t))} متل آخر مرة، راجعه` : F.dh ? `لمصبغة ${e(A.hn(F.dh))} متل آخر مرة، راجعها` : 'بلا مصبغة. اختارها من «غيّرها»';
    b.insertAdjacentHTML('afterbegin', `<div class="phc"><div><b>${S ? 'خيط داخل لـ' : 'خام خارج من '}${e(A.fn(F.f))}</b><span>${S ? `من ${e(A.pn(F.p))}${F.rt === F.t ? `، ${e(A.tn(F.t))}` : ''}` : e(A.rn(F.t))}</span>${w ? `<span class="phw">${w}</span>` : ''}</div>${B('more', 'غيّرها')}</div>`);
  }

  /* ---------- الصورة نفسها: أصبعين للتكبير، وأصبع للتحريك، وكبستين لقدّام ولورا ---------- */
  function view() {
    if (box) return box; box = document.createElement('div'); box.className = 'php'; box.innerHTML = '<img alt="صورة الوصل" draggable="false">'; box.firstChild.src = P.url; const v = box, T = {}; let n = 0, g = null, tap = 0;
    const pts = () => Object.values(T), mid = () => { const a = pts(), r = v.getBoundingClientRect(), x = a.reduce((s, p) => s + p.x, 0) / a.length - r.left, y = a.reduce((s, p) => s + p.y, 0) / a.length - r.top; return { x, y, d: a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1 : 0 }; };
    const from = () => { g = { m: mid(), s: P.s, x: P.x, y: P.y }; }, save = () => { P.keep[P.k] = [P.s, P.x, P.y]; };
    const zoom = (s, x, y, f) => { const lo = Math.min(v.clientWidth / P.w, v.clientHeight / P.h); P.s = Math.max(lo, Math.min(Math.max(6, lo * 10), s)); const k = P.s / f.s; P.x = x - (f.m.x - f.x) * k; P.y = y - (f.m.y - f.y) * k; fit(); save(); };
    v.addEventListener('pointerdown', e => { if (e.button > 0) return; T[e.pointerId] = { x: e.clientX, y: e.clientY }; n = pts().length; try { v.setPointerCapture(e.pointerId); } catch (x) {} from(); if (n > 1) { tap = 0; return; } const t = Date.now(); if (t - tap < 300) { tap = 0; const w = v.clientWidth / P.w; zoom(w * (P.s > w * 1.4 ? 1 : 2.4), g.m.x, g.m.y, g); from(); } else tap = t; });
    v.addEventListener('pointermove', e => { if (!T[e.pointerId] || !g) return; T[e.pointerId] = { x: e.clientX, y: e.clientY }; const m = mid(); if (n === 1 && Math.hypot(m.x - g.m.x, m.y - g.m.y) > 8) tap = 0; zoom(n > 1 && g.m.d ? g.s * m.d / g.m.d : g.s, m.x, m.y, g); });
    const off = e => { if (!T[e.pointerId]) return; delete T[e.pointerId]; n = pts().length; if (n) from(); else g = null; }; for (const t of ['pointerup', 'pointercancel']) v.addEventListener(t, off);
    v.addEventListener('wheel', e => { e.preventDefault(); const r = v.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; zoom(P.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), x, y, { m: { x, y }, s: P.s, x: P.x, y: P.y }); }, { passive: false });
    return v;
  }
  function look(k, again) {
    if (!P || P.txt || !box) return; const W = box.clientWidth, H = box.clientHeight, o = P.out || {}; P.k = k; if (!W) return; if (P.keep[k] && !again) { [P.s, P.x, P.y] = P.keep[k]; return fit(); }
    let b = [0, 0, 1]; if (k === 'kg') b = o.kind === 'split' ? [Math.max(0, o.view[0] - .01), Math.max(0, o.top), Math.min(1, o.view[1] + .01)] : o.kind === 'yarn' ? [0, .08, 1] : o.at ? [Math.max(0, o.at[0] - .3), Math.max(0, o.at[1] - .06), Math.min(1, o.at[0] + .3)] : o.nb ? [0, Math.max(0, o.nb[1] - .02), 1] : [0, .1, 1]; if (k === 'no') b = o.nb ? [Math.max(0, o.nb[0] - .12), Math.max(0, o.nb[1] - .05), Math.min(1, o.nb[2] + .12)] : [0, 0, 1];
    P.s = W / (P.w * (b[2] - b[0])); if (o.kind === 'split' && k === 'kg') P.s = Math.min(P.s, Math.max(H / (P.h * (1 - b[1])), P.s * .72)); P.x = W - b[2] * P.w * P.s; P.y = -b[1] * P.h * P.s; fit();
  }
  function fit() { const W = box.clientWidth, H = box.clientHeight, w = P.w * P.s, h = P.h * P.s; P.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, P.x)); P.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, P.y)); const i = box.firstChild; i.style.width = P.w + 'px'; i.style.transform = `translate(${P.x}px,${P.y}px) scale(${P.s})`; }
  addEventListener('resize', () => { if (P && (box?.isConnected || (P.txt && A.sh.querySelector('div.pht')))) A.sheet(); });

  /* ---------- الأزرار ---------- */
  let inp = null;
  function pick() {
    if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; inp.id = 'phf'; inp.onchange = () => { const f = inp.files?.[0]; if (f) open(f); }; document.body.append(inp); }
    inp.value = ''; inp.click();
  }
  const cached = () => store(c => c.match('photo')).then(async r => { if (!r) return null; const at = +r.headers.get('x-at') || Date.now(); if (Date.now() - at > DAY) { store(c => c.delete('photo')); return null; } return r.blob(); }).catch(() => null);
  const cachedT = () => store(c => c.match('text')).then(async r => { if (!r) return null; if (Date.now() - (+r.headers.get('x-at') || Date.now()) > DAY) { store(c => c.delete('text')); return null; } return r.text(); }).catch(() => null);
  const againT = async () => { const t = await cachedT(); t ? openText(t, true) : say1('ptxt'); };
  const again = async () => { const b = await cached(); b ? open(b, true) : A.openSheet({ kind: 'ph', m: 'lost' }); };
  function act(v) {
    if (v === 'pick') return pick(); if (v === 'ptxt') return grab(); if (v === 'rd') { const t = $('pht')?.value || ''; return t.trim() ? openText(t) : $('pht')?.focus(); } if (v === 'ont') { flip('fy-txt'); return A.closeThen(againT); } if (v === 'S' || v === 'R') return start(v); if (/^t\d+$/.test(v)) return split(+v.slice(1)); if (/^p\d+$/.test(v)) return split(P.at, +v.slice(1)); if (/^o\d+$/.test(v)) return A.closeThen(() => A.go('p', +v.slice(1))); if (v === 'on') { flip('fy-ph'); return A.closeThen(again); }
    if (v === 'last') { if (!P) return last === 't' ? againT() : again(); if (P.st === 'ok') return start(KO()); A.form = { kind: 'ph' }; return A.sheet(); }
    if (v === 'del') { drop(); const F = A.form; if (F.kind === 'ph') return A.closeTo(0); delete F.ph; F.phx = 1; delete F.qc; return A.sheet(); }
    if (v === 'hide' || v === 'show') { // الحالة بتتغيّر فوراً، والطي حركة بس
      const b = A.sh.querySelector('.fvb'); if (v === 'hide' && P.hide) v = 'show'; // كبسة تانية بنص الطي بترجّعها
      b?.setAttribute('aria-expanded', v === 'show');
      const go = e => e && !matchMedia('(prefers-reduced-motion:reduce)').matches && e.animate ? (h => e.animate([{ height: 0, maxHeight: 0, minHeight: 0, paddingBlock: 0, opacity: 0 }, { height: h, maxHeight: h, opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)', direction: v === 'hide' ? 'reverse' : 'normal' }))(e.offsetHeight + 'px') : null, el = () => A.sh.querySelector('.sht')?.nextElementSibling;
      P.hide = v === 'hide'; if (v === 'show') { A.sheet(); go(el()); return; } const a = go(el()); if (!a) return A.sheet(); const me = P; a.onfinish = () => { if (P === me && P.hide && A.form) A.sheet(); }; return; } if (v === 'more') { A.form.phx = 1; return A.sheet(); } look(v, true);
  }

  /* ---------- لصق رقم منسوخ ---------- */
  // اللي حوالين الرقم بيروح (فراغات، «كيلو»، فواصل الآلاف، أرقام عربية). اللي مو رقم واحد أو جمع بيرجع null، وما بيتغيّر شي. c: نوع الخانة متل app.js
  function clean(t, c) {
    t = String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\u00a0/g, ' ').trim(); if (!t || t.length > 200) return null;
    let u = t.replace(/(كيلو\s*غ?ج?رام|كيلو|كغم|كجم|كغ|كج|kgs?|علبة|علب|رقم|وصل|إذن|اذن|رسالة)\.?/gi, ' ').replace(/^[\s#:•]+|[\s:.]+$/g, '');
    if (c === 1) return /^\d{1,10}$/.test(u) ? u.replace(/^0+(?=\d)/, '') : null; if (c === 5) return /^\d{1,4}\s*(\/\s*\d{1,4})?$/.test(u) ? u.replace(/\s/g, '') : null;
    u = u.replace(/٫/g, '.').replace(/[٬،]/g, ',').replace(/\s*\+\s*/g, '+');
    const p = u.split('+').map(x => { if (/^\d{1,3}([ ,]\d{3})+(\.\d+)?$/.test(x)) return x.replace(/[ ,]/g, ''); return /^\d+([.,]\d+)?$/.test(x) ? x.replace(',', '.') : null; });
    if (p.some(x => x === null || +x >= 1e6)) return null; u = p.map(x => String(Math.round(+x * 100) / 100)).join('+'); return u.length > 160 || (c === 3 && !/^\d{1,6}$/.test(u)) ? null : u;
  }

  /* ---------- البداية: بعد ما ينفتح القفل ---------- */
  function boot(a) {
    A = a; const n = shared; shared = -1; if (n === 0) return A.openSheet({ kind: 'ph', m: 'lost' });
    if (n > 0 && kind === 'text') { if (!A.can()) { drop(); return A.openSheet({ kind: 'ph', m: 'ro' }); } return onT() ? againT() : A.openSheet({ kind: 'ph', m: 'offt' }); }
    if (n > 0) { if (!A.can()) { drop(); return A.openSheet({ kind: 'ph', m: 'ro' }); } if (!on()) return A.openSheet({ kind: 'ph', m: 'off' }); return again(); }
    if (on()) cached().then(b => { if (b) last = 'p'; }); if (onT()) cachedT().then(t => { if (t) last = 't'; });
  }
  const row = (k, t, s) => `<button class="mv" data-a="phsw" data-v="${k}" role="switch" aria-checked="${get(k)}"><span><b>${t}</b><small>${s}</small></span><i class="swt"></i></button>`;
  const rows = () => `<div class="fd"><span class="lb">على هالموبايل</span><div class="grp">${row('fy-ph', 'صورة الوصل', 'مشاركة من الواتس، وبتضل فوق الخانات')}${row('fy-txt', 'رسالة التشكيل', 'مشاركة أو لصق، وبتعبّي ألوان الإذن')}${row('fy-paste', 'زر «لصق» بلوحة الأرقام', 'للرقم اللي نسخته')}</div></div>`;
  return { boot, put, act, drop, shaped, form: formOf, rows, flip, pasteOn, clean, get P() { return P; } };
})();

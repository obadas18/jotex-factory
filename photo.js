/* صورة الوصل: بتتشارك من الواتس أو بتنختار من الموبايل، وبتضل قدامه فوق الخانات. القراءة على الموبايل نفسه، والصورة ما بتطلع منه.
   ما بينكتب شي لحاله: بتعبّي خانات شباك «تسجيل حركة»، وهو بيراجع وبيحفظ. مطفية من الإعدادات = الشباك متل ما كان. app.js بيعطيها A (شوف boot). */
window.SLIP = (() => {
  const CN = 'jotex-slip', DAY = 864e5, m = /[?&]photo=(\d+)/.exec(location.search), $ = id => document.getElementById(id);
  let shared = m ? +m[1] : -1, A = null, P = null, job = null, box = null, last = false;
  if (m) try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) {}
  const get = k => { try { return localStorage.getItem(k) !== '0'; } catch (e) { return true; } }, on = () => get('fy-ph'), pasteOn = () => get('fy-paste') && !!navigator.clipboard?.readText;
  const flip = k => { try { get(k) ? localStorage.setItem(k, '0') : localStorage.removeItem(k); } catch (e) {} };
  // وحدة ورا التانية، حتى الصورة الجديدة ما تنمسح مع القديمة
  let q1 = Promise.resolve(); const store = f => { if (!window.caches) return Promise.reject(); const p = q1.then(() => caches.open(CN)).then(f); q1 = p.catch(() => {}); return p; };

  /* ---------- مين المصنع: بصمة أول كلمة من اسمه، والأسماء بتجي من البيانات ---------- */
  const nm = s => String(s ?? '').replace(/\s+/g, ' ').trim().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  const hs = s => { let h = 2166136261; for (const x of new TextEncoder().encode(nm(s))) h = Math.imul(h ^ x, 16777619) >>> 0; return h; }, h1 = x => hs(nm(x.x?.n || x.n).split(' ')[0]);
  const WHO = { a: 2727322694, b: 1082150407, c: 413564374, d: 820029322, e: 1271936312, f: 3014141289, g: 231110802, x: 1306680080, y: 149410181 };
  const idOf = (l, k) => { const r = k ? l.filter(x => !x.del && h1(x) === WHO[k]) : []; return r.length === 1 ? r[0].id : 0; };

  /* ---------- الصورة ---------- */
  const stop = () => { if (job) { clearTimeout(job.t); job.w.terminate(); job = null; } };
  function drop() { stop(); if (P?.url) URL.revokeObjectURL(P.url); P = null; last = false; box = null; store(c => c.delete('photo')).catch(() => {}); }
  function load(blob) {
    return new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => ok({ i, u }); i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u; });
  }
  async function open(blob, keep) {
    let x; try { x = await load(blob); } catch (e) { return A.openSheet({ kind: 'ph', m: 'bad' }); }
    stop(); if (P?.url) URL.revokeObjectURL(P.url); P = { url: x.u, w: x.i.naturalWidth, h: x.i.naturalHeight, s: 0, x: 0, y: 0, k: 'all', keep: {}, hide: false, out: null, st: 'read' }; last = false; box = null;
    if (!keep) store(c => c.put('photo', new Response(blob, { headers: { 'Content-Type': blob.type || 'image/jpeg', 'x-at': String(Date.now()) } }))).catch(() => {});
    const G = A.form; if (G?.kind === 'move' && !G.id && (G.kg || G.doc || G.n || G.note)) { G.ph = 1; A.sheet(); return read(x.i); }
    A.form && ['ph', 'move'].includes(A.form.kind) && !A.form.id ? (A.form = { kind: 'ph' }, A.sheet()) : A.openSheet({ kind: 'ph' }); read(x.i);
  }
  function read(im) {
    const p = P, end = async r => { if (P !== p) return; stop(); const o = r?.out; if (o) { if (o.rot) await turn(p, im, o.rot); if (P !== p) return; p.out = o; p.st = ['yarn', 'raw'].includes(o.kind) ? 'ok' : o.kind || 'none'; } else p.st = 'none'; done(); };
    try {
      const k = Math.min(1, 2600 / Math.max(p.w, p.h)), c = document.createElement('canvas'); c.width = Math.round(p.w * k); c.height = Math.round(p.h * k);
      const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), w = new Worker('read/1/work.js'); job = { w };
      job.t = setTimeout(end, 12e4); w.onmessage = e => end(e.data); w.onerror = () => end();
      w.postMessage({ data: d.data, width: d.width, height: d.height, last: lastNos(), yarns: A.db.T.filter(t => !t.u && !t.del).map(t => ({ id: t.id, no: t.x?.no || t.no || '', fur: /فرو|وشين/.test(t.x?.n || t.n) ? 1 : 0 })) }, [d.data.buffer]);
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
  function start(k) { const F = A.newMove(k); F.f = 0; F.h = {}; if (k === 'R') F.p = 0; fill(F); A.form = F; A.sheet(); A.sh.querySelector('.shb').scrollTop = 0; }
  function done() {
    const F = A.form; if (!F) return; if (F.kind === 'ph' && P.st === 'ok') return start(P.out.kind === 'yarn' ? 'S' : 'R');
    if (F.kind === 'move' && F.ph && !A.pad()) { fill(F); A.sheet(); } else if (F.kind === 'move' && F.ph) { fill(F); A.sheet(); A.drawPad(); } else if (F.kind === 'ph') A.sheet();
  }

  /* ---------- الشباك قبل ما نعرف شو الورقة ---------- */
  const KD = `<div class="two" style="margin-top:12px"><button class="chip" data-a="ph" data-v="S">خيط داخل</button><button class="chip" data-a="ph" data-v="R">خام خارج</button></div>`;
  const MSG = {
    read: ['صورة الوصل', 'عم اقرا الصورة...', 'ما بدك تنطر؟ اختار شو هي، وكمّل بإيدك.', KD],
    none: ['صورة الوصل', 'ما عرفت شو هالورقة. شو هي؟', 'الخانات بتضل عليك، والصورة قدامك.', KD],
    pay: ['وصل دفع', 'هاد باين وصل دفع.', 'الدفعات ما إلها مكان بهالتطبيق، فما في شي ينكتب منه هون. إذا كان وصل مصنع، اختار شو هو:', KD],
    dye: ['إذن مصبغة', 'هاد باين إذن جاهز من المصبغة.', 'الجاهز بيتسجّل بتطبيق السكنر. شاركه عليه من الواتس. إذا كان وصل مصنع، اختار شو هو:', KD],
    lost: ['صورة الوصل', 'ما وصلت الصورة.', 'جرّب شاركها مرة تانية، أو اختارها من الموبايل.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="pick">اختار صورة</button>'],
    bad: ['صورة الوصل', 'هالملف ما انفتح كصورة.', 'جرّب صورة تانية، أو صوّرها من جديد.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="pick">اختار صورة</button>'],
    off: ['صورة الوصل', 'صورة الوصل مطفية بهالموبايل.', 'بتشغّلها من هون، أو من الإعدادات.', '<button class="btn p" style="width:100%;margin-top:12px" data-a="ph" data-v="on">شغّلها وافتح الصورة</button>'],
    ro: ['صورة الوصل', 'هالموبايل بيشوف بس، وما بيسجّل.', 'صاحب التطبيق بيسمحله يسجّل من «إخواتي».', '']
  };
  const formOf = F => { const x = MSG[F.m || P?.st] || MSG.none; return { title: x[0], nofoot: 1, body: `<p class="lead" style="margin-top:8px" role="status">${x[1]}</p><p class="sub">${x[2]}</p>${x[3]}` }; };

  /* ---------- فوق الخانات ---------- */
  const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.500h3.200L9 6h6l1.800 2.500H20V19H4z"/><circle cx="12" cy="13.200" r="3.400"/></svg>';
  const B = (v, t) => `<button class="chip" data-a="ph" data-v="${v}">${t}</button>`;
  function put() { // بعد كل رسم للشباك
    const F = A?.form, sh = A?.sh; if (!F || !on() || sh.hidden) return; const mv = F.kind === 'move' && !F.id && !F.to;
    if (!(P && !F.m && (F.kind === 'ph' || (mv && F.ph)))) { if (mv && A.can()) sh.querySelector('.shb').insertAdjacentHTML('afterbegin', `<div class="phn">${`<button class="chip" data-a="ph" data-v="pick">${CAM}صورة الوصل</button>`}${P || last ? B('last', 'آخر صورة') : ''}</div>`); return; }
    const ty = !!A.pad(), top = sh.querySelector('.sht'), bar = document.createElement('div'); bar.className = 'phb';
    if (P.hide) { bar.innerHTML = B('show', 'بيّن الصورة') + B('del', 'احذف الصورة'); top.after(bar); }
    else {
      const v = view(); v.style.height = Math.round(ty ? Math.max(104, Math.min(innerHeight * .4, innerHeight * .94 - A.padH() - 170)) : Math.max(150, Math.min(innerHeight * .32, 400))) + 'px'; top.after(v);
      if (ty) look(A.pad() === 'doc' ? 'no' : A.pad() === 'kg' ? 'kg' : 'all'); else { bar.innerHTML = B('kg', 'الوزن') + B('all', 'كاملة') + B('hide', 'خبّيها') + B('del', 'احذفها'); v.after(bar); look(P.k); }
    }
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
    if (!P || !box) return; const W = box.clientWidth, H = box.clientHeight, o = P.out || {}; P.k = k; if (!W) return; if (P.keep[k] && !again) { [P.s, P.x, P.y] = P.keep[k]; return fit(); }
    let b = [0, 0, 1]; if (k === 'kg') b = o.kind === 'yarn' ? [0, .08, 1] : o.at ? [Math.max(0, o.at[0] - .3), Math.max(0, o.at[1] - .06), Math.min(1, o.at[0] + .3)] : o.nb ? [0, Math.max(0, o.nb[1] - .02), 1] : [0, .1, 1]; if (k === 'no') b = o.nb ? [Math.max(0, o.nb[0] - .12), Math.max(0, o.nb[1] - .05), Math.min(1, o.nb[2] + .12)] : [0, 0, 1];
    P.s = W / (P.w * (b[2] - b[0])); P.x = -b[0] * P.w * P.s; P.y = -b[1] * P.h * P.s; fit();
  }
  function fit() { const W = box.clientWidth, H = box.clientHeight, w = P.w * P.s, h = P.h * P.s; P.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, P.x)); P.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, P.y)); const i = box.firstChild; i.style.width = P.w + 'px'; i.style.transform = `translate(${P.x}px,${P.y}px) scale(${P.s})`; }
  addEventListener('resize', () => { if (P && box?.isConnected) A.sheet(); });

  /* ---------- الأزرار ---------- */
  let inp = null;
  function pick() {
    if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; inp.id = 'phf'; inp.onchange = () => { const f = inp.files?.[0]; if (f) open(f); }; document.body.append(inp); }
    inp.value = ''; inp.click();
  }
  const cached = () => store(c => c.match('photo')).then(async r => { if (!r) return null; const at = +r.headers.get('x-at') || Date.now(); if (Date.now() - at > DAY) { store(c => c.delete('photo')); return null; } return r.blob(); }).catch(() => null);
  const again = async () => { const b = await cached(); b ? open(b, true) : A.openSheet({ kind: 'ph', m: 'lost' }); };
  function act(v) {
    if (v === 'pick') return pick(); if (v === 'S' || v === 'R') return start(v); if (v === 'on') { flip('fy-ph'); return A.closeThen(again); }
    if (v === 'last') { if (!P) return again(); if (P.st === 'ok') return start(P.out.kind === 'yarn' ? 'S' : 'R'); A.form = { kind: 'ph' }; return A.sheet(); }
    if (v === 'del') { drop(); const F = A.form; if (F.kind === 'ph') return A.closeTo(0); delete F.ph; F.phx = 1; return A.sheet(); }
    if (v === 'hide' || v === 'show') { P.hide = v === 'hide'; return A.sheet(); } if (v === 'more') { A.form.phx = 1; return A.sheet(); } look(v, true);
  }

  /* ---------- لصق رقم منسوخ ---------- */
  // اللي حوالين الرقم بيروح (فراغات، «كيلو»، فواصل الآلاف، أرقام عربية). اللي مو رقم واحد أو جمع بيرجع null، وما بيتغيّر شي. c: نوع الخانة متل app.js
  function clean(t, c) {
    t = String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\u00a0/g, ' ').trim(); if (!t || t.length > 200) return null;
    let u = t.replace(/(كيلو\s*غ?ج?رام|كيلو|كغم|كجم|كغ|كج|kgs?|علبة|علب|رقم|وصل|إذن|اذن|رسالة)\.?/gi, ' ').replace(/^[\s#:•]+|[\s:.]+$/g, '');
    if (c === 1) return /^\d{1,10}$/.test(u) ? u.replace(/^0+(?=\d)/, '') : null; if (c === 5) return /^\d{1,4}\s*(\/\s*\d{1,4})?$/.test(u) ? u.replace(/\s/g, '') : null;
    u = u.replace(/٫/g, '.').replace(/[٬،]/g, ',').replace(/\s*\+\s*/g, '+');
    const p = u.split('+').map(x => { if (/^\d{1,3}([ ,]\d{3})+(\.\d+)?$/.test(x)) return x.replace(/[ ,]/g, ''); return /^\d+([.,]\d+)?$/.test(x) ? x.replace(',', '.') : null; });
    if (p.some(x => x === null || +x >= 1e6)) return null; u = p.map(x => String(Math.round(+x * 100) / 100)).join('+'); return u.length > 160 || (c === 3 && !/^\d{1,6}$/.test(u)) || (c === 2 && u.includes('.')) ? null : u;
  }

  /* ---------- البداية: بعد ما ينفتح القفل ---------- */
  function boot(a) {
    A = a; const n = shared; shared = -1; if (n === 0) return A.openSheet({ kind: 'ph', m: 'lost' });
    if (n > 0) { if (!A.can()) { drop(); return A.openSheet({ kind: 'ph', m: 'ro' }); } if (!on()) return A.openSheet({ kind: 'ph', m: 'off' }); return again(); }
    if (on()) cached().then(b => { last = !!b; });
  }
  const row = (k, t, s) => `<button class="mv" data-a="phsw" data-v="${k}" role="switch" aria-checked="${get(k)}"><span><b>${t}</b><small>${s}</small></span><i class="swt"></i></button>`;
  const rows = () => `<div class="fd"><span class="lb">على هالموبايل</span><div class="grp">${row('fy-ph', 'صورة الوصل', 'مشاركة من الواتس، وبتضل فوق الخانات')}${row('fy-paste', 'زر «لصق» بلوحة الأرقام', 'للرقم اللي نسخته')}</div></div>`;
  return { boot, put, act, drop, form: formOf, rows, flip, pasteOn, clean, get P() { return P; } };
})();

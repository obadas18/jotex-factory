{
const $ = id => document.getElementById(id), v = $('v'), sh = $('sh'), pad = $('pad'), veil = $('veil'), toast = $('toast');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = x => (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: 2 });
const N = x => `<bdi>${num(x)}</bdi>`, KG = x => `<bdi>${num(x)}</bdi> كيلو`, P = x => `<bdi>${x.toFixed(1)}%</bdi>`;
const DN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const yr = d => d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear();
const dm = s => { const d = pd(s); return `${d.getDate()} ${MN[d.getMonth()]}${yr(d)}`; };
const day = s => !s ? 'بلا تاريخ' : s === ago(0) ? `اليوم، ${dm(s)}` : s === ago(1) ? `أمس، ${dm(s)}` : `${DN[pd(s).getDay()]} ${dm(s)}`;
const near = s => !s ? 'بلا تاريخ' : s === ago(0) ? 'اليوم' : s === ago(1) ? 'أمس' : dm(s);
const B = (x, s = num(x)) => `<bdi${x < 0 ? ' class="neg"' : ''}>${s}</bdi>`, unk = t => !!db.T.find(x => x.id === t)?.u;
const NOKG = '<span style="font-size:15px;color:var(--warn)">ناقص وزنه</span>';
const boxes = n => n === 1 ? 'علبة' : n === 2 ? 'علبتين' : `${N(n)} ${n < 11 ? 'علب' : 'علبة'}`;
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const MODE = { mark: 'ترصيد: علامة', fix: 'ترصيد: تظبيط الوزن', zero: 'ترصيد: تصفير' };

// الملاحظات بالتطبيق بس، ما بتترحّل على إكسل
const NI = '<svg class="ni" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="ملاحظة"><path d="M5 4h14v11l-5 5H5zM19 15h-5v5M8.500 8.500h7M8.500 12h4"/></svg>', NT = t => t ? `<small class="nt">${NI}${esc(t)}</small>` : '';
// مين سجّل: U = [{id, n, w: 1 بيسجّل}]، ورقم 0 هو صاحب الشغل. اللي بلا by جاي من ملفاته
const team = () => db.U.filter(u => u.id && !u.x), who = () => db.U.find(u => u.id === ui.me), whoT = x => x?.by === undefined ? '' : `سجّلها: ${x.by === ui.me ? 'أنا' : esc(db.U.find(u => u.id === x.by)?.n || '')}`, BY = x => whoT(x) && `<small class="by">${whoT(x)}</small>`, sign = (o, old) => { const by = old ? old.by : ui.me; if (by !== undefined) o.by = by; return o; };
// صاحب الشغل بس بيشوف «إخواتي». لما يصير الدخول من السيرفر، بيبعت me: {id, owner}، وبلاها ما حدا بيتعامل كصاحب الشغل. بلا سيرفر (تجربة) ما في طريقة نعرف مين فاتح
const OWNER = REAL.me ? REAL.me.owner === true : !(typeof ENDPOINT === 'string' && ENDPOINT);
const V = 8, clone = x => JSON.parse(JSON.stringify(x));
let db = link(clone({ Z: [], Y: [], H: [], C: [], ...REAL })), ui = { me: 0, dh: 0, dt: 'in', r: 0, ro: false, view: 'home', f: 0, t: 0, tab: 'mv', all: false, p: 0, pt: 0, kb: 0 }, form = null, pk = null, undo = null, tt = 0;
const col = t => `var(--c${Math.min(t, 4)})`, fn = id => db.F.find(f => f.id === id)?.n || '', tn = id => db.T.find(t => t.id === id)?.n || '', pn = id => db.P.find(p => p.id === id)?.n || 'بلا مصدر';
// لوين طلع
const TO = { sale: 'بيع', fac: 'لمصنع تاني', src: 'للمورّد', me: 'لعندي', oth: 'غير هيك' };
const toT = m => m.to === 'sale' ? `بيع لـ ${esc(m.who || '')}` : m.to === 'fac' ? `لـ ${esc(fn(m.tf))}` : m.to === 'src' ? `للمورّد ${esc(pn(m.p))}` : m.to === 'oth' ? esc(m.why || '') : TO[m.to] || '';
const acc = (f, t) => account(db, f, t);
const accs = (f, t) => typesOf(db, f).filter(x => !t || x.id === t).map(x => acc(f, x.id));
const settlesOf = (f, t) => db.M.filter(m => m.k === 'T' && m.f === f && (!t || touches(m, f, t))).sort(byTime).reverse();

/* ---------- المتذكّر بهالجهاز: آخر مصدر وآخر نوع خيط، والأسماء اللي انكتبت ---------- */
let mem = { p: '', t: '', P: [], T: [] };
try { const m = JSON.parse(localStorage.getItem('fy-last') || '{}'); for (const k in mem) if (typeof m[k] === typeof mem[k] && Array.isArray(m[k]) === Array.isArray(mem[k])) mem[k] = m[k]; } catch (e) {}
const keep = () => { try { localStorage.setItem('fy-last', JSON.stringify(mem)); } catch (e) {} };
const names = { p: 'P', t: 'T' };
const byName = (k, n) => exact(db[names[k]].filter(x => !x.del), n || '')?.id || 0;
const mk = (k, n) => k === 't' ? (y => ({ n: yarnName(y), ...y }))(yarnOf(n)) : { n };
const known = () => { for (const k of ['P', 'T']) for (const n of mem[k]) if (typeof n === 'string' && n && !exact(db[k], n)) db[k].push({ id: Math.max(0, ...db[k].map(x => x.id)) + 1, ...mk(k.toLowerCase(), n.slice(0, 40)) }); };
const remember = (k, id) => { if (!form || form.id || !names[k] || !id || (k === 't' && (unk(id) || form.kind !== 'move'))) return; { const x = db[names[k]].find(x => x.id === id); mem[k] = x.no || x.n; } keep(); };

/* ---------- صور ---------- */
function spool(t, kg, max) {
  const h = max > 0 ? Math.max(0, kg) / max * 82 : 0, w = y => 33 - y / 82 * 9, b = 100, top = b - h, c = col(t), id = 'sp' + t;
  return `<svg viewBox="0 0 88 112" aria-hidden="true"><defs><linearGradient id="${id}g"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
<pattern id="${id}p" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="M0 3.5h7" stroke="#fff" stroke-opacity=".34" stroke-width="1"/></pattern><pattern id="${id}q" width="7" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><path d="M0 4.5h7" stroke="#000" stroke-opacity=".12" stroke-width="1"/></pattern></defs>
<ellipse cx="44" cy="103" rx="38" ry="6" fill="#000" opacity=".09"/>
<path d="M36.5 8 34 102a10 3 0 0 0 20 0L51.5 8z" style="fill:var(--tube)"/><path d="M46 8 48 104a10 3 0 0 0 6-2L51.5 8z" style="fill:var(--tube2)"/><ellipse cx="44" cy="8" rx="7.5" ry="2.6" style="fill:var(--tube2)"/>
${h > .5 ? ['fill:' + c, `fill:url(#${id}p)`, `fill:url(#${id}q)`, `fill:url(#${id}g)`].map(s => `<path style="${s}" d="M${44 - w(h)} ${top}L${44 - w(0)} ${b}a${w(0)} 6 0 0 0 ${2 * w(0)} 0L${44 + w(h)} ${top}z"/>`).join('') + `<ellipse cx="44" cy="${top}" rx="${w(h)}" ry="5" style="fill:${c}"/><ellipse cx="44" cy="${top}" rx="${w(h)}" ry="5" fill="#fff" opacity=".28"/>${top > 13 ? `<path d="M36.4 ${top - 3}h15.2v3a7.6 2.4 0 0 1-15.2 0z" style="fill:var(--tube)"/>` : ''}` : ''}</svg>`;
}
const seg = (w, c, y = 1) => w > 0 ? `<i class="${y ? 'yarn' : ''}" style="width:${w.toFixed(2)}%;--c:${c}"></i>` : '';

/* ---------- الشاشات ---------- */
function yarn() {
  const all = db.T.map(t => ({ t, kg: r2(db.F.reduce((s, f) => s + acc(f.id, t.id).bal, 0)) })).filter(x => !x.t.del && db.M.some(m => m.k !== 'T' && partOf(m, x.t.id) !== null));
  if (ui.ht && !all.some(x => x.t.id === ui.ht)) ui.ht = 0;
  const main = all.filter(x => x.t.id <= 3), oth = all.filter(x => x.t.id > 3).sort((a, b) => !!a.t.u - !!b.t.u || b.kg - a.kg), minus = all.some(x => x.kg < 0);
  const max = Math.max(...main.map(x => x.kg), 1), tot = r2(all.filter(x => !ui.ht || x.t.id === ui.ht).reduce((s, x) => s + x.kg, 0));
  const rows = db.F.filter(f => !f.del).map(f => ({ f, ty: typesOf(db, f.id).filter(t => !t.del && (!ui.ht || t.id === ui.ht)).map(t => ({ t, kg: acc(f.id, t.id).bal })) }))
    .filter(x => !ui.ht || x.ty.length).map(x => ({ ...x, kg: r2(x.ty.reduce((s, y) => s + y.kg, 0)) })).sort((a, b) => b.kg - a.kg);
  const top = Math.max(...rows.map(r => r.kg), 1);
  const why = tot < 0 ? 'الخام الخارج أكتر من الخيط الداخل المسجّل، يعني في وصولات خيط ناقصة.' : 'فيه الخيط اللي لسا عندهن، ومعه هالك لسا ما ترصّد.';
  return `<section class="hero"><div class="w homeh"><div><p class="lead">الباقي عند المصانع${ui.ht ? '، ' + esc(tn(ui.ht)) : ''}</p>${minus && !ui.ht ? '<p class="sub">بالكيلو، كل نوع خيط لحاله. الرقم الأحمر يعني طلع خام أكتر من الخيط المسجّل.</p>' : `<div class="big">${B(tot)}<small>كيلو خيط</small></div><p class="sub">${why}</p>${ui.ht ? '<button class="lnk" data-a="rename">تعديل اسم الخيط، أو حذفه</button>' : ''}`}</div>
<div><div class="spools ${ui.ht ? 'off' : ''}" style="--k:${Math.min(main.length, 4)}">${main.map(x => `<button class="sp" data-a="ht" data-t="${x.t.id}" aria-pressed="${ui.ht === x.t.id}">${spool(x.t.id, x.kg, max)}<span>${esc(x.t.n)}</span><strong>${B(x.kg)}</strong></button>`).join('')}</div>
${oth.length ? `<div class="oth">${oth.map(x => x.t.u ? `<button data-a="go" data-v="raw"><span>${esc(x.t.n)}<small>اضغط واختار النوع</small></span><strong>${N(-x.kg)}</strong></button>` : `<button data-a="ht" data-t="${x.t.id}" aria-pressed="${ui.ht === x.t.id}"><span>${esc(x.t.n)}</span><strong>${B(x.kg)}</strong></button>`).join('')}</div>` : ''}</div></div></section>
<div class="w"><button class="btn wh bay" data-a="stmt" data-f="0" data-t="${ui.ht || 0}">بيان الحركة${ui.ht ? '، ' + esc(tn(ui.ht)) : ''}</button><div class="two" style="margin-top:8px;max-width:640px"><button class="btn" style="background:var(--card);box-shadow:var(--sh)" data-a="go" data-v="src">المصادر</button><button class="btn" style="background:var(--card);box-shadow:var(--sh)" data-a="go" data-v="waste">الهالك</button></div><div class="sec"><h2>المصانع</h2>${ui.ht ? '<button data-a="ht" data-t="0">كل أنواع الخيط</button>' : '<span>الباقي بالكيلو</span>'}</div>
<div class="list">${rows.map(r => {
    const s = settlesOf(r.f.id, ui.ht)[0];
    return `<button class="f" data-a="fac" data-f="${r.f.id}"><span class="r"><span class="nm">${esc(r.f.n)}</span><span class="kg">${B(r.kg)}</span></span>
<span class="track">${r.ty.map(y => seg(Math.max(0, y.kg) / top * 100, col(y.t.id))).join('')}</span>
<span class="ft"><span class="keys">${r.ty.map(y => `<span style="--c:${col(y.t.id)}"><i class="dot"></i>${esc(y.t.n)}${r.ty.length > 1 ? ` <b>${B(y.kg)}</b>` : ''}</span>`).join('') || 'لسا ما في حركات'}</span>
<span class="last">${s ? `آخر ترصيد ${near(s.d)}` : 'لسا ما ترصّدتو'}</span></span></button>`;
  }).join('')}</div>${cover()}</div>`;
}

const cnt = c => c === 1 ? 'وصل واحد' : c === 2 ? 'وصلين' : `${N(c)} ${c < 11 ? 'وصولات' : 'وصل'}`;
const srcList = l => l.length ? `<div class="sec"><h2>الخيط الداخل حسب المصدر</h2></div><div class="wr">${l.map(x => `<div><div class="r"><b>${esc(pn(x.p))}</b><span><strong>${N(x.kg)}</strong> <small style="display:inline">كيلو</small></span></div><small>${[x.n && boxes(x.n), cnt(x.c), x.z && 'ناقص وزن'].filter(Boolean).join(' · ')}</small></div>`).join('')}</div>` : '';
const cover = () => `<div class="cov"><h2>شو بتغطي هالأرقام</h2><p>${esc(db.cover?.txt || 'الأسماء والأرقام هون مخترعة للتجربة بس.')}</p><p>الحركات اللي بتسجّلها ما بتنحفظ لما تسكّر الصفحة. بيضل بس آخر مصدر وآخر نوع خيط اخترتهن.</p></div>`;

/* ---------- خام لسا بلا نوع خيط، واللي نوعه تقدير ---------- */
const guessed = f => db.M.filter(m => (!f || m.f === f) && m.g && unkPart(db, m) === null).sort(byTime).reverse(), pkg = m => unkPart(db, m) ?? partOf(m, m.g);
const lost = f => db.M.filter(m => (!f || m.f === f) && unkPart(db, m) !== null).sort(byTime).reverse(), lkg = l => r2(l.reduce((s, m) => s + pkg(m), 0));
const perms = n => n === 1 ? 'إذن واحد' : n === 2 ? 'إذنين' : `${N(n)} ${n < 11 ? 'أذونات' : 'إذن'}`;
function rawView() {
  const grp = get => db.F.map(f => ({ f, l: get(f.id) })).filter(x => x.l.length).sort((a, b) => lkg(b.l) - lkg(a.l)), all = lost(), gs = grp(guessed);
  const list = (g, id) => g.map(x => `<div class="sec" id="${id}${x.f.id}"><h2>${esc(x.f.n)}</h2><span>${perms(x.l.length)} · ${KG(lkg(x.l))}</span></div><div class="grp">${x.l.map(m => `<button class="mv" data-a="pickt" data-id="${m.id}"><span><b>${m.doc ? `إذن <bdi>${esc(m.doc)}</bdi>` : 'بلا رقم إذن'}</b><small>${near(m.d)}${m.fb ? ` · مكتوب: ${esc(m.fb)}` : ''}</small></span><span class="q">${N(pkg(m))}<small style="color:var(--ac)">${id === 'g' ? 'اختار الخيط' : `<i class="dot" style="--c:${col(m.g)}"></i>${esc(tn(m.g))}`}</small></span></button>`).join('')}</div>`).join('');
  return `<section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="yarn" aria-label="رجوع للمصانع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>نوع خيط الخام</h1></div><p class="lead">خام لسا بلا نوع خيط</p><div class="big">${N(lkg(all))}<small>كيلو</small></div>
<p class="sub">${all.length ? `${perms(all.length)} من ورق المصابغ. ما انحط نوعهن لأن المصنع ما دخل له خيط قبلهن، أو لأن القماش مو معروف. اضغط على الإذن واختار.` : 'كل الخام صار إله نوع خيط.'}</p></div></section>
<div class="w">${list(grp(lost), 'g')}${gs.length ? `<p class="sub" style="margin:30px 4px 0"><b style="color:var(--ink);font-size:17px">نوعهن تقدير</b><br>توزّعوا حسب الخيط اللي دخل المصنع وتاريخه. اضغط على أي إذن لتغيّره.</p>${list(gs, 'q')}` : ''}</div>`;
}
function picktForm() {
  const F = form, m = db.M.find(m => m.id === F.id), isG = unkPart(db, m) === null, l = isG ? guessed(m.f) : lost(m.f), use = F.every ? l : [m], add = use.filter(x => !(isG && x.g === F.t)), bal = F.t ? account(db, m.f, F.t).bal : 0;
  F.use = use.map(m => m.id);
  return { title: `${m.doc ? `إذن ${esc(m.doc)}` : 'إذن بلا رقم'}، ${esc(fn(m.f))}`, ok: !!F.t, del: '', save: use.length > 1 ? `حفظ لـ ${perms(use.length)}` : 'حفظ',
    body: `<div class="ln" style="margin-top:6px"><strong style="font-size:30px">${N(lkg(use))}</strong> كيلو خام</div><p class="sub">${F.every ? perms(use.length) : `${near(m.d)}${m.fb ? ` · مكتوب بالورقة: ${esc(m.fb)}` : ''}`}</p>
<div class="fd"><span class="lb">من أي خيط؟</span>${chips('t', db.T.filter(t => !t.u), 'نوع جديد')}</div>${l.length > 1 ? `<div class="two" style="margin-top:16px"><button class="chip" data-a="every" data-v="0" aria-pressed="${!F.every}">هالإذن بس</button><button class="chip" data-a="every" data-v="1" aria-pressed="${!!F.every}">كل أذوناته (${l.length})</button></div>` : ''}
${F.t ? `<div class="res">${add.length ? `رصيده من ${esc(tn(F.t))} ${N(bal)}، وبيصير <b>${KG(r2(bal - lkg(add)))}</b>` : `محسوب على ${esc(tn(F.t))}`}</div>` : ''}` };
}

/* ---------- المصادر والتثبيتات ---------- */
const kinds = p => db.T.filter(t => !t.u && (db.K.some(k => k.p === p && k.t === t.id) || db.M.some(m => m.k === 'S' && (m.p || 0) === p && m.t === t.id)));
const opens = p => db.K.filter(k => k.p === p && !k.close).sort(byTime).map(k => booking(db, k));
const bar = (b, c) => `<div class="track">${seg(Math.min(100, b.k.kg ? (b.drawn - b.back) / b.k.kg * 100 : 0), c)}</div>`;
const leftTxt = x => x < 0 ? 'سحبت زيادة عن التثبيت' : 'الباقي إلك';
function srcs() {
  const l = [...db.P.filter(p => !p.del).map(p => p.id), 0].map(p => ({ p, s: sources(db).find(x => x.p === p), o: opens(p), k: db.K.some(k => k.p === p) })).filter(x => x.s || x.k), o = l.flatMap(x => x.o), left = r2(o.reduce((s, b) => s + b.left, 0));
  return `<section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="yarn" aria-label="رجوع للمصانع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>المصادر</h1></div><p class="lead">الباقي إلك عندهن</p><div class="big">${o.length ? `${B(left)}<small>كيلو خيط</small>` : '<small>ما في تثبيت مفتوح</small>'}</div>
<p class="sub">من الكميات اللي ثبّتها ولسا ما سحبتها. كل وصل خيط داخل بينزل من تثبيت مصدره لحاله.</p><div class="acts" style="grid-template-columns:1fr 1fr"><button class="btn p" data-a="book">تثبيت جديد</button><button class="btn" data-a="new" data-k="S">خيط داخل</button></div></div></section>
<div class="w"><div class="sec"><h2>المصادر</h2><span>كل الخيط اللي طلع منهن</span></div><div class="list">${l.map(x => `<button class="f" data-a="sr" data-p="${x.p}"><span class="r"><span class="nm">${esc(pn(x.p))}</span><span class="kg">${N(x.s?.kg || 0)}<small>كيلو</small></span></span><span class="last">${x.s ? [x.s.n && boxes(x.s.n), cnt(x.s.c), x.s.z && 'ناقص وزن'].filter(Boolean).join(' · ') : 'لسا ما سحبت منه'}</span>${x.o.map(b => `<span class="track" style="background:var(--soft);border-radius:6px;overflow:hidden">${seg(Math.min(100, (b.drawn - b.back) / b.k.kg * 100), col(b.k.t))}</span><span class="keys"><span>${esc(tn(b.k.t))}</span><span>سحبت <b>${N(b.drawn)}</b> من ${N(b.k.kg)}</span>${b.back ? `<span>رجع له <b>${N(b.back)}</b></span>` : ''}<span>${b.left < 0 ? 'زيادة' : 'باقي'} <b>${B(b.left, num(Math.abs(b.left)))}</b></span></span>`).join('')}</button>`).join('')}</div>
<p class="sub" style="margin:18px 4px 0">المصدر ما بيقسم رصيد المصنع. اللي ما إله تثبيت بيبيّن مجموعه بس.</p></div>`;
}
const slipRows = (l, ty) => l.slice().sort(byTime).reverse().map(m => `<button class="mv" data-a="edit" data-id="${m.id}"><span><b>${esc(fn(m.f))}</b><small>${[ty && `<i class="dot" style="--c:${col(m.t)}"></i>${esc(tn(m.t))}`, near(m.d), m.doc && `وصل <bdi>${esc(m.doc)}</bdi>`, m.n && boxes(m.n), m.st && `من ${esc(m.st)}`].filter(Boolean).join(' · ')}</small>${NT(m.note)}${BY(m)}</span><span class="q">${m.kg ? N(m.kg) : NOKG}</span></button>`).join('');
const diffTxt = d => d ? `${d > 0 ? 'زايد' : 'ناقص'} ${KG(Math.abs(d))}` : 'بلا فرق';
function source() {
  const p = ui.p, ty = kinds(p); if (ui.pt && !ty.some(t => t.id === ui.pt)) ui.pt = 0;
  const in_ = x => !ui.pt || x.t === ui.pt, o = opens(p).filter(b => in_(b.k)), c = db.K.filter(k => k.p === p && k.close && in_(k)).sort((a, b) => a.close.d < b.close.d ? 1 : a.close.d > b.close.d ? -1 : b.id - a.id).map(k => booking(db, k));
  const back = db.M.filter(m => m.k === 'Y' && m.to === 'src' && m.p === p && in_(m)).sort(byTime).reverse();
  const free = db.M.filter(m => m.k === 'S' && (m.p || 0) === p && !m.b && in_(m)), all = sources(db, 0, ui.pt).find(x => x.p === p), left = r2(o.reduce((s, b) => s + b.left, 0)), dr = r2(o.reduce((s, b) => s + b.drawn, 0)), rt = r2(o.reduce((s, b) => s + b.back, 0)), bk = r2(o.reduce((s, b) => s + b.k.kg, 0)), cd = r2(c.reduce((s, b) => s + b.diff, 0));
  const one = o.length && o.every(b => b.k.t === o[0].k.t) ? o[0].k.t : 0, per = ty.map(t => ({ t, kg: r2(free.filter(m => m.t === t.id).reduce((s, m) => s + m.kg, 0)) })).filter(x => x.kg);
  const card = b => { const on = ui.kb === b.k.id; return `<div class="bk"><button class="hd" data-a="kb" data-id="${b.k.id}" aria-expanded="${on}"><span class="r"><b>تثبيت ${N(b.k.kg)}</b>${b.k.close ? `<small>${b.diff ? `فرق تصفية ${diffTxt(b.diff)}` : 'بلا فرق'}</small>` : `<strong>${B(b.left, num(Math.abs(b.left)))}</strong>`}</span>${bar(b, col(b.k.t))}<small>${ty.length > 1 ? esc(tn(b.k.t)) + ' · ' : ''}سحبت ${N(b.drawn)} · ${cnt(b.slips.length)}${b.back ? ` · رجع له ${N(b.back)}` : ''} · ${b.k.close ? `من ${dm(b.k.d)} لـ ${dm(b.k.close.d)}، مصفّى` : `من ${dm(b.k.d)}، مفتوح`}</small>${[b.k.note, b.k.close?.note].filter(Boolean).map(n => `<small class="nt" style="display:block">${NI}${esc(n)}</small>`).join('')}${BY(b.k)}</button>
${on ? `<div class="in"><div class="lk"><button class="lnk" data-a="kedit" data-id="${b.k.id}">تعديل التثبيت</button><button class="lnk" data-a="kclose" data-id="${b.k.id}">${b.k.close ? 'تعديل التصفية' : 'تصفية'}</button></div>${slipRows(b.slips) || '<p class="sub" style="padding:0 17px 14px">لسا ما سحبت منه.</p>'}</div>` : ''}</div>`; };
  return `<div class="cols w" style="padding-inline:0"><div class="stick"><section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="src" aria-label="رجوع للمصادر"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>${esc(pn(p))}</h1></div>
${ty.length > 1 ? `<div class="chips" style="margin:4px 0 16px"><button class="chip" data-a="pt" data-t="0" aria-pressed="${!ui.pt}">الكل</button>${ty.map(t => `<button class="chip" data-a="pt" data-t="${t.id}" aria-pressed="${ui.pt === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}</div>` : ''}
${o.length ? `<p class="lead">${leftTxt(left)}${one ? '، ' + esc(tn(one)) : ''}</p><div class="big">${B(left, num(Math.abs(left)))}<small>كيلو</small></div><div class="eq"><div class="track" style="margin-top:16px;background:var(--soft);border-radius:6px;overflow:hidden">${seg(Math.min(100, (dr - rt) / bk * 100), one ? col(one) : 'var(--raw)')}</div><dl><div><dt>${o.length === 1 ? `التثبيت، ${dm(o[0].k.d)}` : 'التثبيتات المفتوحة'}</dt><dd>${N(bk)}</dd></div><div><dt>سحبت</dt><dd><bdi>${dr ? '−' : ''}${num(dr)}</bdi></dd></div>${rt ? `<div><dt>خيط رجع له، انزاد على الباقي</dt><dd><bdi>+${num(rt)}</bdi></dd></div>` : ''}<div class="tot"><dt>${leftTxt(left)}</dt><dd>${B(left, num(Math.abs(left)))}</dd></div></dl></div>`
    : `<p class="lead">كل الخيط اللي طلع منه</p><div class="big">${N(all?.kg || 0)}<small>كيلو</small></div><p class="sub">${all ? `${[all.n && boxes(all.n), cnt(all.c), all.z && 'ناقص وزن'].filter(Boolean).join(' · ')}. ` : ''}ما في تثبيت مفتوح${p ? '' : '، وهدول وصولات ما انكتب مصدرهن'}.</p>`}
${p ? `<div class="acts"><button class="btn" data-a="new" data-k="S">خيط داخل</button><button class="btn" data-a="book">تثبيت جديد</button><button class="btn p" data-a="kclose" data-id="${o[0]?.k.id || 0}" ${o.length ? '' : 'disabled'}>تصفية</button></div>` : ''}</div></section></div>
<div class="w" style="width:100%">${o.length ? `<div class="sec"><h2>${o.length > 1 ? 'التثبيتات المفتوحة' : 'التثبيت المفتوح'}</h2></div>${o.map(card).join('')}` : ''}
${back.length ? `<div class="sec"><h2>خيط رجع له</h2><span>${KG(add(back, 'kg'))}</span></div><div class="grp">${back.map(m => `<button class="mv" data-a="edit" data-id="${m.id}"><span><b>من ${esc(fn(m.f))}</b><small>${esc(tn(m.t))} · ${near(m.d)}${m.n ? ' · ' + boxes(m.n) : ''}${m.b ? '' : ' · بلا تثبيت'}</small>${NT(m.note)}${BY(m)}</span><span class="q">+${N(m.kg)}</span></button>`).join('')}</div><p class="sub" style="margin:10px 4px 0">بينزاد على الباقي إلك من التثبيت. وإذا ما في تثبيت مفتوح، بيضل لحاله.</p>` : ''}
${free.length ? `<div class="sec"><h2>${p ? 'سحبت بلا تثبيت' : 'الوصولات'}</h2><span>${KG(r2(free.reduce((s, m) => s + m.kg, 0)))}</span></div>${per.length > 1 ? `<div class="keys" style="margin:0 4px 10px">${per.map(x => `<span style="--c:${col(x.t.id)}"><i class="dot"></i>${esc(x.t.n)} <b>${N(x.kg)}</b></span>`).join('')}</div>` : ''}<div class="grp">${slipRows(free, ty.length > 1 && !ui.pt)}</div>` : ''}
${c.length ? `<div class="sec"><h2>تثبيتات مصفّاة</h2><span>مجموع الفرق: ${diffTxt(cd)}</span></div>${c.map(card).join('')}<p class="sub" style="margin:14px 4px 0">فرق التصفية مو هالك، وما بيدخل بحساب أي مصنع.</p>` : ''}</div></div>`;
}


function factory() {
  const f = ui.f, ty = typesOf(db, f).filter(t => !t.del || t.id === ui.t);
  if (ui.t && !ty.some(t => t.id === ui.t)) ui.t = 0;
  const as = accs(f, ui.t), s = sum(as), av = r2(s.open + s.sent + s.inn), gone = r2(s.out + s.ret), one = as.length === 1 ? as[0] : null, base = Math.max(av, r2(s.raw + gone), 1);
  const uk = r2(ty.filter(t => t.u).reduce((s, t) => s - acc(f, t.id).bal, 0));
  const rem = ty.filter(t => !ui.t || t.id === ui.t).map(t => ({ t, kg: acc(f, t.id).bal }));
  return `<div class="cols w" style="padding-inline:0"><div class="stick"><section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="yarn" aria-label="رجوع للمصانع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>${esc(fn(f))}</h1></div>
${ty.length > 1 ? `<div class="chips" style="margin:4px 0 16px"><button class="chip" data-a="ft" data-t="0" aria-pressed="${!ui.t}">الكل</button>${ty.map(t => `<button class="chip" data-a="ft" data-t="${t.id}" aria-pressed="${ui.t === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}</div>` : ''}
<p class="lead">الباقي عنده${ty.length === 1 ? '، ' + esc(ty[0].n) : ''}</p><div class="big">${B(s.bal)}<small>كيلو</small></div>
${!ui.t && rem.length > 1 ? `<div class="keys" style="margin-top:8px;font-size:15px">${rem.map(r => `<span style="--c:${col(r.t.id)}"><i class="dot"></i>${esc(r.t.n)} <b>${B(r.kg)}</b></span>`).join('')}</div>` : ''}
<div class="eq"><div class="track" style="margin-top:16px">${seg(Math.min(s.raw, base) / base * 100, 'var(--raw)', 0)}${seg(Math.min(gone, base) / base * 100, 'var(--mut)', 0)}${rem.map(r => seg(Math.max(0, r.kg) / base * 100, col(r.t.id))).join('')}</div>
<dl><div><dt>${one && one.since ? `رصيد البداية، ${dm(one.since)}` : 'رصيد البداية'}</dt><dd>${N(s.open)}</dd></div><div><dt>خيط داخل</dt><dd><bdi>${s.sent ? '+' : ''}${num(s.sent)}</bdi></dd></div><div><dt><i class="dot" style="--c:var(--raw)"></i>خام خارج</dt><dd><bdi>${s.raw ? '−' : ''}${num(s.raw)}</bdi></dd></div>${s.inn ? `<div><dt>خيط من مصنع تاني</dt><dd><bdi>+${num(s.inn)}</bdi></dd></div>` : ''}${s.out ? `<div><dt><i class="dot" style="--c:var(--mut)"></i>خيط خارج</dt><dd><bdi>−${num(s.out)}</bdi></dd></div>` : ''}${s.ret ? `<div><dt><i class="dot" style="--c:var(--mut)"></i>خيط خارج للمورّد</dt><dd><bdi>−${num(s.ret)}</bdi></dd></div>` : ''}<div class="tot"><dt>الباقي</dt><dd>${B(s.bal)}</dd></div></dl>
<p class="sub">${as.length && !s.sent && !s.raw && !gone && !s.inn && as.every(a => a.since) ? 'ترصّدتو على هالرقم، وما في هالك جوّاته.' : s.bal < 0 ? `طلع خام أكتر من الخيط المسجّل إله بـ ${KG(-s.bal)}. ${uk && !ui.t ? '' : 'يعني في وصولات خيط ناقصة.'}` : 'الباقي فيه الخيط اللي لسا عنده والهالك سوا. قديش منه هالك بيبيّن لما ترصّد معه.'}${uk && !unk(ui.t) ? ` ${ui.t ? 'وفي كمان' : 'منه'} ${KG(uk)} خام لسا بلا نوع خيط${ui.t ? '، مو محسوبين هون' : ''}.` : ''}</p>${uk ? '<button class="lnk" data-a="raw">اختار نوع خيطهن</button>' : guessed(f).length ? `<button class="lnk" data-a="raw">نوع الخيط تقدير بـ ${perms(guessed(f).length)}، شوفهن</button>` : ''}</div>
<div class="acts"><button class="btn" data-a="new" data-k="S">خيط داخل</button><button class="btn" data-a="new" data-k="R">خام خارج</button><button class="btn p" data-a="settle">ترصيد</button></div><button class="lnk" data-a="new" data-k="Y">خيط خارج: بيع، نقل، أو للمورّد</button></div></section></div>
<div class="w" style="width:100%"><div class="seg"><button data-a="tab" data-v="mv" aria-pressed="${ui.tab === 'mv'}">بيان الحركة</button><button data-a="tab" data-v="sr" aria-pressed="${ui.tab === 'sr'}">المصادر</button><button data-a="tab" data-v="st" aria-pressed="${ui.tab === 'st'}">الترصيدات</button></div>
${ui.tab === 'mv' ? stmt(f, ui.t) : ui.tab === 'sr' ? srcList(sources(db, f, ui.t)) || '<p class="empty">ما في خيط داخل لهون.</p>' : settles(f, s)}</div></div>`;
}
// بيان الحركة: لمصنع، لخيط، أو للاتنين سوا. كل خيط رصيده لحاله
const RNG = { all: 'الكل', m: 'هالشهر', p: 'الشهر الماضي', r: 'من يوم ليوم' };
const range = () => { const k = ui.rg || 'all', n = new Date(), a = (y, m) => iso(new Date(y, m, 1, 12)), z = (y, m) => iso(new Date(y, m + 1, 0, 12)), y = n.getFullYear(), m = n.getMonth(); return k === 'm' ? [a(y, m), z(y, m)] : k === 'p' ? [a(y, m - 1), z(y, m - 1)] : k === 'r' ? [ui.d1 || '', ui.d2 || ''] : ['', '']; };
function stmt(f, t) {
  const T = db.T.filter(x => t ? x.id === t : db.M.some(m => f ? touches(m, f, x.id) : m.k !== 'D' && (m.k === 'T' ? m.lines.some(l => l.t === x.id) : partOf(m, x.id) !== null)));
  const [d1, d2] = range(), L = T.map(x => ({ t: x, ...between(ledger(db, f, x.id), d1, d2) })).filter(x => t || x.rows.length || x.open), many = L.length > 1;
  const head = `<div class="chips rg row1">${Object.keys(RNG).map(k => `<button class="chip" data-a="rg" data-v="${k}" aria-pressed="${(ui.rg || 'all') === k}">${RNG[k]}</button>`).join('')}</div>${ui.rg === 'r' ? `<div class="g2 rgd"><label>من<input type="date" class="tx" id="d1" max="${ago(0)}" value="${ui.d1 || ''}"></label><label>لـ<input type="date" class="tx" id="d2" max="${ago(0)}" value="${ui.d2 || ''}"></label></div>` : ''}`;
  const rows = L.flatMap(x => x.rows).sort((a, b) => byTime(a.m, b.m) || a.t - b.t).reverse(), show = ui.all ? rows : rows.slice(0, 30);
  if (!L.length) return head + `<p class="empty">${db.M.some(m => !f || m.f === f) ? 'ما في حركات بهالفترة.' : 'لسا ما في حركات. ابدأ بخيط داخل.'}</p>`;
  const sum = L.map(x => `<div class="sm"><p>${many || !f || x.t.del ? `<i class="dot" style="--c:${col(x.t.id)}"></i>${esc(x.t.n)}${x.t.del ? '، محذوف' : ''}` : 'المجموع'}</p>${d1 || x.open ? `<span class="op">الرصيد قبل${d1 ? ` ${dm(d1)}` : ''} ${B(x.open)}</span>` : ''}<span class="n3"><span>داخل<b>${N(x.inn)}</b></span><span>خارج<b>${N(x.out)}</b></span><span>الرصيد<b>${B(x.close)}</b></span></span>${x.adj ? `<span class="op">الترصيد ${x.adj > 0 ? 'زاد' : 'نزّل'} ${N(Math.abs(x.adj))}</span>` : ''}</div>`).join('');
  let h = '', d = null;
  for (const x of show) { const m = x.m; if (m.d !== d) { if (d !== null) h += '</div>'; d = m.d; h += `<p class="day">${day(d)}</p><div class="grp">`; } h += stRow(x, f, many); }
  return `${head}<div class="wr sms">${sum}</div>${show.length ? '<div class="n3 hd3" aria-hidden="true"><span>داخل</span><span>خارج</span><span>الرصيد</span></div>' + h + '</div>' : '<p class="empty" style="margin-top:12px">ما في حركات بهالفترة.</p>'}${rows.length > show.length ? `<button class="more" data-a="all">الحركات الأقدم (${rows.length - show.length})</button>` : ''}`;
}
function stRow(x, f, many) {
  const m = x.m, T = m.k === 'T', s = T && acc(m.f, x.t).settle[m.id], l = T && m.lines.find(l => l.t === x.t);
  const nm = T ? MODE[m.mode] : m.k === 'S' ? 'خيط داخل' : m.k === 'O' ? 'رصيد بداية' : m.k === 'R' ? 'خام خارج' : x.mv ? 'خيط بين مصنعين' : x.inn ? 'خيط داخل' : 'خيط خارج';
  const w = m.k === 'Y' ? x.mv ? `من ${esc(fn(m.f))} لـ ${esc(fn(m.tf))}، ${KG(m.kg)}` : x.inn ? `من ${esc(fn(m.f))}` : `${f ? '' : esc(fn(m.f)) + ' · '}${toT(m)}` : f ? '' : esc(fn(m.f));
  const ex = [many && `<i class="dot" style="--c:${col(x.t)}"></i>${esc(tn(x.t))}`, w, m.k === 'R' && m.to && toT(m), m.doc && (m.k === 'R' ? 'إذن ' : 'وصل ') + `<bdi>${esc(m.doc)}</bdi>`, m.n && boxes(m.n), m.k === 'S' && esc(pn(m.p)), m.g && 'نوعه تقدير', dyeTxt(m), m.st && `من ${esc(m.st)}`, m.parts && `من خام وزنه ${N(accKg(m))}`, m.k === 'R' && m.dw && (m.uw ? `على وزن المصبغة، والمصنع كاتب ${N(m.kg)}` : `المصبغة وزنته ${N(m.dw)}`)].filter(Boolean).join(' · ');
  const more = T ? `${s.diff ? s.isWaste ? `<small class="ws">هالك ${KG(s.waste)}${s.pct != null ? `، ${P(s.pct)}` : ''}</small>` : `<small>${s.diff > 0 ? 'نزل' : 'زاد'} ${KG(Math.abs(s.diff))}، مو هالك</small>` : ''}${l.was !== undefined && r2(l.was - s.was) ? `<small>وقت الترصيد كان ${KG(l.was)}، وبعدها تعدّلت حركة أقدم منه.</small>` : ''}` : '';
  const no = '<b class="z"></b>', a = x.adj;
  return `<button class="mv sr ${T ? 'tr' : ''}" ${tapR(m)}><span class="wt"><b>${nm}</b>${ex ? `<small>${ex}</small>` : ''}${more}${NT(m.note)}${BY(m)}</span><span class="n3"><span><i class="vh">داخل </i>${x.inn || a > 0 ? `<b><bdi>+${num(x.inn || a)}</bdi></b>` : m.k === 'S' ? `<b>${NOKG}</b>` : no}</span><span><i class="vh">خارج </i>${x.out || a < 0 ? `<b><bdi>−${num(x.out || -a)}</bdi></b>` : no}</span><span><i class="vh">الرصيد </i><b>${B(x.bal)}</b></span></span></button>`;
}
function bayan() {
  const f = db.F.some(x => x.id === ui.bf) ? ui.bf : 0, ty = db.T.filter(t => f ? typesOf(db, f).includes(t) : db.F.some(x => typesOf(db, x.id).includes(t))), t = ty.some(x => x.id === ui.bt) ? ui.bt : 0, one = t || (ty.length === 1 ? ty[0].id : 0), ch = (k, l, v) => `<div class="chips row1">${[{ id: 0, n: k === 'bf' ? 'كل المصانع' : 'كل الخيوط' }, ...l].map(x => `<button class="chip" data-a="bsel" data-k="${k}" data-v="${x.id}" aria-pressed="${v === x.id}">${k === 'bt' && x.id ? `<i class="dot" style="--c:${col(x.id)}"></i>` : ''}${esc(x.n)}${x.del ? '، محذوف' : ''}</button>`).join('')}</div>`;
  const bal = one ? r2((f ? [f] : db.F.map(x => x.id)).reduce((s, x) => s + acc(x, one).bal, 0)) : 0;
  return `<div class="bh"><div class="w fh">${BACK('yarn', 'رجوع للمصانع')}<h1>بيان الحركة</h1></div></div><section class="hero" style="padding-top:0"><div class="w"><span class="lb2">المصنع</span>${ch('bf', db.F.filter(x => db.M.some(m => m.f === x.id || m.tf === x.id)), f)}<span class="lb2">الخيط</span>${ch('bt', ty.slice().sort((a, b) => !!a.del - !!b.del), t)}${one ? `<p class="lead" style="margin-top:18px">الباقي هلأ، ${esc(tn(one))}${f ? ' عند ' + esc(fn(f)) : ''}</p><div class="big">${B(bal)}<small>كيلو</small></div>` : ''}</div></section><div class="w" style="padding-top:18px">${stmt(f, t)}</div>`;
}
function settleRow(m, A, full) {
  const ls = m.lines.filter(l => !ui.t || l.t === ui.t);
  return `<button class="st" data-a="edit" data-id="${m.id}"><span class="r"><b>${MODE[m.mode]}</b>${full ? `<span>${day(m.d)}</span>` : ''}</span>${ls.map(l => {
    const s = A(l.t).settle[m.id];
    return `<span class="ln"><span><i class="dot" style="--c:${col(l.t)}"></i>${esc(tn(l.t))}</span>${m.mode === 'mark' ? `<span>الرصيد <strong>${N(s.now)}</strong> كيلو</span>` : `<span>كان <strong>${N(s.was)}</strong> وصار <strong>${N(s.now)}</strong></span>${s.diff ? s.isWaste ? `<span class="ws">هالك ${KG(s.waste)}${s.pct != null ? `، ${P(s.pct)}` : ''}</span>` : `<span>${s.diff > 0 ? 'نزل' : 'زاد'} ${KG(Math.abs(s.diff))}، مو هالك</span>` : ''}`}</span>${l.was !== undefined && r2(l.was - s.was) ? `<span class="note" style="display:block">وقت الترصيد كان ${KG(l.was)}، وبعدها تعدّلت حركة أقدم منه.</span>` : ''}`;
  }).join('')}${m.note ? `<span class="note" style="display:block">${NI}${esc(m.note)}</span>` : ''}${BY(m)}</button>`;
}
function settles(f, s) {
  const c = {}, A = t => c[t] ||= acc(f, t), l = settlesOf(f, ui.t);
  if (!l.length) return '<p class="empty">لسا ما ترصّدتو. أول ترصيد بيبيّن الهالك.</p>';
  return `${s.pct != null ? `<div class="wr" style="margin:12px 0"><div><div class="r"><b>هالكه لهلأ</b><span><span class="k">${KG(s.waste)}</span><strong>${P(s.pct)}</strong></span></div></div></div>` : ''}<div class="list" style="grid-template-columns:minmax(0,1fr)">${l.map(m => settleRow(m, A, true)).join('')}</div>`;
}

function waste() {
  const T = db.T.filter(t => !t.u && db.F.some(f => acc(f.id, t.id).count));
  if (ui.wt && !T.some(t => t.id === ui.wt)) ui.wt = 0;
  const per = db.F.map(f => ({ n: f.n, id: f.id, s: sum(accs(f.id, ui.wt)), c: accs(f.id, ui.wt).length })).filter(x => x.c);
  const all = sum(per.map(p => p.s)), pt = T.filter(t => !ui.wt || t.id === ui.wt).map(t => ({ n: t.n, t: t.id, s: sum(db.F.map(f => acc(f.id, t.id))) }));
  all.pct = all.waste + all.wraw > 0 ? all.waste / (all.waste + all.wraw) * 100 : null;
  const mx = Math.max(...per.concat(pt).map(p => p.s.pct || 0), 1);
  const rows = l => l.slice().sort((a, b) => (b.s.pct ?? -1) - (a.s.pct ?? -1)).map(p => `<div><div class="r"><b>${p.t ? `<i class="dot" style="--c:${col(p.t)}"></i>` : ''}${esc(p.n)}</b>${p.s.pct != null ? `<span><span class="k">${KG(p.s.waste)}</span><strong>${P(p.s.pct)}</strong></span>` : '<span class="k" style="margin:0">لسا ما ترصّد</span>'}</div>${p.s.pct != null ? `<div class="wb"><i style="width:${(p.s.pct / mx * 100).toFixed(1)}%"></i></div>` : ''}</div>`).join('');
  return `<section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="yarn" aria-label="رجوع للمصانع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>الهالك</h1></div><p class="lead">الهالك المعروف${ui.wt ? '، ' + esc(tn(ui.wt)) : ''}</p><div class="big">${all.pct != null ? `<bdi>${all.pct.toFixed(1)}%</bdi><small>${KG(all.waste)}</small>` : '<small>لسا ما في ترصيد</small>'}</div>
<p class="sub">${all.pct != null ? `يعني من كل 100 كيلو خيط انشغلت، راح ${N(r2(Math.round(all.pct * 10) / 10))} هالك. ` : ''}الرقم من الترصيدات بس، ما في نسبة محطوطة سلف.</p>
${T.length > 1 && all.pct != null ? `<div class="chips" style="margin-top:16px"><button class="chip" data-a="wt" data-t="0" aria-pressed="${!ui.wt}">الكل</button>${T.map(t => `<button class="chip" data-a="wt" data-t="${t.id}" aria-pressed="${ui.wt === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}</div>` : ''}</div></section>
${all.pct == null ? '<div class="w"><p class="empty" style="margin-top:22px">أول ما تترصّد مع مصنع، بيبيّن هون هالكه بالكيلو والنسبة.</p></div>' : `<div class="w"><div class="${ui.wt ? '' : 'cols'}"><div><div class="sec"><h2>حسب المصنع</h2></div><div class="wr">${rows(per)}</div></div>${ui.wt ? '' : `<div><div class="sec"><h2>حسب نوع الخيط</h2></div><div class="wr">${rows(pt)}</div></div>`}</div>
<p class="sub" style="margin:16px 4px">غير هاد، في ${KG(sum(per.map(p => p.s)).bal)} باقي عند المصانع، وهالكهن بيبيّن بالترصيد الجاي.</p></div>`}`;
}

/* ---------- التصبيغ: السلسلة، المصابغ، الإذن ---------- */
const SW = [['اسود', '#23252b'], ['كحلي', '#1f3158'], ['ابيض', '#fbfbf9'], ['افويت', '#f1e8d3'], ['سكري', '#f3e9cf'], ['بيج', '#d3b98f'], ['نبيتي', '#74202f'], ['برجندي', '#8a2347'], ['عنابي', '#6a1a2c'], ['كافيه', '#74513a'], ['بني', '#5f3d2a'], ['هافان', '#96613f'], ['عسلي', '#c98f2e'],
  ['فضي', '#b4bac4'], ['رمادي', '#8b919b'], ['روز', '#e79bb1'], ['زهري', '#ee9fbd'], ['زيتوني', '#6d7038'], ['زيتي', '#4d5f2f'], ['جيشي', '#56603f'], ['منت', '#9edcc8'], ['اصفر', '#efc02f'], ['سيمون', '#f2a088'], ['بانجاني', '#53264a'], ['فوشي', '#d23b88'], ['كشمي', '#c79c78'], ['لبني', '#a3c9ea'], ['لحمي', '#eec3a6'], ['الافندر', '#b7a3dc'], ['بترولي', '#1d5a66'], ['احمر', '#c3282d'], ['اخضر', '#2f8a55'], ['ازرق', '#2b62b5'], ['اورنج', '#ea7a2c'], ['انديجو', '#2f3a78']];
const swatch = n => { const p = plain(n || ''); return SW.find(([k]) => p.includes(plain(k)))?.[1] || '#aeb4bf'; };
const hn = id => db.H.find(h => h.id === id)?.n || 'بلا مصبغة', dh = p => p.y?.dh || p.m.dh || 0, rolls = n => n === 1 ? 'توب واحد' : n === 2 ? 'توبين' : `${N(n)} ${n < 11 ? 'أتواب' : 'توب'}`;
const age = d => d ? Math.round((pd(ago(0)) - pd(d)) / 864e5) : -1, ageT = d => { const a = age(d); return a < 0 ? 'بلا تاريخ' : a === 0 ? 'اليوم' : a === 1 ? 'من أمس' : a === 2 ? 'من يومين' : `من ${N(a)} ${a < 11 ? 'أيام' : 'يوم'}`; };
const dn = p => p.m.doc ? `إذن <bdi>${esc(p.m.doc)}</bdi>` : 'إذن بلا رقم', PM = id => dye(db, db.M.find(m => m.id === id));
const CFG = REAL.cfg || {}, HF = CFG.hf || 0; // المصبغة اللي إلها رقم حافظة، من البيانات
const lastDh = f => db.M.filter(m => m.k === 'R' && m.f === f && m.dh).sort(byTime).at(-1)?.dh || 0;
const tapR = m => m.k === 'R' && !m.z && !m.to ? `data-a="perm" data-id="${m.id}"` : `data-a="edit" data-id="${m.id}"`;
const dyeTxt = m => m.k !== 'R' || m.z || m.to ? '' : (p => p.st === 'wait' ? 'ناطر تشكيل' : p.st === 'done' ? 'خلص بالمصبغة' : 'بالمصبغة')(dye(db, m));
const WR = new Set(['new', 'settle', 'edit', 'book', 'kedit', 'kclose', 'rename', 'pickt', 'save', 'del', 'shape', 'rest', 'medit', 'unz', 'rare', 'fixb', 'twow', 'dw']);
const newest = (a, b) => byTime(b.m, a.m);

// شريط القماش: كل لون بحصته من الوزن، واللي رجع منه معبّى
const strip = (p, big) => `<span class="strip${big ? ' b' : ''}">${p.c.length ? p.c.filter(c => c.x.kg || c.k).map(c => `<b style="flex:${Math.max(c.x.kg, c.k, 1)};--k:${swatch(c.x.n)}"><i style="width:${c.st === 'done' ? 100 : Math.min(100, Math.max(c.a, c.k) / (c.x.kg || c.k || 1) * 100).toFixed(1)}%"></i></b>`).join('') + (p.left ? `<b class="no" style="flex:${Math.max(p.left, dyeKg(p.m) * .012)}"></b>` : '') : '<b class="no" style="flex:1"></b>'}</span>`;
const BACK = (view, t) => `<button class="back" data-a="back" data-v="${view}" aria-label="${t}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button>`;
const ICO = {
  yarn: '<path d="M8 4h8M8 20h8M9.5 4v16M14.5 4v16M7 8c3.4 1.6 6.6 1.6 10 0M7 12c3.4 1.6 6.6 1.6 10 0M7 16c3.4 1.6 6.6 1.6 10 0"/>',
  raw: '<ellipse cx="7.5" cy="12" rx="3" ry="6.5"/><path d="M7.5 5.500h9c1.700 0 3 2.900 3 6.500s-1.300 6.500-3 6.500h-9M7.500 10.300v3.400"/>',
  dye: '<path d="M12 3.500c3.600 4.300 5.800 7.300 5.800 10.300a5.800 5.800 0 0 1-11.600 0c0-3 2.200-6 5.800-10.300zM9.300 14.300a2.800 2.800 0 0 0 2.700 2.700"/>',
  ready: '<path d="m4 8 8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4"/>' };
const ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

function chain() {
  const all = permits(db), W = all.filter(p => p.st === 'wait').sort(newest), I = all.filter(p => p.st === 'in'), A = I.filter(p => p.ask && (!ui.me || p.y.by === ui.me)), mo = ago(0).slice(0, 7);
  const y = db.T.filter(t => !t.u).map(t => ({ t, kg: r2(db.F.reduce((s, f) => s + acc(f.id, t.id).bal, 0)) })).filter(x => x.kg).sort((a, b) => b.kg - a.kg), rc = all.flatMap(p => p.c.flatMap(c => c.x.r)).concat(db.cover?.old || []).filter(r => r.d.startsWith(mo));
  const old = I.filter(p => p.m.d).sort((a, b) => byTime(a.m, b.m)), left = add(I, 'rem'), row = (k, a, t, big, unit, sub) => `<button class="ch" ${a}><span class="ci">${ico(k)}</span><span class="ct"><b>${t}</b><small>${sub}</small></span><span class="cn">${big}<small>${unit}</small></span></button>`;
  return `<section class="hero" style="padding-top:8px"><div class="w chain">
${row('yarn', 'data-a="go" data-v="yarn"', 'خيط عند المصانع', y[0] ? B(y[0].kg) : N(0), y[0] ? esc(y[0].t.n) : 'كيلو', y.length > 1 ? `و${y.length === 2 ? 'نوع تاني' : `${N(y.length - 1)} أنواع تانية`}، بالمصانع` : '')}
${row('raw', 'data-a="tb" data-v="wait"', 'خام ناطر تشكيل', N(add(W, 'rem')), 'كيلو', W.length ? perms(W.length) : 'ما في شي ناطر')}
${row('dye', 'data-a="tb" data-v="in"', 'بالمصابغ', N(left), 'كيلو', I.length ? `${perms(I.length)}، أقدمهن ${ageT(old[0]?.m.d)}` : 'ما في شي')}
${row('ready', 'data-a="tb" data-v="done"', 'جاهز خارج', N(r2(add(rc, 'k') - add(db.M.filter(m => m.k === 'D' && m.v === 'fix' && !m.back && m.d.startsWith(mo)), 'kg'))), 'كيلو', `ب${MN[pd(ago(0)).getMonth()]}، ${rolls(add(rc, 'n'))}`)}</div></section>
<div class="w"><div class="cols"><div>${W.length || A.length ? `<div class="sec"><h2>${ui.me ? 'ناطر تشكيل' : 'ناطر منك'}</h2></div><div class="grp">${ui.ro ? '' : A.map(p => `<button class="mv" data-a="perm" data-id="${p.m.id}"><span><b>${dn(p)}، ${esc(fn(p.m.f))}</b><small>في ${KG(p.left)} بلا لون. باقي، ولا فرق وزن؟</small></span><span class="go">حدّد</span></button>`).join('')}${W.map(p => `<button class="mv" data-a="${ui.ro ? 'perm' : 'shape'}" data-id="${p.m.id}"><span><b>${dn(p)}، ${esc(fn(p.m.f))}</b><small>${KG(p.rem)} · ${esc(hn(dh(p)))} · ${near(p.m.d)}</small></span>${ui.ro ? '' : '<span class="go">شكّل</span>'}</button>`).join('')}</div>` : ''}</div>
<div>${old.length ? `<div class="sec"><h2>الأقدم بالمصابغ</h2><button data-a="tb" data-v="in">الكل</button></div><div class="list one">${old.slice(0, 3).map(card).join('')}</div>` : ''}</div></div>
<div class="cov"><p>هي نسخة تجربة، وكل أسمائها وأرقامها مخترعة. اللي بتسجّله فيها ما بينحفظ لما تسكّرها.</p></div>${ui.me ? '' : `<button class="grp mv" style="margin-top:18px" data-a="names"><span><b>الأسماء</b><small>أنواع الخيط، المصانع، المصادر، المصابغ، الألوان. حذف ورجعة.</small></span><span class="go">${GEAR}</span></button>`}</div>`;
}
const GEAR = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>';
function teamForm() {
  return { title: 'إخواتي', ok: true, save: 'حفظ', body: `<p class="sub" style="margin-top:4px">اللي بيسجّل بيشوف كبسة «تسجيل»، وبيعدّل اللي سجّله هو بس. التثبيت والترصيد وتصفير الرصيد إلك لحالك.</p>
${form.u.map((u, i) => `<div class="fd"><label for="u${i}">${u.id ? 'اسم أخوك' : 'اسمك، بيبيّن جنب تسجيلاتك'}</label><div class="colr one"><input class="tx" id="u${i}" data-u="${i}" maxlength="20" autocomplete="off" value="${esc(u.n)}">${u.id && form.u.length > 2 ? `<button class="dl" data-a="udel" data-v="${i}" aria-label="حذف ${esc(u.n)}">حذف</button>` : ''}</div>${u.id ? `<div class="two" style="margin-top:8px" role="group" aria-label="${esc(u.n)}"><button class="chip" data-a="uw" data-i="${i}" data-v="0" aria-pressed="${!u.w}">يشوف بس</button><button class="chip" data-a="uw" data-i="${i}" data-v="1" aria-pressed="${!!u.w}">يسجّل</button></div><button class="lnk" data-a="as" data-i="${i}">شوف الصفحة متل ما بيشوفها ${esc(u.n)}</button>` : ''}</div>`).join('')}
<button class="btn addc" data-a="uadd">+ ضيف أخ</button><p class="sub" style="margin-top:16px">كل تسجيلة بتنكتب عليها مين سجّلها. اللي بلا اسم جاي من ملفاتك. والدخول من موبايلاتهم بيجي مع الحفظ.</p>` };
}
function putTeam() {
  for (const u of form.u) { const n = (u.n || '').trim().replace(/\s+/g, ' '), x = db.U.find(x => x.id === u.id); if (x) Object.assign(x, { n: n || x.n, w: u.w }); else db.U.push({ ...u, n: n || `أخ ${u.id}` }); }
  for (const x of db.U) if (!form.u.some(u => u.id === x.id)) x.x = 1;
}
function saveTeam() { const o = snap(); putTeam(); closeTo(0); draw(); say('انحفظ', o); }
// شو ممنوع بعرض إخواته: «يشوف بس» ولا شي، و«يسجّل» بيعدّل تسجيله هو بس
const MINE = new Set(['settle', 'book', 'kedit', 'kclose', 'rename', 'pickt', 'unz', 'zero', 'team', 'names', 'nask', 'ndel', 'nres', 'cz']);
function deny(b) {
  const a = b.dataset.a, id = +b.dataset.id; if (!ui.me) return false; if (ui.ro) return WR.has(a) || MINE.has(a); if (MINE.has(a)) return true;
  const not = x => !!x && x.by !== ui.me;
  if (['edit', 'medit', 'fixb', 'twow', 'dw'].includes(a) && id) return not(db.M.find(m => m.id === id)); if (a === 'shape' || (a === 'rest' && id)) return not(db.Y.find(y => y.r === id));
  return false;
}
function gate(root) {
  if (!ui.me) return; for (const b of root.querySelectorAll('[data-a]')) if (deny(b)) { if (['edit', 'pickt', 'twow'].includes(b.dataset.a)) b.classList.add('na'); else (b.closest('.ask') || b).hidden = true; }
  for (const g of root.querySelectorAll('.acts')) { const n = [...g.children].filter(x => !x.hidden).length; g.hidden = !n; if (n) g.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`; }
}
// شو أجا وشو ما أجا: للعرض بس، والتسكير على مجموع الإذن
const MK = { done: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', part: '<path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/><circle cx="12" cy="12" r="8"/>', wait: '<circle cx="12" cy="12" r="8"/>', gone: '<path d="M5 12h13M13 7l5 5-5 5"/>' };
const got = c => c.a || c.k, cst = (p, c) => p.st === 'done' && c.st === 'part' ? 'done' : c.st, lastD = c => c.x.r.map(r => r.d).filter(Boolean).sort().at(-1) || '';
const came = p => p.c.filter(c => cst(p, c) === 'done').length, cameT = p => { const n = p.c.filter(c => c.st !== 'gone').length; return n ? `وصل ${N(came(p))} من ${n === 2 ? 'لونين' : n === 1 ? 'لون واحد' : `${N(n)} ${n < 11 ? 'ألوان' : 'لون'}`}` : 'طلع كله'; };
const mark = s => `<svg class="mk ${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MK[s]}</svg>`;
const stT = (p, c) => { const s = cst(p, c); return s === 'done' ? `وصل <b>${N(got(c))}</b>${lastD(c) ? ` · ${near(lastD(c))}` : ''}` : s === 'part' ? `وصل منه ${N(got(c))} · <b>باقي ${N(c.rem)}</b>` : s === 'gone' ? 'طلع بلا صبغ' : `لسا ما وصل · <b>${N(c.need)}</b>`; };
const rowsC = p => `<span class="cols2">${p.c.map(c => `<span class="${cst(p, c)}">${mark(cst(p, c))}<i class="sw" style="--k:${swatch(c.x.n)}"></i><span class="cn2">${esc(c.x.n || 'بلا اسم')}</span><span class="cs">${stT(p, c)}</span></span>`).join('')}</span>`;
const card = (p, _, l) => cardOf(p, l !== undefined && ui.view === 'dye' && p.c.length);
const cardOf = (p, full) => `<button class="f" data-a="perm" data-id="${p.m.id}"><span class="r"><span class="nm">${dn(p)}${p.m.note || p.y?.note || p.c.some(c => c.x.r.some(r => r.note)) ? NI : ''}</span><span class="kg">${p.st === 'done' ? `<small>وصل</small> ${N(p.k)}` : `${N(p.rem)}<small>${p.st === 'wait' ? 'كيلو' : 'باقي'}</small>`}</span></span>${strip(p)}${full ? rowsC(p) : ''}<span class="ft"><span class="keys"><span>${esc(fn(p.m.f))}</span><span>${esc(hn(dh(p)))}</span>${p.st === 'wait' ? '<span>ناطر تشكيل</span>' : ''}${p.fix ? `<span><b>${KG(p.fix)} بالتصليح</b></span>` : ''}${full ? `<span><b>${cameT(p)}</b></span>` : ''}${p.left && p.st !== 'wait' ? `<span style="color:var(--warn);font-weight:700">${KG(p.left)} بلا لون</span>` : ''}</span><span class="last">${p.st === 'done' ? near(p.m.d) : ageT(p.m.d)}</span></span></button>`;

const TAB = { wait: 'ناطر تشكيل', in: 'بالمصبغة', done: 'خلص' };
const dyeSet = () => permits(db).filter(p => !ui.dh || dh(p) === ui.dh);
function dyeList() {
  const l = dyeSet().filter(p => p.st === ui.dt).sort(newest);
  return l.length ? `<div class="list">${l.map(card).join('')}</div>` : `<p class="empty">${ui.dt === 'wait' ? 'كل الأذونات تشكّلت.' : 'ما في أذونات هون.'}</p>`;
}
function findForm() {
  const q = plain(form.q || ''), l = q ? permits(db).filter(p => plain([p.m.doc, fn(p.m.f), p.m.hf, ...p.c.flatMap(c => [c.x.n, c.x.o, ...c.x.r.map(r => r.x)])].join(' ')).includes(q)).sort((a, b) => (plain(b.m.doc || '').startsWith(q) - plain(a.m.doc || '').startsWith(q)) || newest(a, b)) : [];
  return { title: 'دوّر على إذن', nofoot: 1, body: fig('q', 'رقم إذن، كود لون، حافظة، أو إذن مصبغة', '', 0, 1) + (q ? l.length ? `<div class="grp" style="background:var(--soft);box-shadow:none;margin-top:12px">${l.slice(0, 12).map(p => `<button class="mv" data-a="fperm" data-id="${p.m.id}"><span><b>${dn(p)}، ${esc(fn(p.m.f))}</b><small>${p.c.map(c => esc(c.x.n)).join('، ') || 'ناطر تشكيل'}</small></span><span class="q">${p.st === 'done' ? '<small>خلص</small>' : N(p.rem)}</span></button>`).join('')}</div>` : '<p class="empty">ما لقيت شي بهالرقم.</p>' : '') };
}
function dyeView() {
  const all = permits(db), S = dyeSet(), act = S.filter(p => p.st !== 'done'), n = k => S.filter(p => p.st === k).length, one = ui.dh, bal = one ? carry(db, one) : 0;
  const H = db.H.map(h => { const l = all.filter(p => dh(p) === h.id && p.st !== 'done'), by = {}; for (const p of l) { if (!p.c.length) by[''] = (by[''] || 0) + p.base; for (const c of p.c) if (c.st !== 'done') { const k = swatch(c.x.n); by[k] = (by[k] || 0) + c.open; } } return { h, l, kg: add(l, 'rem'), by, b: carry(db, h.id) }; }).filter(x => x.l.length || (!x.h.del && (x.b || x.h.id <= 3)));
  return `<section class="hero"><div class="w"><p class="lead">الباقي ${one ? 'عند ' + esc(hn(one)) : 'بالمصابغ'}</p><div class="big">${N(add(act, 'rem'))}<small>كيلو</small></div><p class="sub">${perms(act.length)}${n('wait') ? `، منهن ${n('wait') === act.length ? 'كلهن' : N(n('wait'))} ناطر تشكيل` : ''}.</p>
<div class="dhs">${H.map(x => `<button data-a="hd" data-v="${x.h.id}" aria-pressed="${one === x.h.id}"><span class="r"><b>${esc(x.h.n)}</b><strong>${N(x.kg)}</strong></span><span class="strip">${Object.entries(x.by).sort((a, b) => b[1] - a[1]).map(([k, w]) => `<b class="${k ? '' : 'no'}" style="flex:${Math.max(1, w)};--k:${k || 'transparent'}"><i style="width:100%"></i></b>`).join('') || '<b class="nil" style="flex:1"></b>'}</span></button>`).join('')}</div>
${one ? `<div class="eq"><dl><div><dt>خام دخل المصبغة، بكسوره</dt><dd>${N(add(S.map(p => p.m), 'kg'))}</dd></div>${add(S, 'back') + add(S, 'move') ? `<div><dt>خام طلع بلا صبغ</dt><dd><bdi>−${num(r2(add(S, 'back') + add(S, 'move')))}</bdi></dd></div>` : ''}<div><dt>خام وصل</dt><dd>${N(add(S, 'a'))}</dd></div><div><dt>جاهز استلمته</dt><dd>${N(add(S, 'k'))}</dd></div>${add(S, 'fix') ? `<div><dt>جاهز بالتصليح</dt><dd>${N(add(S, 'fix'))}</dd></div>` : ''}</dl></div><button class="frac" data-a="frac" data-v="${one}"><span>رصيد الكسور</span><b>${B(bal)}</b><small>${bal ? 'من الأذونات اللي تشكّلت' : 'ما في رصيد'}</small></button>` : `<div class="fracs">${H.filter(x => x.b).map(x => `<button class="frac" data-a="frac" data-v="${x.h.id}"><span>رصيد الكسور، ${esc(x.h.n)}</span><b>${B(x.b)}</b></button>`).join('')}</div>`}</div></section>
<div class="w"><button class="fig" data-a="find" style="margin-top:18px;background:var(--card);box-shadow:var(--sh)"><em>دوّر برقم إذن أو كود لون</em></button><div class="seg" id="dtabs" style="margin-top:12px">${Object.keys(TAB).map(k => `<button data-a="tb" data-v="${k}" aria-pressed="${ui.dt === k}">${TAB[k]} <bdi>${n(k)}</bdi></button>`).join('')}</div><div id="plist" style="margin-top:12px">${dyeList()}</div>
<div class="cov"><h2>كيف بيتسكّر الإذن</h2><p>على مجموع الإذن كله، مو كل لون لحاله. والكسور بتصير برصيد لحالها.</p></div></div>`;
}

function permit() {
  const p = PM(ui.r), m = p.m, D = dh(p), w = p.st === 'wait', yarn = (m.parts ? m.parts.map(x => x.t) : [m.t]).filter(t => !unk(t)).map(t => esc(tn(t))).join(' + ') || 'لسا بلا نوع', ds = p.c.flatMap(c => c.x.r.map(r => r.d)).filter(Boolean).sort(), wr = p.c.filter(c => c.a && c.k), z = r2(add(wr, 'gk') - add(wr, 'a')), onlyFix = p.fix && !p.rem, from = m.k === 'D' && db.M.find(x => x.id === m.r);
  const st = (ok, t, s, a = '') => `<${a ? `button ${a}` : 'div'} class="sp2 ${ok ? 'ok' : ''}"><i></i><span><b>${t}</b><small>${s}</small></span></${a ? 'button' : 'div'}>`;
  return `<div class="cols w" style="padding-inline:0"><div class="stick"><section class="hero" style="padding-top:0"><div class="w"><div class="fh">${BACK('dye', 'رجوع للمصابغ')}<h1>${dn(p)}</h1></div><p class="lead">${w ? 'ناطر تشكيل' : onlyFix ? `بالتصليح عند ${esc(hn(D))}` : p.st === 'done' ? 'خلص، والجاهز وصل' : `الباقي عند ${esc(hn(D))}`}</p><div class="big">${N(p.st === 'done' ? p.k : onlyFix ? p.fix : p.rem)}<small>كيلو</small></div><p class="sub">${esc(fn(m.f))}${m.mc ? `، ماكينة <bdi>${esc(m.mc)}</bdi>` : ''}، ${esc(hn(D))}${m.hf ? `، حافظة <bdi>${esc(m.hf)}</bdi>` : ''}، ${day(m.d)}${from ? `. إجا من ${esc(hn(dh(PM(from.id))))}` : ''}</p>${m.note || p.y?.note ? `<p class="note">${[m.note, p.y?.note].filter(Boolean).map(t => `<span style="display:block">${NI}${esc(t)}</span>`).join('')}</p>` : ''}${strip(p, 1)}
${p.ask ? askBox(p.left, 0, `data-id="${m.id}"`) : ''}
<div class="acts" style="grid-template-columns:1fr 1fr">${w ? `<button class="btn p" data-a="shape" data-id="${m.id}">شكّل الإذن</button><button class="btn" data-a="medit" data-id="${m.id}">تعديل الخام</button>` : `<button class="btn ${p.left ? 'p' : ''}" data-a="shape" data-id="${m.id}">${p.left ? 'كمّل التشكيل' : 'تعديل التشكيل'}</button><button class="btn" data-a="medit" data-id="${m.id}">تعديل الخام</button>`}</div>${m.k === 'R' && !m.dw ? `<button class="lnk" data-a="dw" data-id="${m.id}">ضيف وزن المصبغة</button>` : ''}<button class="lnk" data-a="rare" data-id="${m.id}">حركة تانية: طلع بلا صبغ، نقل، تصليح</button>${!w && D === HF && !m.hf ? `<button class="lnk" data-a="medit" data-id="${m.id}">ضيف رقم الحافظة</button>` : ''}</div></section></div>
<div class="w" style="width:100%">${m.dw ? twoW(p) : ''}${p.c.length ? `<div class="sec"><h2>الألوان، بترتيب تشكيلك</h2><span>${cameT(p)}</span></div>${p.c.map(c => `<div class="bk"><div class="hd"><span class="r"><b><i class="sw" style="--k:${swatch(c.x.n)}"></i>${esc(c.x.n || 'بلا اسم')}</b><span class="stx ${cst(p, c)}">${mark(cst(p, c))}${cst(p, c) === 'done' ? 'وصل' : cst(p, c) === 'part' ? 'وصل منه' : c.st === 'gone' ? 'طلع بلا صبغ' : 'لسا ما وصل'}</span></span><span class="three"><span>تشكّل<b>${N(c.x.kg)}</b></span><span>وصل خام<b>${N(c.a)}</b></span><span>${cst(p, c) === 'done' ? `جاهز<b>${N(c.k)}</b>` : `باقي<b>${N(cst(p, c) === 'wait' ? c.need : c.rem)}</b>`}</span></span><small>${[c.x.m && `رسالة <bdi>${esc(c.x.m)}</bdi>`, m.hf && `حافظة <bdi>${esc(m.hf)}</bdi>`, c.x.o && `أمر <bdi>${esc(c.x.o)}</bdi>`, c.gone && c.st !== 'gone' && `طلع منه ${N(c.gone)} بلا صبغ`, c.fix && `<b>${N(c.fix)} بالتصليح</b>`].filter(Boolean).join(' · ')}</small></div>${c.x.r.length ? `<div class="in">${c.x.r.slice().sort((a, b) => a.d < b.d ? 1 : -1).map(r => `<div class="mv ro1"><span><b>${near(r.d)}${r.q ? '، درجة تانية' : ''}</b><small>${[r.x && `إذن مصبغة <bdi>${esc(r.x)}</bdi>`, r.a ? `خام ${N(r.a)}` : '', r.s && esc(r.s)].filter(Boolean).join(' · ')}</small>${NT(r.note)}${BY(r)}</span><span class="q">${N(r.k)}<small>${r.n ? rolls(r.n) : 'جاهز'}</small></span></div>`).join('')}</div>` : ''}</div>`).join('')}` : ''}${p.c.length > 1 && p.rem && Math.abs(r2(add(p.c, 'rem') - p.rem)) > 1 ? `<p class="sub" style="margin:12px 4px 0">الباقي بالإذن ${KG(p.rem)}، محسوب على مجموع الإذن كله مو كل لون لحاله.</p>` : ''}${p.D.length ? `<div class="sec"><h2>حركات تانية</h2></div><div class="grp">${p.D.slice().sort(byTime).reverse().map(x => dRow(x, p)).join('')}</div>` : ''}${w ? '' : `<div class="sec"><h2>حساب الإذن</h2><span>الجاهز بيتسجّل بالسكنر</span></div><div class="wr"><div class="eq" style="margin:0"><dl><div><dt>${m.dw ? 'وزن الخام بالمصبغة' : 'وزن الإذن'}</dt><dd>${N(dyeKg(m))}</dd></div>${p.back ? `<div><dt>طلع بلا صبغ</dt><dd><bdi>−${num(p.back)}</bdi></dd></div>` : ''}${p.move ? `<div><dt>انتقل لمصبغة تانية</dt><dd><bdi>−${num(p.move)}</bdi></dd></div>` : ''}${w ? '' : `<div><dt>التشكيل</dt><dd>${N(p.sum)}</dd></div>${p.y.use ? `<div class="min"><dt>منهن من رصيد الكسور</dt><dd>${N(p.y.use)}</dd></div>` : ''}${p.left ? `<div><dt>باقي بلا لون</dt><dd style="color:var(--warn)">${N(p.left)}</dd></div>` : ''}${p.frac ? `<div class="min"><dt>كسر، نزل برصيد الكسور</dt><dd>${N(p.frac)}</dd></div>` : ''}${p.diff ? `<div class="min"><dt>فرق وزن بالتشكيل${p.diff < 0 ? '، الألوان أكتر من الإذن' : ''}</dt><dd>${N(Math.abs(p.diff))}</dd></div>` : ''}<div><dt>خام وصل</dt><dd>${N(p.a)}</dd></div><div><dt>جاهز${p.n ? `، ${rolls(p.n)}` : ''}</dt><dd>${N(p.k)}</dd></div>${p.fix ? `<div><dt>جاهز بالتصليح</dt><dd>${N(p.fix)}</dd></div>` : ''}${wr.length ? `<div class="min"><dt>الجاهز عن الخام</dt><dd>${z ? `${z > 0 ? 'زايد' : 'ناقص'} ${N(Math.abs(z))}` : 'متله'}</dd></div>` : ''}`}</dl></div></div>`}<div class="sec"><h2>رحلة الإذن</h2></div><div class="wr trip">${st(1, 'خيط', `${yarn}، عند ${esc(fn(m.f))}`, `data-a="fac" data-f="${m.f}"`)}${st(1, 'خام من المصنع', `${KG(m.kg)}${m.dw ? `، والمصبغة وزنته ${N(m.dw)}` : ''}، ${near(m.d)}${whoT(m) && `. ${whoT(m)}`}`)}${st(!w && !p.left, 'تشكيل', w ? 'لسا ما تشكّل' : `${p.c.length === 1 ? 'لون واحد' : p.c.length === 2 ? 'لونين' : `${N(p.c.length)} ألوان`}، ${KG(p.sum)}${p.left ? `، وباقي ${N(p.left)}` : ''}${whoT(p.y) && `. ${whoT(p.y)}`}`)}${st(p.st === 'done', 'جاهز', p.k ? `${KG(p.k)}، ${ds.length && ds[0] !== ds.at(-1) ? `من ${near(ds[0])} لـ ${near(ds.at(-1))}` : near(ds[0] || '')}` : 'لسا ما وصل شي')}</div>
</div></div>`;
}
// وزن المصنع ووزن المصبغة: كبسة وحدة بتختار حساب المصنع على أنو وزن
const dwT = (kg, dw) => { const z = r2(dw - kg); return z ? `المصبغة ${z > 0 ? 'زايد' : 'ناقص'} ${N(Math.abs(z))} عن المصنع` : 'الوزنين متل بعض'; };
const wChips = (kg, dw, uw, at = '') => `<div class="two">${[[0, 'وزن المصنع', kg], [1, 'وزن المصبغة', dw]].map(([v, t, w]) => `<button class="chip kd" data-a="twow" data-v="${v}" ${at} aria-pressed="${+!!uw === v}"><b>${N(w)}</b><small>${t}</small></button>`).join('')}</div>`;
function twoW(p) {
  const m = p.m, T = db.M.filter(x => x.k === 'T' && x.f === m.f && byTime(x, m) > 0).sort(byTime)[0];
  return `<div class="sec"><h2>وزن الخام</h2><span>${dwT(m.kg, m.dw)}</span></div><div class="wr" style="padding:14px"><div class="fd" style="margin-top:0"><span class="lb">حساب ${esc(fn(m.f))} على أنو وزن؟</span>${wChips(m.kg, m.dw, m.uw, `data-id="${m.id}"`)}</div>${T ? `<p class="hint">في ترصيد بعد هالإذن (${dm(T.d)}). إذا غيّرت الاختيار بيتغيّر حسابه.</p>` : ''}${p.c.length && p.diff < 0 ? `<p class="hint">الألوان زايدة ${KG(-p.diff)} عن وزن المصبغة. ألوانك ضلّت متل ما هي، وفيك تعدّلها من «تعديل التشكيل».</p>` : ''}<button class="lnk" data-a="dw" data-id="${m.id}">تعديل وزن المصبغة</button></div>`;
}
const dRow = (x, p) => { const c = p.c.find(c => c.x.id === x.c), t = [c ? esc(c.x.n) : p.c.length ? 'بلا لون' : '', x.v === 'move' ? '' : x.v === 'back' ? toT(x) : x.back ? `وصل ${near(x.back)}` : 'لسا بالمصبغة', near(x.d), x.n && rolls(x.n)].filter(Boolean).join(' · '); return `<div class="mv ro1"><button data-a="edit" data-id="${x.id}" style="text-align:start"><b>${x.v === 'fix' ? 'جاهز داخل للتصليح' : x.v === 'move' ? `خام لـ ${esc(hn(x.dh))}` : 'خام خارج بلا صبغ'}</b><small>${t}</small>${NT(x.note)}${BY(x)}</button><span class="q">${N(x.kg)}${x.v === 'fix' && !x.back ? `<button class="go" style="font-size:15px" data-a="fixb" data-id="${x.id}">وصل</button>` : ''}</span></div>`; };
const askBox = (l, v, at = '') => `<div class="ask"><b>في ${KG(l)} بلا لون. شو هنن؟</b><div class="two"><button class="chip" data-a="rest" data-v="left" ${at} aria-pressed="${v === 'left'}">باقي، بدي شكّله</button><button class="chip" data-a="rest" data-v="diff" ${at} aria-pressed="${v === 'diff'}">فرق وزن وخلص</button></div></div>`;

/* ---------- شبابيك التصبيغ ---------- */
const kinds4 = k => `<div class="two k3" style="margin-top:6px">${[['S', 'خيط داخل', 'للمصنع'], ['R', 'خام خارج', 'من المصنع للمصبغة'], ['shape', 'تشكيل الإذن', 'بالمصبغة']].map(([v, t, w]) => `<button class="chip kd" data-a="kind" data-v="${v}" aria-pressed="${k === v}"><b>${t}</b><small>${w}</small></button>`).join('')}</div><button class="lnk" data-a="rare">حركة تانية: بيع، نقل، تصليح</button>`;
const newMove = k => k === 'shape' ? { kind: 'shape', gen: 1, r: 0, cs: [], u: 0 } : { kind: 'move', k, f: ui.view === 'f' ? ui.f : 0, p: ui.view === 's' && ui.p ? ui.p : byName('p', mem.p || CFG.src), t: byName('t', mem.t) || 1, d: ago(0), kg: '', doc: '', n: '' };
const RARE = [['Y', 'خيط خارج', 'من المصنع: بيع، لمصنع تاني، للمورّد، لعندي'], ['RX', 'خام خارج، مو للمصبغة', 'من المصنع: بيع، أو لعندي'], ['back', 'خام خارج بلا صبغ', 'من المصبغة: لعندي، للمصنع، بيع'], ['move', 'خام لمصبغة تانية', 'من مصبغة لمصبغة'], ['fix', 'جاهز داخل للتصليح', 'بيرجع للمصبغة لتصلّحه']];
const rareForm = () => ({ title: 'حركة تانية', nofoot: 1, body: `<div class="grp" style="background:var(--soft);box-shadow:none;margin-top:8px">${RARE.filter(x => !form.r || !['Y', 'RX'].includes(x[0])).map(([v, t, w]) => `<button class="mv" data-a="rk" data-v="${v}"><span><b>${t}</b><small>${w}</small></span></button>`).join('')}</div>` });
const newRare = (v, r) => v === 'Y' ? { kind: 'xy', k: 'Y', f: ui.view === 'f' ? ui.f : 0, t: 0, to: '', d: ago(0), kg: '', n: '', doc: '' } : v === 'RX' ? { ...newMove('R'), to: 'sale' } : { kind: 'dy', k: 'D', v, r: r || 0, c: r ? dc1(v, r) : -1, to: '', dh: 0, d: ago(0), kg: '', n: '' };
const pickTo = (l, v) => `<div class="fd"><span class="lb">لوين؟</span><div class="chips">${l.map(([k, t]) => `<button class="chip" data-a="set" data-k="to" data-v="${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</div></div>${v === 'sale' ? txt('who', 'لمين البيع؟') : v === 'oth' ? txt('why', 'شو السبب؟') : ''}`;
const txt = (k, t) => `<div class="fd"><label for="x_${k}">${t}</label><input class="tx" id="x_${k}" data-x="${k}" maxlength="60" autocomplete="off" value="${esc(form[k] || '')}"></div>`, has = k => !!(form[k] || '').trim(), toOk = F => F.to === 'sale' ? has('who') : F.to === 'oth' ? has('why') : !!F.to;
const ch1 = (k, l) => `<div class="chips">${l.map(x => `<button class="chip" data-a="set" data-k="${k}" data-v="${x.id}" aria-pressed="${form[k] === x.id}">${x.c || ''}${esc(x.n)}</button>`).join('')}</div>`, live = (l, k) => l.filter(x => !x.del || form[k] === x.id);
function yForm() {
  const F = form, own = F.f ? typesOf(db, F.f).filter(t => !t.u && (!t.del || t.id === F.t)) : [], kg = total(F.kg); if (F.t && !own.some(t => t.id === F.t)) F.t = 0; if (!F.t && own.length === 1) F.t = own[0].id;
  const m = { id: F.id || db.next, k: 'Y', f: F.f, t: F.t, d: F.d, kg, to: F.to, ...(F.to === 'fac' ? { tf: F.tf } : {}) }, rest = db.M.filter(x => x.id !== F.id), ln = f => { const w = account(db, f, F.t, rest), n = account(db, f, F.t, rest.concat(m)); return { w, n, h: `<div>${esc(fn(f))}: ${kg ? `${N(w.bal)}، وبيصير <b>${KG(n.bal)}</b>` : `عنده هلأ <b>${KG(w.bal)}</b>`}</div>` }; };
  const L = F.f && F.t ? [ln(F.f), ...(F.to === 'fac' && F.tf ? [ln(F.tf)] : [])] : [], late = L.find(l => l.w.lastSettle && F.d < l.w.lastSettle.d);
  let back = ''; if (F.to === 'src' && F.p && F.t && kg) { const c = clone(db), y = { ...m, p: F.p, ...(F.b ? { b: F.b } : {}) }; c.M = c.M.filter(x => x.id !== m.id).concat(y); link(c); const k = c.K.find(k => k.id === y.b); back = k ? `<div class="res" style="margin-top:8px">${k.close ? `التثبيت مصفّى مع ${esc(pn(F.p))}، وفرقه بيتغيّر.` : `الباقي إلك عند ${esc(pn(F.p))} بيصير <b>${KG(booking(c, k).left)}</b>`}</div>` : `<p class="sub" style="margin-top:10px">ما في تثبيت مفتوح لهالخيط عند ${esc(pn(F.p))}، فبيضل لحاله.</p>`; }
  return { title: F.id ? 'تعديل خيط خارج' : 'خيط خارج', ok: F.f && F.t && kg > 0 && toOk(F) && (F.to !== 'fac' || (F.tf && F.tf !== F.f)) && (F.to !== 'src' || F.p), save: F.id ? 'حفظ التعديل' : 'حفظ',
    body: `<div class="fd" style="margin-top:6px"><span class="lb">من أي مصنع؟</span>${ch1('f', live(db.F, 'f').filter(f => typesOf(db, f.id).length))}</div>${own.length ? `<div class="fd"><span class="lb">نوع الخيط</span>${ch1('t', own.map(t => ({ ...t, c: `<i class="dot" style="--c:${col(t.id)}"></i>` })))}</div>` : ''}${pickTo(Object.entries(TO), F.to)}${F.to === 'fac' ? `<div class="fd"><span class="lb">لأي مصنع؟</span>${ch1('tf', live(db.F, 'tf').filter(f => f.id !== F.f))}</div>` : F.to === 'src' ? `<div class="fd"><span class="lb">أي مورّد؟</span>${ch1('p', live(db.P, 'p'))}</div>` : ''}
${fig('kg', 'وزن الخيط', 'كيلو', 1)}${L.length ? `<div class="res">${L.map(l => l.h).join('')}</div>` : ''}${kg && L[0]?.n.bal < 0 ? `<p class="hint">الوزن أكتر من الخيط اللي عنده بـ ${KG(-L[0].n.bal)}. شوف الوزن، وفيك تحفظ هيك.</p>` : ''}${late ? `<p class="hint">هاد التاريخ قبل آخر ترصيد (${dm(late.w.lastSettle.d)}). الحفظ بيغيّر حساب هداك الترصيد.</p>` : ''}${back}
<div class="g2">${fig('doc', 'رقم الوصل', '', 0, 1)}${fig('n', 'عدد العلب', '', 0, 3)}</div>${dateField()}${noteField('ملاحظات')}` };
}
// شو فيه يطلع من الإذن: لون لون، واللي بلا لون. بلا الحركة المفتوحة للتعديل
const dopen = (v, r) => { const id = form?.id, save = db.M; if (id) db.M = db.M.filter(x => x.id !== id); const p = PM(r); db.M = save; return v === 'fix' ? p.c.filter(c => c.k > 0).map(c => ({ id: c.x.id, n: c.x.n, kg: c.k })) : [...p.c.filter(c => c.open > 0 && c.st !== 'done').map(c => ({ id: c.x.id, n: c.x.n, kg: c.open })), ...(p.c.length ? p.left ? [{ id: 0, n: 'بلا لون', kg: p.left }] : [] : p.base ? [{ id: 0, n: 'خام بلا لون', kg: p.base }] : [])]; };
const dc1 = (v, r) => { const l = dopen(v, r); return l.length === 1 ? l[0].id : -1; };
function dForm() {
  const F = form, fix = F.v === 'fix', T = { fix: 'جاهز داخل للتصليح', move: 'خام لمصبغة تانية', back: 'خام خارج بلا صبغ' }[F.v];
  if (!F.r) return { title: T, nofoot: 1, body: pickP(permits(db).filter(p => fix ? p.k > 0 : p.st !== 'done' && p.rem > 0).sort(newest).slice(0, 40), 'ما في إذن بيناسب.') };
  const p = PM(F.r), l = dopen(F.v, F.r), x = l.find(x => x.id === F.c), kg = total(F.kg), over = x && kg > x.kg + .001;
  return { title: `${T}، ${dn(p)}`, ok: x && kg > 0 && !over && (F.v !== 'back' || toOk(F)) && (F.v !== 'move' || (F.dh && F.dh !== dh(p))), save: F.id ? 'حفظ التعديل' : 'حفظ',
    body: `<p class="sub" style="margin-top:4px">${esc(fn(p.m.f))}، ${esc(hn(dh(p)))}</p>${l.length ? `<div class="fd"><span class="lb">${p.c.length ? 'أي لون؟' : 'من شو؟'}</span>${ch1('c', l.map(x => ({ id: x.id, n: x.n, c: x.id ? `<i class="sw" style="--k:${swatch(x.n)}"></i>` : '' })))}</div>` : `<p class="empty" style="margin-top:14px">${fix ? 'لسا ما وصل منه جاهز.' : 'ما ضل خام على هالإذن.'}</p>`}${F.v === 'back' ? pickTo([['me', 'لعندي'], ['fac', 'للمصنع'], ['sale', 'بيع'], ['oth', 'غير هيك']], F.to) : ''}${F.v === 'move' ? `<div class="fd"><span class="lb">لأي مصبغة؟</span>${ch1('dh', live(db.H, 'dh').filter(h => h.id !== dh(p)))}</div>${F.dh === HF ? fig('hf', 'رقم الحافظة', '', 0, 1) : ''}` : ''}
${fig('kg', fix ? 'وزن الجاهز' : 'وزن الخام', 'كيلو', 1)}${x ? over ? `<p class="hint">${fix ? 'الجاهز اللي وصل' : 'الباقي منه'} ${KG(x.kg)} بس.</p>` : `<div class="res">${fix ? 'الجاهز اللي عندك منه' : 'الباقي منه بالمصبغة'} ${N(x.kg)}${kg ? `، وبيصير <b>${KG(r2(x.kg - kg))}</b>` : ''}</div>` : ''}${F.v === 'move' && x ? '<p class="sub" style="margin-top:10px">بيبيّن عند المصبغة التانية ناطر تشكيل، بنفس رقم الإذن.</p>' : ''}${fix ? `${fig('n', 'عدد الأتواب', '', 0, 3)}<p class="sub" style="margin-top:10px">بينزل من الجاهز لحد ما تكبس «وصل»، وما بينحسب مرتين.</p>` : ''}${dateField()}${noteField('ملاحظات')}` };
}
function saveRare() {
  const o = snap(), F = form, old = F.id && db.M.find(x => x.id === F.id), nt = (F.note || '').trim(), kg = total(F.kg), to = F.to ? { to: F.to, ...(F.to === 'sale' ? { who: F.who.trim() } : F.to === 'oth' ? { why: F.why.trim() } : {}) } : {};
  let m; if (F.kind === 'xy') m = { k: 'Y', f: F.f, t: F.t, ...to, ...(F.to === 'fac' ? { tf: F.tf } : F.to === 'src' ? { p: F.p, ...(F.b ? { b: F.b } : {}) } : {}), doc: F.doc || '', n: +F.n || 0 };
  else { const p = PM(F.r).m; m = { k: 'D', v: F.v, r: F.r, c: F.c, ...(F.v === 'back' ? to : {}), ...(F.v === 'move' ? { dh: F.dh, f: p.f, ...(p.parts ? { parts: p.parts } : { t: p.t }), doc: p.doc, ...(p.mc ? { mc: p.mc } : {}), ...(F.dh === HF && F.hf ? { hf: F.hf } : {}) } : {}), n: +F.n || 0, ...(old?.back ? { back: old.back } : {}) }; }
  sign(Object.assign(m, { id: F.id || db.next++, d: F.d, kg, ...(nt ? { note: nt } : {}) }), old);
  db.M = db.M.filter(x => x.id !== m.id).concat(m); if (m.v === 'move') { const y = db.Y.find(y => y.r === m.id); if (y) y.dh = m.dh; }
  link(db); draw(); closeThen(() => { if (m.k === 'D' && !F.id) go('p', m.r); else draw(); }); say(F.id ? 'انحفظ التعديل' : `انحفظ: ${KG(kg)}`, o);
}

/* ---------- الأسماء: حذف ورجعة. المحذوف بيختفي من القوائم، وحركاته بتضل باسمه ---------- */
const NK = { t: ['الخيط', () => db.T.filter(t => !t.u)], f: ['المصانع', () => db.F], p: ['المصادر', () => db.P], dh: ['المصابغ', () => db.H], c: ['الألوان', () => db.C.map(n => ({ id: n, n, del: db.CX.includes(n) }))] };
function left(k, id) { // شو ضل عليه قبل الحذف
  if (k === 't' || k === 'f') { const l = (k === 't' ? db.F.map(f => ({ f: f.id, t: id, n: f.n })) : typesOf(db, id).map(t => ({ f: id, t: t.id, n: t.n }))).map(x => ({ ...x, kg: acc(x.f, x.t).bal })).filter(x => x.kg); return { z: l, b: k === 't' ? db.K.filter(b => b.t === id && !b.close) : [], stop: [] }; }
  if (k === 'p') return { z: [], b: db.K.filter(b => b.p === id && !b.close), stop: [] };
  if (k === 'dh') return { z: [], b: [], fr: carry(db, id), stop: permits(db).filter(p => dh(p) === id && p.st !== 'done') };
  return { z: [], b: [], stop: [], on: permits(db).filter(p => p.c.some(c => c.x.n === id && (c.st === 'wait' || c.st === 'part'))) };
}
function namesForm() {
  const F = form, q = F.q || '', l = NK[F.k][1](), nm = x => esc(x.n);
  if (F.ask !== undefined && F.ask !== null) {
    const x = l.find(x => x.id === F.ask), L = left(F.k, F.ask), row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, rows = [...L.z.map(z => row(esc(z.n), B(z.kg))), ...L.b.map(b => row(`تثبيت مفتوح، ${esc(F.k === 'p' ? tn(b.t) : pn(b.p))}`, B(booking(db, b).left))), ...(L.fr ? [row('رصيد الكسور', B(L.fr))] : []), ...L.stop.map(p => row(dn(p), N(p.rem || p.fix)))], bal = L.z.length || L.b.length || L.fr;
    return { title: `حذف ${nm(x)}`, nofoot: 1, body: `<p class="lead" style="margin-top:6px">${L.stop.length ? `لسا عنده ${perms(L.stop.length)}. لازم يخلصوا أول، وبعدها فيك تحذفه.` : bal ? 'لسا عليه رصيد:' : L.on?.length ? `لسا موجود على ${perms(L.on.length)} بالمصابغ، وبيضل عليهن متل ما هو.` : 'ما عليه رصيد.'}</p>${rows.length ? `<div class="eq" style="margin-top:8px"><dl>${rows.join('')}</dl></div>` : ''}${L.stop.length ? '' : `<p class="sub" style="margin-top:12px">${bal ? `التصفير بينكتب بتاريخ اليوم${L.z.length ? '، ترصيد عند كل مصنع، وما بينحسب هالك' : ''}. ` : ''}بيختفي من القوائم والاختيار. حركاته القديمة بتضل باسمه، وفيك ترجّعه.</p>`}<div class="shf" style="padding:18px 0 0;border:0">${L.stop.length ? '' : `<button class="btn d" style="flex:1" data-a="ndel">${bal ? 'صفّر واحذف' : 'احذف'}</button>`}<button class="btn" style="flex:1" data-a="nask">تراجع</button></div>` };
  }
  const on = l.filter(x => !x.del && (F.k !== 'c' || !q || plain(x.n).includes(plain(q)))), off = l.filter(x => x.del), info = x => { if (F.k === 'c') return ''; const L = left(F.k, x.id), n = F.k === 't' ? r2(L.z.reduce((s, z) => s + z.kg, 0)) : 0; return F.k === 't' && L.z.length ? `رصيده ${B(n)}` : F.k === 'f' && L.z.length ? `عنده ${L.z.map(z => `${esc(z.n)} ${B(z.kg)}`).join('، ')}` : L.b.length ? 'في تثبيت مفتوح' : L.stop.length ? `${perms(L.stop.length)} لسا عنده` : L.fr ? `رصيد كسور ${B(L.fr)}` : 'بلا رصيد'; };
  return { title: 'الأسماء', nofoot: 1, body: `<div class="seg nk" style="margin:6px 0 12px">${Object.keys(NK).map(k => `<button data-a="nk" data-v="${k}" aria-pressed="${F.k === k}">${NK[k][0]}</button>`).join('')}</div>${F.k === 'c' ? fig('q', 'دوّر بكود اللون', 'كود', 0, 1) : ''}<div class="grp" style="background:var(--soft);box-shadow:none;margin-top:12px">${on.slice(0, 60).map(x => `<div class="mv ro1"><span><b>${F.k === 'c' ? `<i class="sw" style="--k:${swatch(x.n)}"></i>` : ''}${nm(x)}</b>${info(x) && `<small>${info(x)}</small>`}</span><button class="dl" data-a="nask" data-v="${esc(x.id)}" aria-label="حذف ${nm(x)}">حذف</button></div>`).join('') || '<p class="empty" style="background:none">ما في شي هون.</p>'}</div>${off.length ? `<div class="sec"><h2>محذوفة</h2></div><div class="grp" style="background:var(--soft);box-shadow:none">${off.map(x => `<div class="mv ro1"><span><b>${nm(x)}</b>${['t', 'f'].includes(F.k) ? `<button class="lnk" style="margin:0" data-a="stmt" data-${F.k}="${x.id}">بيان حركته</button>` : ''}</span><button class="lnk" style="margin:0" data-a="nres" data-v="${esc(x.id)}">رجّعه</button></div>`).join('')}</div><p class="sub" style="margin-top:10px">الرجعة بترجّع الاسم بس. الرصيد اللي تصفّر بيضل صفر.</p>` : ''}` };
}
function nameDel() {
  const F = form, id = F.ask, L = left(F.k, id), o = snap(), d = ago(0); if (L.stop.length) return;
  const by = {}; for (const z of L.z) (by[z.f] ||= []).push({ t: z.t, was: z.kg, waste: false });
  for (const f in by) db.M.push(sign({ id: db.next++, k: 'T', f: +f, d, mode: 'zero', lines: by[f], note: '' }));
  for (const b of L.b) b.close = { d, note: '' }; if (L.fr) db.Z.push(sign({ id: db.next++, dh: id, d, kg: L.fr }));
  if (F.k === 'c') db.CX.push(id); else NK[F.k][1]().find(x => x.id === id).del = 1;
  if (F.k === 't') { if (ui.ht === id) ui.ht = 0; if (ui.t === id) ui.t = 0; if (mem.t && byName('t', mem.t) === 0) mem.t = ''; } if (F.k === 'dh' && ui.dh === id) ui.dh = 0;
  F.ask = null; sheet(); draw(); say(L.z.length || L.b.length || L.fr ? 'تصفّر وانحذف' : 'انحذف', o);
}
const kill = id => { for (const x of db.M.filter(m => m.k === 'D' && m.r === id)) kill(x.id); db.M = db.M.filter(m => m.id !== id); db.Y = db.Y.filter(y => y.r !== id); };
const pickP = (l, none) => l.length ? `<div class="fd"><span class="lb">أي إذن؟</span><div class="grp" style="box-shadow:none;background:var(--soft)">${l.map(p => `<button class="mv" data-a="pr" data-id="${p.m.id}"><span><b>${dn(p)}</b><small>${esc(fn(p.m.f))} · ${esc(hn(dh(p)))} · ${near(p.m.d)}</small></span><span class="q">${N(form.v === 'fix' ? p.k : form.kind === 'shape' && p.st !== 'wait' ? p.left : p.rem)}<small>${form.v === 'fix' ? 'جاهز' : 'باقي'}</small></span></button>`).join('')}</div></div>` : `<p class="empty" style="margin-top:14px">${none}</p>`;
function shapeOf(r) {
  const p = PM(r), f = { kind: 'shape', id: p.y?.id || 0, r, dh: dh(p), hf: p.m.hf || '', nohf: !p.m.hf, use: p.y?.use || 0, rest: p.y?.rest === 'auto' ? '' : p.y?.rest || '', note: p.y?.note || '', u: 0, cs: [] };
  for (const c of p.y?.c || []) { const u = ++f.u; f.cs.push({ u, id: c.id, n: c.n, r: c.r }); f['k' + u] = c.kg ? String(c.kg) : ''; f['m' + u] = c.m || ''; f['o' + u] = c.o || ''; }
  return f;
}
const curS = () => { const F = form, m = db.M.find(m => m.id === F.r); const base = PM(F.r).base; return { m, base, ...shape(base, F.cs.map(x => ({ kg: val('k' + x.u, 2), has: x.r.length > 0 })), F.use) }; };
function colFound(inPad) {
  const q = plain(form.nn || ''), q2 = form.nc || '', fur = db.M.find(m => m.id === form.r)?.t === db.T.find(t => t.no === CFG.furNo)?.id, isF = n => !!CFG.furName && n.includes(CFG.furName), used = form.cs.map(x => plain(x.n)), at = n => { const c = n.split(/\s+/); return c.includes(q2) ? 0 : c.some(x => x.startsWith(q2)) ? 1 : 2; };
  const l = db.C.filter(n => !db.CX.includes(n) && (q || q2 ? plain(n).includes(q) && n.includes(q2) : isF(n) === fur) && !used.includes(plain(n))); if (q2) l.sort((a, b) => at(a) - at(b)); l.splice(10);
  const cs = l.map(n => `<button class="chip" data-a="pickc" data-v="${esc(n)}"><i class="sw" style="--k:${swatch(n)}"></i>${esc(n)}</button>`).join(''); if (inPad) return cs;
  if (pk?.k === 'nc' && !pk.abc) return '';
  return l.length ? `<p class="sub" style="margin:10px 0 6px">${q || q2 ? 'من ألوانك:' : 'أكتر ألوانك:'}</p><div class="chips">${cs}</div>` : '';
}
function shapeForm() {
  const F = form;
  if (!F.r) return { title: 'تشكيل الإذن', nofoot: 1, body: kinds4('shape') + pickP(permits(db).filter(p => p.st === 'wait' || (p.left && !p.ask && (!ui.me || p.y.by === ui.me))).sort(newest), 'كل الأذونات تشكّلت. سجّل خام خارج أول.') };
  const S = curS(), m = S.m, bal = F.dh ? carry(db, F.dh, F.r) : 0, sp = spread(S.base, S.sum, F.rest, F.use, db.lim), n = F.cs.length, l = S.sum ? r2(whole(S.base) + F.use - S.sum) : 0, can = whole(bal), delta = F.dh === 2 || F.dh === 1, was = PM(F.r);
  const ok = n && F.dh && !S.empty && S.sum > 0 && !(l >= 1 && l >= (db.lim || 1) && !F.rest);
  return { title: `تشكيل ${m.doc ? `إذن ${esc(m.doc)}` : 'إذن بلا رقم'}`, ok, save: F.id ? 'حفظ التعديل' : 'حفظ التشكيل', del: F.cs.some(x => x.r.length) || db.M.some(d => d.k === 'D' && d.r === F.r && d.c) ? '' : 'حذف التشكيل',
    body: `<div class="rem ${S.left < 0 ? 'over' : ''}"><div><span>${S.left < 0 ? 'زايد عن الإذن' : 'باقي للتشكيل'}</span><strong>${N(Math.abs(S.left))}</strong></div><p>${m.dw ? 'وزن الخام بالمصبغة' : 'وزن الإذن'} ${N(dyeKg(m))}${S.base !== dyeKg(m) ? `، طلع منه ${N(r2(dyeKg(m) - S.base))}` : ''}${F.id && was.left && S.got === was.sum ? '، وكان باقي منه بلا لون ' + N(was.left) : S.got ? `، تشكّل منه ${N(S.got)}` : ''}</p>${bal || F.use ? `<div class="old"><span>رصيد من قبل <b>${N(r2(bal - F.use))}</b></span><span class="ob">${F.use ? `<button data-a="use" data-v="0">رجّع الـ ${N(F.use)}</button>` : can >= 1 ? `<button data-a="use" data-v="${can}">ضيف منه ${N(can)}</button>` : ''}${bal > 0 && !F.use ? '<button data-a="zero">تصفير الرصيد</button>' : ''}</span></div>` : F.zd && db.Z.some(z => z.id === F.zd) ? `<div class="old"><span>رصيد من قبل <b>0</b></span><span class="ob"><button data-a="unzero">رجّع الرصيد</button></span></div>` : ''}</div>
<p class="sub" style="margin-top:12px">${esc(fn(m.f))}، ${day(m.d)}</p><div class="fd" style="margin-top:12px"><span class="lb">المصبغة</span>${chips('dh', db.H, 'مصبغة جديدة')}</div>${F.dh === HF && F.nohf ? `<div class="hf">${fig('hf', 'رقم الحافظة', '', 0, 1, 0, 1)}</div>` : ''}
${F.cs.map((x, i) => `<div class="cc"><div class="r"><b><i class="sw" style="--k:${swatch(x.n)}"></i>${esc(x.n)}</b>${x.r.length || (x.id && db.M.some(d => d.k === 'D' && d.c === x.id)) ? `<small>${x.r.length ? 'وصل منه جاهز' : 'طلع منه خام'}</small>` : `<button class="dl" data-a="dropc" data-v="${x.u}" aria-label="حذف ${esc(x.n)}">حذف</button>`}</div>${fig('k' + x.u, `وزن ${esc(x.n)}`, 'كيلو', 1, 2, S.fill === i ? S.ws[i] : 0)}<div class="g2">${fig('m' + x.u, 'رقم الرسالة', '', 0, 1, 0, 1)}${delta ? fig('o' + x.u, 'أمر التشغيل', '', 0, 1, 0, 1) : ''}</div></div>`).join('')}
${F.add === 'c' || !n ? `<div class="fd"><span class="lb">${n ? 'لون جديد' : 'أول لون'}</span><div class="colr">${fig('nc', 'كود اللون', 'كود', 0, 1, 0, 1)}<input class="tx" id="newname" placeholder="${NEW.c}" aria-label="اسم اللون" maxlength="30" autocomplete="off" value="${esc(F.nn || '')}"></div>${(F.nn || F.nc) ? '<button class="btn p" style="width:100%;margin-top:8px" data-a="savenew">ضيف لون جديد</button>' : ''}<div id="found">${colFound()}</div></div>` : '<button class="btn addc" data-a="addnew" data-k="c">+ لون تاني</button>'}
${l >= 1 && (l >= (db.lim || 1) || F.rest) && !S.empty ? askBox(l, F.rest) : ''}${S.left < 0 ? `<p class="hint">الألوان أكتر من الإذن بـ ${KG(Math.max(0, r2(S.sum - S.base - F.use)))}. شوف الأوزان، وفيك تحفظ هيك وبينكتب فرق وزن.</p>` : ''}${ok && F.dh ? `<div class="res">${[sp.left ? `بيضل <b>${KG(sp.left)}</b> بلا لون على هالإذن.` : 'الإذن تشكّل كله.', sp.diff > 0 ? `و${KG(sp.diff)} فرق وزن.` : '', sp.frac ? `الكسر ${N(sp.frac)} بينزل برصيد ${esc(hn(F.dh))}، وبيصير <b>${KG(r2(bal - F.use + sp.frac))}</b>.` : ''].filter(Boolean).join(' ')}</div>` : ''}${n ? noteField('ملاحظات') : ''}` };
}
function saveShape() {
  const o = snap(), F = form, S = curS(), m = S.m, l = r2(whole(S.base) + F.use - S.sum); let y = db.Y.find(y => y.r === m.id); const was = !!y;
  if (!y) db.Y.push(y = sign({ id: db.next++, r: m.id, d: ago(0) }));
  Object.assign(y, { dh: F.dh, c: F.cs.map((x, i) => ({ id: x.id || db.next++, n: x.n, kg: S.ws[i], m: F['m' + x.u] || '', o: F['o' + x.u] || '', r: x.r })) }); m.dh = F.dh; if (F.dh === HF && F.hf) m.hf = F.hf; else if (F.dh !== HF) delete m.hf;
  for (const x of y.c) { if (!db.C.some(n => plain(n) === plain(x.n))) db.C.unshift(x.n); if (!y.c.some(z => z.r.length)) db.CX = db.CX.filter(n => n !== x.n); }
  if (l >= 1) y.rest = F.rest || 'auto'; else delete y.rest; if (F.use) y.use = F.use; else delete y.use; if ((F.note || '').trim()) y.note = F.note.trim(); else delete y.note;
  draw(); closeThen(() => go('p', m.id)); say(was ? 'انحفظ التعديل' : `تشكّل ${m.doc ? `إذن ${esc(m.doc)}` : 'الإذن'}، ${KG(S.sum)}`, o);
}
function fracForm() {
  const D = form.dh, bal = carry(db, D), l = permits(db).filter(p => p.y?.dh === D && (p.frac || p.y.use)).sort(newest), Z = db.Z.filter(z => z.dh === D).reverse();
  return { title: `رصيد الكسور، ${esc(hn(D))}`, ok: bal > 0, nofoot: !!ui.me, save: 'تصفير الرصيد',
    body: `<div class="big" style="margin-top:6px">${B(bal)}<small>كيلو</small></div><p class="sub">كسور الأذونات اللي ما انحسبت بالتشكيل. بتبيّن لما تشكّل الإذن الجاي عند ${esc(hn(D))}، وما بتدخل لحالها. التصفير ما بيغيّر وزن الخام.</p>
${Z.length ? `<div class="sec"><h2>التصفيرات</h2></div><div class="grp" style="background:var(--soft);box-shadow:none">${Z.map(z => `<div class="mv"><span><b>${N(z.kg)}</b><small>تصفّر ${near(z.d)}</small>${BY(z)}</span><button class="lnk" style="margin:0" data-a="unz" data-id="${z.id}">تراجع عنه</button></div>`).join('')}</div>` : ''}
${l.length ? `<div class="sec"><h2>من وين إجا</h2></div><div class="grp" style="background:var(--soft);box-shadow:none">${l.map(p => `<div class="mv"><span><b>${dn(p)}</b><small>${esc(fn(p.m.f))} · ${near(p.m.d)} · وزنه ${N(dyeKg(p.m))}</small></span><span class="q">${p.frac ? `<bdi>+${num(p.frac)}</bdi>` : ''}${p.y.use ? ` <bdi>−${num(p.y.use)}</bdi>` : ''}</span></div>`).join('')}</div>` : ''}` };
}
function zeroAt(D) { const kg = carry(db, D, form.kind === 'shape' ? form.r : 0), id = db.next++; db.Z.push(sign({ id, dh: D, d: ago(0), kg })); return { id, kg }; }
// الإعدادات (الترس): الشغلات اللي ما بتنلمس كل يوم. إخواته بيشوفوا منها ليلي ونهاري بس
function cfgForm() {
  const F = form, z = F.zs || {}, H = db.H.map(h => ({ h, b: carry(db, h.id) })).filter(x => !x.h.del || x.b || z[x.h.id]), lk = dark() ? 'dark' : 'light';
  return { title: 'الإعدادات', nofoot: 1, body: `<div class="fd" style="margin-top:6px"><span class="lb">شكل الصفحة، على هالموبايل</span><div class="two">${[['light', 'نهاري'], ['dark', 'ليلي']].map(([k, t]) => `<button class="chip" data-a="look" data-v="${k}" aria-pressed="${lk === k}">${t}</button>`).join('')}</div></div>${ui.me ? '' : `
${fig('lim', 'من كم كيلو بسألك عن الفرق بالتشكيل؟', 'كيلو', 0, 2)}<p class="sub" style="margin-top:8px">الأقل منه بينحسب فرق وزن لحاله. والكسر تحت الكيلو بيضل برصيد الكسور.</p>
<div class="fd"><span class="lb">رصيد الكسور</span><div class="grp" style="background:var(--soft);box-shadow:none">${H.map(({ h, b }) => `<div class="mv"><span><b>${esc(h.n)}</b><small>${B(b)} كيلو${z[h.id] ? '، تصفّر هلق' : ''}</small></span>${z[h.id] ? `<button class="lnk" style="margin:0" data-a="cz" data-v="${h.id}">رجّع الرصيد</button>` : b > 0 ? `<button class="lnk" style="margin:0" data-a="cz" data-v="${h.id}">تصفير</button>` : ''}</div>`).join('')}</div></div>`}` };
}
function setLim() { const n = Math.max(1, val('lim', 2)); form.lim = String(n); if (n === (db.lim || 1)) return; const o = snap(); db.lim = n; draw(); say(`صار السؤال من ${KG(n)}`, o); }
function zero() { const o = snap(), D = form.dh, { kg } = zeroAt(D); closeTo(0); draw(); say(`تصفّر رصيد ${esc(hn(D))}، كان ${N(kg)}`, o); }

function draw(top) {
  if (!OWNER) ui.me = REAL.me?.id || -1; else if (ui.me && !team().some(u => u.id === ui.me)) ui.me = 0; ui.me ||= 0;
  ui.ro = !!ui.me && !who()?.w; for (const [c, on] of [['ro', ui.ro], ['own', !ui.me], ['asm', OWNER && !!ui.me]]) document.body.classList.toggle(c, on); $('n4').hidden = !!ui.me;
  $('as').hidden = !(OWNER && ui.me); $('as').innerHTML = OWNER && ui.me ? `<span>عم تشوف متل <b>${esc(who().n)}</b>، ${ui.ro ? 'بيشوف بس' : 'بيسجّل'}</span><button data-a="who">ارجع إلي</button>` : '';
  v.innerHTML = { home: chain, yarn, dye: dyeView, p: permit, waste, src: srcs, s: source, f: factory, raw: rawView, bayan }[ui.view](); gate(v); for (const b of v.querySelectorAll('.row1 [aria-pressed=true]')) { const w = b.parentElement, d = b.getBoundingClientRect(), e = w.getBoundingClientRect(); if (d.left < e.left || d.right > e.right) w.scrollLeft += d.left - e.left - e.width / 2 + d.width / 2; }
  for (const i of ['n1', 'n2', 'n3']) $(i).removeAttribute('aria-current');
  $(ui.view === 'home' ? 'n1' : ui.view === 'dye' || ui.view === 'p' ? 'n3' : 'n2').setAttribute('aria-current', 'page');
  if (top) scrollTo(0, 0);
}
const hashOf = () => ui.view === 'p' ? '#p-' + ui.r : ui.view === 'f' ? '#f-' + ui.f : ui.view === 's' ? '#s-' + ui.p : '#' + ui.view;
function route(x) {
  const h = x ?? location.hash.slice(1), m = h.match(/^f-(\d+)$/);
  if (m && db.F.some(f => f.id === +m[1])) { if (ui.f !== +m[1]) Object.assign(ui, { t: 0, tab: 'mv', all: false }); ui.view = 'f'; ui.f = +m[1]; }
  else if (/^s-\d+$/.test(h) && (h === 's-0' || db.P.some(p => p.id === +h.slice(2)))) { if (ui.p !== +h.slice(2)) ui.pt = ui.kb = 0; ui.view = 's'; ui.p = +h.slice(2); }
  else if (/^p-\d+$/.test(h) && db.M.some(m => m.id === +h.slice(2) && isPermit(m))) { ui.view = 'p'; ui.r = +h.slice(2); }
  else ui.view = ['waste', 'src', 'raw', 'yarn', 'dye', 'bayan'].includes(h) ? h : 'home';
}
/* ---------- التنقل. كل شاشة وكل شباك خطوة بالتاريخ، فرجوع الموبايل بيرجع خطوة وحدة ----------
   حالة كل خطوة: v الشاشة، p الشاشة اللي قبلها، n كم شباك مفتوح فوقها */
let layers = [], pushed = 0, ret = null, pend = null, own = 0; const top_ = {};
const HS = () => history.state || {}, step = (m, st, h) => { try { history[m](st, '', h); } catch (e) { try { history[m](st, ''); } catch (e2) {} } };
function show(view, f) { // بيغيّر الشاشة بس، بلا تاريخ
  if (view === 's' && ui.p !== f) { ui.pt = ui.kb = 0; ui.p = f; }
  if (view === 'f' && f !== ui.f) Object.assign(ui, { tab: 'mv', all: false }); if (view === 'f') { ui.f = f; ui.t = ui.ht || 0; }
  if (view === 'p') ui.r = f; ui.view = view;
}
function go(view, f) {
  const p = hashOf(); top_[p] = scrollY; show(view, f); const v = hashOf(); if (v !== p) step('pushState', { v, p }, v); draw(true);
}
// بدل الشاشة نفسها، بلا خطوة جديدة
function swap(view) { show(view); const v = hashOf(); step('replaceState', { v, p: HS().p }, v); draw(true); }
// سهم الرجوع: إذا الشاشة اللي قبل هي نفسها بيرجع بالتاريخ، وإلا بيبدّل محله. هيك ما بتتكرر خطوة
function back(view) {
  const was = hashOf(); if (HS().p !== '#' + view) return swap(view);
  history.back(); setTimeout(() => { if (hashOf() === was && !layers.length) swap(view); }, 500);
}
function layer(close) { layers.push(close); const n = pushed; try { history.pushState({ v: hashOf(), p: HS().p, n: layers.length }, ''); pushed = n + 1; } catch (e) {} }
function closeTo(n, fromPop) {
  const k = layers.length - n; if (k <= 0) return false;
  while (layers.length > n) layers.pop()();
  if (fromPop) pushed = Math.max(0, pushed - k); else if (pushed >= k) { pushed -= k; own = 1; setTimeout(() => own = 0, 600); history.go(-k); }
  return true;
}
const runPend = () => { const f = pend; pend = null; f?.(); };
addEventListener('popstate', e => {
  if (own) { own = 0; return runPend(); } // رجوع عملته الصفحة لما تسكّر شباك
  const st = e.state || {}, shut = closeTo(st.n || 0, true), h = st.v || location.hash || '#home';
  if (h !== hashOf()) { route(h.slice(1)); draw(); scrollTo(0, top_[hashOf()] || 0); }
  else if (!shut && e.state) history.back(); // خطوة فاضية (شباك تسكّر من قبل): كمّل للي قبلها
});
// بيسكّر الشبابيك وبعدها بينتقل: رجوع التاريخ بيجي متأخر وبيلغي الانتقال إذا سبقه
function closeThen(f) { const w = pushed; closeTo(0); if (!w) return f(); pend = f; setTimeout(runPend, 500); }
addEventListener('hashchange', () => { if (location.hash && location.hash !== hashOf() && location.hash !== HS().v) { route(); step('replaceState', { v: hashOf(), p: HS().p }, hashOf()); draw(true); } });
// إذا انفتحت الصفحة على شاشة من جوّا، الرئيسية بتصير وراها (مع أول لمسة، لأن المتصفح بيتجاهل خطوة بلا لمسة)
document.addEventListener('click', () => { const v = hashOf(), st = HS(); if (v !== '#home' && !st.p && !st.n) { step('replaceState', { v: '#home' }, '#home'); step('pushState', { v, p: '#home' }, v); } }, { capture: true, once: true });

function openSheet(fm) {
  ret = document.activeElement; form = fm; sh.innerHTML = ''; toast.hidden = true; veil.hidden = sh.hidden = false; document.body.style.overflow = 'hidden'; sheet(); sh.focus({ preventScroll: true });
  layer(() => { sh.hidden = veil.hidden = true; form = null; document.body.style.overflow = ''; ret?.isConnected && ret.focus({ preventScroll: true }); });
}
// أنواع الخانات: 0 وزن بفاصلة · 1 رقم أو أحرف · 2 وزن كيلو كامل · 3 عدد · 5 نمرة خيط. كلها من الآلة الحاسبة، وكيبورد الموبايل بس للأحرف
const isW = c => c === 0 || c === 2, val = (k, c) => c === 2 ? whole(total(form[k])) : total(form[k]), OPS = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const fig = (k, label, unit, big, code = 0, auto = 0, skip = 0) => { const s = form[k] || '', w = isW(code), n = w ? s.split('+').filter(x => +x).length : 0; return `<div class="fd"><span class="lb" id="l_${k}">${label}</span><button class="fig ${big ? 'h' : ''} ${pk?.k === k ? 'on' : ''}" data-a="fig" data-k="${k}" data-code="${code}" ${skip ? 'data-skip' : ''} aria-labelledby="l_${k} b_${k}"><bdi id="b_${k}">${s ? w ? num(val(k, code)) : esc(s) : auto ? `<em>${num(auto)}</em>` : '<em>' + (big ? '0' : '') + '</em>'}</bdi><em>${/[-*/]/.test(s) && w ? 'محسوب' : n > 1 ? `${n} أوزان` : !s && auto ? 'تكملة الوزن' : unit}</em></button></div>`; };
const dateField = () => `<div class="fd"><span class="lb">اليوم</span><div class="chips"><button class="chip" data-a="dt" data-v="${ago(0)}" aria-pressed="${form.d === ago(0)}">اليوم</button><button class="chip" data-a="dt" data-v="${ago(1)}" aria-pressed="${form.d === ago(1)}">أمس</button><input class="tx" type="date" id="fdate" aria-label="تاريخ تاني" max="${ago(0)}" value="${form.d}"></div></div>`;
const found = () => { if (form?.add === 'c') return colFound(); const k = form?.add, l = k ? hits(k === 'f' ? db.F : k === 'dh' ? db.H : db[names[k]], k === 't' ? form.nc || form.nn || '' : form.nn || '').slice(0, 4) : []; return l.length ? `<p class="sub" style="margin:8px 0 6px">موجود من قبل:</p><div class="chips">${l.map(x => `<button class="chip" data-a="pick" data-k="${k}" data-v="${x.id}">${esc(x.n)}</button>`).join('')}</div>` : ''; };
const NEW = { dh: 'اسم المصبغة', c: 'اسم اللون', f: 'اسم المصنع', t: 'الاسم، متل قطن', p: 'اسم المصدر' };
const chips = (key, list, add) => `<div class="chips">${list.filter(x => !x.del || form[key] === x.id || (key === 't' && form.multi && form.ts.includes(x.id))).map(x => `<button class="chip" data-a="pick" data-k="${key}" data-v="${x.id}" aria-pressed="${key === 't' && form.multi ? form.ts.includes(x.id) : form[key] === x.id}">${key === 't' ? `<i class="dot" style="--c:${col(x.id)}"></i>` : ''}${esc(x.n)}</button>`).join('')}<button class="chip" data-a="addnew" data-k="${key}" style="color:var(--ac)">${add}</button></div>${form.add === key ? `<div class="newrow"><input class="tx" id="newname" placeholder="${NEW[key]}" aria-label="${NEW[key]}" maxlength="40" autocomplete="off" value="${esc(form.nn || '')}">${key === 't' ? '' : '<button class="btn p" data-a="savenew">ضيف</button>'}</div>${key === 't' ? `<div class="newrow">${fig('nc', 'النمرة', 'النمرة', 0, 5, 0, 1)}<button class="btn p" data-a="savenew">ضيف</button></div>` : ''}<div id="found">${found()}</div>${form.nh ? `<p class="hint">${form.nh}</p>` : ''}` : ''}`;

const formOf = () => ({ settle: settleForm, move: moveForm, book: bookForm, kclose: closeForm, rename: renameForm, xy: yForm, dy: dForm, rare: rareForm, names: namesForm, pickt: picktForm, open: openForm, shape: shapeForm, frac: fracForm, find: findForm, team: teamForm, cfg: cfgForm })[form.kind]();
function sheet() {
  if (!form) return;
  const y = sh.querySelector('.shb')?.scrollTop || 0, S = formOf();
  sh.innerHTML = `<div class="sht"><h2 id="sht">${S.title}</h2><button class="x" data-a="close" aria-label="سكّر">${X}</button></div><div class="shb"${pk ? ` style="padding-bottom:${pad.offsetHeight + 10}px"` : ''}>${S.body}</div>${pk || S.nofoot ? '' : `<div class="shf">${form.id && S.del !== '' ? `<button class="btn d" data-a="del">${S.del || 'حذف'}</button>` : ''}<button class="btn p" data-a="save" ${S.ok ? '' : 'disabled'}>${S.save}</button>${S.more ? `<button class="btn" data-a="save" data-v="more" ${S.ok ? '' : 'disabled'}>${S.more}</button>` : ''}</div>`}`;
  gate(sh); sh.querySelector('.shb').scrollTop = y;
}
function moveForm() {
  const F = form, S = F.k === 'S'; if (!S && !F.to && F.f && !F.dh) F.dh = lastDh(F.f); const own = F.f ? typesOf(db, F.f).map(t => t.id) : [], T = db.T.filter(t => !t.u || t.id === F.t || F.ts?.includes(t.id)).sort((a, b) => own.includes(b.id) - own.includes(a.id) || a.id - b.id), kg = total(F.kg);
  const dw = !S && !F.to ? total(F.dw) : 0, wt = dw ? { dw, ...(F.uw ? { uw: 1 } : {}) } : {}; let res = '', hint = '', SP = null;
  const multi = !S && F.multi, late = w => w.lastSettle && F.d < w.lastSettle.d;
  if (multi) {
    SP = F.SP = split(kg, F.ts.map(t => ({ t, kg: F['p' + t] ? total(F['p' + t]) : null })));
    if (F.ts.length < 2) res = '<p class="sub" style="margin-top:12px">اختار نوعين خيط أو أكتر.</p>';
    else if (SP.ok) {
      const rest = db.M.filter(m => m.id !== F.id), mv = { id: F.id || db.next, k: 'R', f: F.f, d: F.d, kg, parts: SP.parts, ...wt };
      const L = F.f ? SP.parts.map(p => ({ t: p.t, was: account(db, F.f, p.t, rest), now: account(db, F.f, p.t, rest.concat(mv)) })) : [];
      if (L.length) res = `<div class="res">${L.map(l => `<div><b>${esc(tn(l.t))}</b>: ${F.id ? 'الباقي بعد التعديل' : `الباقي عنده ${N(l.was.bal)}، وبيصير`} <b>${KG(l.now.bal)}</b></div>`).join('')}</div>`;
      L.filter(l => l.now.bal < 0).forEach(l => hint += `<p class="hint">خيط ${esc(tn(l.t))} اللي عنده ناقص ${KG(-l.now.bal)} عن هالخام. شوف الأوزان، وفيك تحفظ هيك.</p>`);
      const x = L.filter(l => late(l.was)); if (x.length) hint += `<p class="hint">هاد التاريخ قبل آخر ترصيد (${dm(x[0].was.lastSettle.d)}). الحفظ بيغيّر حساب هداك الترصيد.</p>`;
    } else if (kg && SP.left < 0) res = `<p class="hint">مجموع الأنواع أكتر من وزن الخام بـ ${KG(-SP.left)}.</p>`;
    else if (kg && !SP.empty && SP.left > 0) res = `<p class="hint">مجموع الأنواع ناقص ${KG(SP.left)} عن وزن الخام.</p>`;
    else if (kg && SP.left === 0) res = '<p class="hint">الوزن خلص وفي نوع بلا وزن. عدّل الأوزان، أو احذف هالنوع.</p>';
    else res = `<p class="sub" style="margin-top:12px">${kg ? `باقي ${KG(SP.left)} لازم تتوزّع على الأنواع.` : 'اكتب وزن الخام، وبعده وزن كل نوع.'}</p>`;
  } else if (F.f && F.t) {
    const old = F.id && db.M.find(m => m.id === F.id), rest = db.M.filter(m => m.id !== F.id), was = account(db, F.f, F.t, rest);
    const now = kg ? account(db, F.f, F.t, rest.concat({ id: F.id || db.next, k: F.k, f: F.f, t: F.t, d: F.d, kg, ...wt })) : was;
    if (kg) { res = `<div class="res">${old ? 'الباقي بعد التعديل' : `الباقي عنده ${N(was.bal)}، وبيصير`} <b>${KG(now.bal)}</b></div>`; if (!S && now.bal < 0) hint += `<p class="hint">الخام أكتر من الخيط اللي عنده بـ ${KG(-now.bal)}. شوف الوزن أو نوع الخيط، وفيك تحفظ هيك.</p>`; }
    else res = `<div class="res">الباقي عنده هلأ <b>${KG(was.bal)}</b></div>`;
    if (was.lastSettle && F.d < was.lastSettle.d) hint += `<p class="hint">هاد التاريخ قبل آخر ترصيد (${dm(was.lastSettle.d)}). الحفظ بيغيّر حساب هداك الترصيد.</p>`;
  }
  if (S && F.p && F.t && kg) { // الباقي عند المصدر بعد هالوصل
    const c = clone(db); c.M = c.M.filter(m => m.id !== F.id).concat({ id: F.id || c.next, k: 'S', f: F.f, t: F.t, p: F.p, d: F.d, kg, ...(F.b ? { b: F.b } : {}), ...(oldX(F) ? { x: 1 } : {}) }); link(c);
    const k = c.K.find(k => k.id === c.M.at(-1).b); if (k && !k.close) { const l = booking(c, k).left; res += `<div class="res" style="margin-top:8px">${l < 0 ? `سحبت زيادة عن التثبيت عند ${esc(pn(F.p))}` : `الباقي إلك عند ${esc(pn(F.p))} بيصير`} <b>${KG(Math.abs(l))}</b></div>`; }
  }
  if (F.f && F.t && !multi && !F.id && own.length && !own.includes(F.t)) hint = `<p class="hint">${esc(fn(F.f))} ما عنده ${esc(tn(F.t))} من قبل. عنده ${own.filter(t => !unk(t)).map(t => esc(tn(t))).join('، ') || 'خام لسا بلا نوع خيط بس'}.</p>` + hint;
  const tw = S && F.doc ? twins(db, { id: F.id || 0, doc: F.doc, p: F.p }) : null;
  const rep = tw ? `<p class="hint">${tw.sure ? `رقم الوصل ${esc(F.doc)} مسجّل من قبل${F.p ? ' من نفس المصدر' : ''}` : `في وصل بنفس الرقم ${esc(F.doc)} ${tw.m.p ? `من ${esc(pn(tw.m.p))}` : 'بلا مصدر'}`}: ${esc(fn(tw.m.f))}، ${KG(tw.m.kg)}، ${near(tw.m.d)}. ${tw.sure ? 'فيك تحفظ هيك.' : 'تأكد إنو مو نفسه.'}</p>` : '';
  return { title: F.id ? (S ? 'تعديل خيط داخل' : 'تعديل خام خارج') : F.to ? 'خام خارج، مو للمصبغة' : 'تسجيل حركة', ok: F.f && (multi ? SP.ok : F.t && kg > 0) && (!F.to || toOk(F)), save: F.id ? 'حفظ التعديل' : 'حفظ', more: !F.id && !S && !F.to ? 'حفظ وتشكيل' : '',
    body: `${F.id || F.to ? '' : kinds4(F.k)}
${S ? `<div class="fd"><span class="lb">المصدر</span>${chips('p', db.P, 'مصدر جديد')}</div>` : ''}<div class="fd"><span class="lb">المصنع</span>${chips('f', db.F, 'مصنع جديد')}</div><div class="fd"><span class="lb">نوع الخيط</span>${chips('t', T, 'نوع جديد')}${S ? '' : `<button class="lnk" data-a="multi">${multi ? 'رجّعه نوع خيط واحد' : 'الخام من كذا نوع خيط؟'}</button>`}</div>${S ? '' : F.to ? pickTo([...(db.Y.some(y => y.r === F.id) ? [] : [['', 'للمصبغة']]), ['sale', TO.sale], ['me', TO.me], ['oth', TO.oth]], F.to) : `<div class="fd"><span class="lb">المصبغة</span>${chips('dh', db.H, 'مصبغة جديدة')}</div>`}
${fig('kg', S ? 'وزن الخيط' : !F.to && (F.dw || F.dwo) ? 'وزن الخام من المصنع' : multi ? 'وزن الخام كله' : 'وزن الخام', 'كيلو', 1)}${multi && F.ts.length > 1 ? `<div class="g2">${F.ts.map(t => fig('p' + t, `<i class="dot" style="--c:${col(t)}"></i>منه ${esc(tn(t))}`, 'كيلو', 0, 0, SP.fill === t ? SP.parts.find(p => p.t === t).kg : 0)).join('')}</div>` : ''}${S || F.to ? '' : F.dw || F.dwo ? `${fig('dw', 'وزن الخام بالمصبغة', 'كيلو')}${kg && dw ? `<div class="fd"><span class="lb">${dwT(kg, dw)}. حساب المصنع على أنو وزن؟</span>${wChips(kg, dw, F.uw)}</div>` : ''}` : '<button class="lnk" data-a="dw">المصبغة وزنته غير هيك؟</button>'}${res}${hint}
${S ? `<div class="g2">${fig('doc', 'رقم الوصل', '', 0, 1)}${fig('n', 'عدد العلب', '', 0, 3)}</div>${rep}` : `<div class="g2">${fig('doc', 'رقم الإذن', '', 0, 1)}${fig('mc', 'الماكينة', '', 0, 1)}${F.dh === HF ? fig('hf', 'رقم الحافظة', '', 0, 1) : ''}</div>`}${dateField()}${noteField('ملاحظات')}` };
}
function settleForm() {
  const F = form, own = typesOf(db, F.f), id = F.id || Infinity, use = own.filter(t => !F.t || t.id === F.t);
  const L = use.map(t => { const b = before(db, F.f, t.id, F.d, id), w = F['w' + t.id], has = w !== undefined && w !== '', now = F.mode === 'zero' ? 0 : F.mode === 'fix' && has ? total(w) : b.bal; return { t, b, has, now, diff: r2(b.bal - now) }; });
  const act = F.mode === 'fix' ? L.filter(l => l.has) : L, down = act.filter(l => l.diff > 0), up = act.filter(l => l.diff < 0), sumd = r2(down.reduce((s, l) => s + l.diff, 0)), many = L.length > 1;
  F.L = act.map(l => ({ t: l.t.id, was: l.b.bal, ...(F.mode === 'fix' ? { w: l.now } : {}), ...(F.mode === 'mark' ? {} : { waste: l.diff > 0 && F.waste === 1 }) }));
  const opt = (m, b, s) => `<button class="opt" role="radio" data-a="mode" data-v="${m}" aria-checked="${F.mode === m}"><i></i><span><b>${b}</b><small>${s}</small></span></button>`;
  let q = '';
  if (F.mode === 'fix') q += L.map(l => fig('w' + l.t.id, `الوزن المتفق عليه${many ? '، ' + esc(l.t.n) : ''}`, 'كيلو', !many)).join('') + (many ? '<p class="sub" style="margin-top:8px">النوع اللي ما تغيّر اتركه فاضي.</p>' : '');
  if (F.mode !== 'mark' && sumd > 0) q += `<div class="fd"><span class="lb">في ${KG(sumd)} ${F.mode === 'zero' ? 'باقيين' : 'ناقصين'}. شو هنن؟</span><div class="two"><button class="chip" data-a="waste" data-v="1" aria-pressed="${F.waste === 1}">هالك</button><button class="chip" data-a="waste" data-v="0" aria-pressed="${F.waste === 0}">مو هالك</button></div>${F.waste === 0 ? '<p class="sub" style="margin-top:8px">متل غلط بالحساب، أو خيط رجّعه، أو انحسب عليه. ما بيدخل بنسبة الهالك.</p>' : ''}</div>`;
  const same = F.mode === 'fix' && act.length && act.every(l => !l.diff), ok = act.length && !same && (F.mode === 'mark' || !sumd || F.waste !== undefined);
  let res = '';
  if (same) res = '<p class="hint">هاد نفس الرصيد الموجود. بتكفيك علامة.</p>';
  else if (ok) res = `<div class="res">${act.map(l => { const o = [many ? `<b>${esc(l.t.n)}</b>: ` : ''], pc = l.b.raw > 0 ? l.diff / (l.b.raw + l.diff) * 100 : null;
    o.push(F.mode === 'mark' ? `الرصيد بيضل <b>${KG(l.now)}</b>` : `الرصيد بيصير <b>${KG(l.now)}</b>`);
    if (F.mode !== 'mark' && l.diff > 0 && F.waste === 1) o.push(`، والهالك <b>${KG(l.diff)}</b>${pc != null ? ` (${P(pc)})` : ''}`);
    if (l.diff < 0) o.push(`، زاد ${KG(-l.diff)}`); return `<div>${o.join('')}</div>`; }).join('')}</div>`;
  return { title: `${F.id ? 'تعديل ترصيد' : 'ترصيد مع'} ${esc(fn(F.f))}`, ok, save: F.id ? 'حفظ التعديل' : 'حفظ الترصيد',
    body: `${own.length > 1 && !F.id ? `<div class="chips" style="margin-top:6px"><button class="chip" data-a="st" data-v="0" aria-pressed="${!F.t}">الكل</button>${own.map(t => `<button class="chip" data-a="st" data-v="${t.id}" aria-pressed="${F.t === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}</div>` : ''}
<div class="fd" style="margin-top:12px"><span class="lb" style="margin:0">الباقي بالحساب</span>${L.map(l => `<div class="ln" style="margin:0">${many ? `<span><i class="dot" style="--c:${col(l.t.id)}"></i>${esc(l.t.n)}</span>` : ''}<strong style="font-size:${many ? 20 : 30}px">${N(l.b.bal)}</strong> كيلو</div>`).join('')}</div>
<div role="radiogroup" aria-label="طريقة الترصيد" style="margin:12px -8px 0">${opt('mark', 'علامة بس', 'الرصيد مظبوط، ومنسجّل إنو ترصّدنا هون.')}${opt('fix', 'تظبيط الوزن', 'بتكتب الوزن اللي اتفقتو عليه، ومنكمّل منه.')}${opt('zero', 'تصفير', 'منسكّر الحساب ومنبلش موسم جديد من الصفر.')}</div>
${q}${res}${dateField()}<div class="fd"><label for="fnote">ملاحظة</label><input class="tx" id="fnote" maxlength="120" autocomplete="off" value="${esc(F.note || '')}"></div>` };
}

const noteField = (t = 'ملاحظة') => `<div class="fd"><label for="fnote">${t}</label><input class="tx" id="fnote" maxlength="120" autocomplete="off" value="${esc(form.note || '')}"></div>`;
function bookForm() {
  const F = form, kg = total(F.kg), T = db.T.filter(t => !t.u), was = F.id && booking(db, db.K.find(k => k.id === F.id)), oth = F.p && F.t && !F.id && openOf(db, F.p, F.t);
  const wait = F.p && F.t && !F.id && !oth ? r2(db.M.filter(m => m.k === 'S' && m.p === F.p && m.t === F.t && !m.b && !m.x).reduce((s, m) => s + m.kg, 0)) : 0;
  const same = was && was.k.t === F.t, dr = same ? r2(was.drawn - was.back) : wait;
  let res = kg && F.p && F.t ? was?.k.close && same ? `<div class="res">فرق التصفية بيصير <b>${diffTxt(r2(dr - kg))}</b></div>` : dr ? `<div class="res">${was ? 'سحبت منه' : 'في وصولات ناطرة بلا تثبيت، بتنزل منه:'} ${KG(dr)}، و${dr > kg ? 'الزيادة' : 'الباقي'} <b>${KG(Math.abs(r2(kg - dr)))}</b></div>` : '' : '';
  if (oth) res += `<p class="hint">في تثبيت مفتوح لنفس الخيط، باقي منه ${KG(booking(db, oth).left)}. السحب بيضل عليه لحد ما تصفّيه، وبعدها على هاد.</p>`;
  return { title: F.id ? 'تعديل تثبيت' : 'تثبيت جديد', ok: F.p && F.t && kg > 0, save: F.id ? 'حفظ التعديل' : 'حفظ التثبيت',
    body: `${F.id ? `<p class="lead" style="margin-top:6px">${esc(pn(F.p))}</p>` : `<div class="fd" style="margin-top:6px"><span class="lb">المصدر</span>${chips('p', db.P, 'مصدر جديد')}</div>`}<div class="fd"><span class="lb">نوع الخيط</span>${chips('t', T, 'نوع جديد')}</div>${fig('kg', 'الكمية اللي ثبّتها', 'كيلو', 1)}${res}${dateField()}${noteField('ملاحظات')}` };
}
function closeForm() {
  const F = form, b = booking(db, db.K.find(k => k.id === F.id)), d = b.diff;
  return { title: `${b.k.close ? 'تعديل تصفية' : 'تصفية'} مع ${esc(pn(b.k.p))}`, ok: true, save: b.k.close ? 'حفظ التعديل' : 'صفّي التثبيت', del: b.k.close ? 'رجّعه مفتوح' : '',
    body: `<div class="eq" style="margin-top:8px"><dl><div><dt>التثبيت، ${esc(tn(b.k.t))}</dt><dd>${N(b.k.kg)}</dd></div><div><dt>سحبت، ${cnt(b.slips.length)}</dt><dd>${N(b.drawn)}</dd></div>${b.back ? `<div><dt>خيط رجع له</dt><dd><bdi>−${num(b.back)}</bdi></dd></div>` : ''}<div class="tot"><dt>فرق التصفية</dt><dd>${diffTxt(d)}</dd></div></dl></div>
<div class="res">الباقي بيصير <b>0</b>، والتثبيت بيتسكّر.</div><p class="sub" style="margin-top:10px">الفرق بينكتب عند المصدر بس. مو هالك، وما بيغيّر رصيد أي مصنع. الوصولات الجاية بتنزل على التثبيت اللي بعده.</p>${dateField()}${noteField('ملاحظات')}` };
}
function openForm() {
  const m = db.M.find(m => m.id === form.id);
  return { title: `رصيد البداية، ${esc(fn(m.f))}`, ok: total(form.kg) > 0, save: 'حفظ التعديل', body: `<p class="sub" style="margin-top:6px">${esc(tn(m.t))}${m.st ? `، من ${esc(m.st)}` : ''}. خيط كان عنده قبل أول حركة هون.</p>${fig('kg', 'الوزن', 'كيلو', 1)}${noteField('ملاحظات')}` };
}
function renameForm() {
  const t = db.T.find(t => t.id === form.t), nm = (form.nm || '').trim().replace(/\s+/g, ' ');
  return { title: 'اسم الخيط', ok: true, save: 'حفظ الاسم', del: 'حذف النوع', body: `<div class="fd" style="margin-top:8px"><label for="fname">الاسم</label><input class="tx" id="fname" maxlength="30" autocomplete="off" value="${esc(form.nm || '')}"></div>${t.no ? `<div class="fd"><span class="lb">النمرة</span><p style="font-size:18px;font-weight:700"><bdi>${esc(t.no)}</bdi></p></div>` : ''}${form.nh ? `<p class="hint">${form.nh}</p>` : ''}<p class="sub" style="margin-top:12px">الاسم للعرض بس، وبيتغيّر بكل الصفحة. ${t.no ? 'النمرة' : 'الوزن'} والأرصدة ما بيتغيّروا.</p>` };
}

/* ---------- لوحة الأرقام ---------- */
function openPad(k, code) {
  const was = pk; if (!was) layer(() => { pk = null; pad.hidden = true; if (form?.kind === 'cfg') setLim(); sheet(); });
  pk = { k, code }; toast.hidden = true; pad.hidden = false; drawPad(); sheet();
  const b = sh.querySelector(`[data-a=fig][data-k="${k}"]`), box = sh.querySelector('.shb');
  if (b) { const r = b.getBoundingClientRect(), lim = innerHeight - pad.offsetHeight; if (r.bottom > lim - 12) box.scrollTop += r.bottom - lim + 16; else if (r.top < box.getBoundingClientRect().top + 24) box.scrollTop -= box.getBoundingClientRect().top + 30 - r.top; }
}
const figs = () => [...sh.querySelectorAll('[data-a=fig]:not([data-skip])')].map(b => ({ k: b.dataset.k, code: +b.dataset.code || 0 }));
function drawPad() {
  const s = form[pk.k] || '', c = pk.code, w = isW(c), l = figs(), at = l.findIndex(x => x.k === pk.k), last = at < 0 || at >= l.length - 1, lb = $('l_' + pk.k)?.textContent || '';
  const NM = { del: 'امسح', '+': 'زائد', '-': 'ناقص', '*': 'ضرب', '/': w ? 'تقسيم' : 'خط مايل', clr: 'امسح الكل' }, B = (x, c = '', t = x) => `<button class="${c}" data-a="key" data-v="${x}" aria-label="${NM[x] || t}">${t}</button>`, no = '<span></span>';
  const del = B('del', 'o', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/></svg>'), go = `<button class="go" data-a="next">${last ? 'تم' : 'التالي'}</button>`, d = a => a.map(x => B(x)).join('');
  const head = `<div class="ph"><b>${lb}</b><button class="x" data-a="padx" aria-label="سكّر لوحة الأرقام">${X}</button></div>`;
  if (pk.abc) { pad.innerHTML = head + `<div class="newrow" style="margin:4px 4px 8px"><input class="tx" id="abc" maxlength="20" autocomplete="off" aria-label="${lb}" value="${esc(s)}"><button class="btn p" data-a="next">تم</button></div><button class="lnk" style="margin:0 8px" data-a="abc">رجوع للأرقام</button>`; return; }
  const hit = pk.k === 'nc' ? colFound(1) : '';
  pad.innerHTML = head + `${hit ? `<div class="chips ph2">${hit}</div>` : ''}<div class="pv"><div>${w && /[+\-*/]/.test(s) ? s.split(/([+\-*/])/).map(x => OPS[x] || (x && num(+x))).join(' ') : ''}</div><strong>${w ? num(val(pk.k, c)) : esc(s) || '&nbsp;'}</strong></div>
<div class="pk">${w ? `${B('/', 'o s', '÷')}${B('*', 'o s', '×')}${B('-', 'o s', '−')}${del}${d([7, 8, 9])}${B('+', 'o t')}${d([4, 5, 6])}${d([1, 2, 3])}${go}${B('clr', '', 'C')}${B(0)}${c === 2 ? no : B('.')}`
    : `${d([7, 8, 9])}${del}${d([4, 5, 6])}${B('clr', 'o', 'C')}${d([1, 2, 3])}${go}${c === 1 ? '<button class="ab" data-a="abc">أ ب ت</button>' : no}${B(0)}${c === 5 ? B('/') : no}`}</div>`;
}
function key(x) {
  let s = form[pk.k] || ''; const w = isW(pk.code), c = s.split(/[+\-*/]/).pop(), op = /[+\-*/]$/;
  if (x === 'del') s = s.slice(0, -1); else if (x === 'clr') s = '';
  else if ('+-*/'.includes(x)) { if (!w) { if (pk.code === 5 && x === '/' && s && !s.includes('/')) s += '/'; } else if (op.test(s)) s = s.slice(0, -1) + x; else if (c && +c && s.length < 160) s += x; }
  else if (x === '.') { if (pk.code === 0 && !c.includes('.')) s += c ? '.' : '0.'; }
  else if (w ? c.replace('.', '').length < 7 && !/\.\d\d$/.test(c) : s.length < 10) s = w && c === '0' ? s.slice(0, -1) + x : s + x;
  form[pk.k] = s; drawPad(); sheet();
}
function next() { const l = figs(), n = l[l.findIndex(x => x.k === pk.k) + 1]; if (n) openPad(n.k, n.code); else closeTo(1); }

const oldX = F => { const o = F.id && F.k === 'S' && db.M.find(m => m.id === F.id); return !!(o && o.x && o.p === F.p && o.t === F.t); };
/* ---------- الحفظ (بالصفحة المفتوحة بس) ---------- */
const snap = () => JSON.stringify(db);
function say(t, old) { undo = old || null; toast.innerHTML = `<span>${t}</span>${old ? '<button data-a="undo">تراجع</button>' : ''}`; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => toast.hidden = true, 6000); }
function save(b) {
  const more = b?.dataset?.v === 'more';
  if (form.kind === 'shape') return saveShape();
  if (form.kind === 'frac') return zero(); if (form.kind === 'team') return saveTeam(); if (['xy', 'dy'].includes(form.kind)) return saveRare();
  if (form.kind === 'rename') {
    const t = db.T.find(t => t.id === form.t), nm = (form.nm || '').trim().replace(/\s+/g, ' '), n = yarnName({ nm, no: t.no });
    form.nh = !n ? 'اكتب اسم.' : db.T.some(x => x.id !== t.id && plain(x.n) === plain(n)) ? 'هاد الاسم لخيط تاني.' : ''; if (form.nh) return sheet();
    const o = snap(); t.nm = nm; t.n = n; closeTo(0); draw(); return say(`صار اسمه ${esc(n)}`, o);
  }
  if (form.kind === 'open') { const o = snap(); { const m = db.M.find(m => m.id === form.id); m.kg = total(form.kg); if ((form.note || '').trim()) m.note = form.note.trim(); else delete m.note; } closeTo(0); draw(); return say('انحفظ التعديل', o); }
  if (form.kind === 'pickt') {
    const o = snap(), F = form, n = F.use.length; for (const m of db.M) if (F.use.includes(m.id)) setYarn(db, m, F.t);
    closeTo(0); draw(); return say(`${perms(n)} ${n === 1 ? 'صار' : 'صاروا'} من ${esc(tn(F.t))}`, o);
  }
  if (form.kind === 'book' || form.kind === 'kclose') {
    const o = snap(), F = form, note = (F.note || '').trim(); let k = F.id && db.K.find(k => k.id === F.id), t;
    if (F.kind === 'kclose') { t = k.close ? 'انحفظ التعديل' : 'انصفّى التثبيت'; k.close = { d: F.d, note }; }
    else { t = k ? 'انحفظ التعديل' : 'انحفظ التثبيت'; if (!k) db.K.push(k = sign({ id: db.next++, p: F.p })); Object.assign(k, { t: F.t, d: F.d, kg: total(F.kg), note }); }
    link(db); draw(); closeThen(() => { if (ui.view === 'src' || (ui.view === 's' && ui.p !== k.p)) go('s', k.p); }); return say(t, o);
  }
  const old = snap(), F = form, id = F.id || db.next++; let m, t;
  if (F.kind === 'settle') { m = { id, k: 'T', f: F.f, d: F.d, mode: F.mode, lines: F.L, note: (F.note || '').trim() }; t = 'انحفظ الترصيد'; }
  else { const mp = F.k === 'R' && F.multi; m = { id, k: F.k, f: F.f, ...(mp ? { parts: F.SP.parts } : { t: F.t }), d: F.d, kg: total(F.kg), doc: F.doc || '', n: +F.n || 0, ...(F.k === 'S' && F.b ? { b: F.b } : {}), ...(oldX(F) ? { x: 1 } : {}), ...(F.k === 'R' && F.fb && (unk(F.t) || F.g === F.t) ? { fb: F.fb } : {}), ...(F.k === 'R' && F.g && F.g === F.t ? { g: F.g } : {}), ...((F.note || '').trim() ? { note: F.note.trim() } : {}), ...(F.st ? { st: F.st } : {}), ...(F.k === 'R' && F.to ? { to: F.to, ...(F.to === 'sale' ? { who: F.who.trim() } : F.to === 'oth' ? { why: F.why.trim() } : {}) } : {}), ...(F.k === 'R' ? { ...(F.dh && !F.to ? { dh: F.dh } : {}), ...(!F.to && total(F.dw) ? { dw: total(F.dw), ...(F.uw ? { uw: 1 } : {}) } : {}), ...(F.z ? { z: 1 } : {}), ...(F.mc ? { mc: F.mc } : {}), ...(F.hf && F.dh === HF ? { hf: F.hf } : {}) } : {}), ...(F.k === 'S' && F.p ? { p: F.p } : {}) }; t = F.id ? 'انحفظ التعديل' : F.k === 'S' ? `انحفظ: ${KG(m.kg)} خيط لـ ${esc(fn(m.f))}` : `انحفظ: ${KG(m.kg)} خام من ${esc(fn(m.f))}`; }
  const prv = F.id && db.M.find(x => x.id === id); sign(m, prv);
  db.M = db.M.filter(x => x.id !== id).concat(m); if (F.k !== 'S' && F.kind !== 'settle') { m.n = 0; }
  link(db); if (m.k === 'R') { const y = db.Y.find(y => y.r === m.id); if (y && m.dh) y.dh = m.dh; if (['diff', 'auto'].includes(y?.rest) && prv && dyeKg(prv) !== dyeKg(m)) delete y.rest; } // الوزن تغيّر: منرجع نسأل عن الفرق
  if (more) { form = shapeOf(m.id); sheet(); draw(); return say(t, old); }
  closeTo(0); draw(); say(t, old);
}
function edit(id) {
  const m = db.M.find(m => m.id === id), dw = m.dw ? { dw: String(m.dw) } : {};
  if (m.parts) { const f = { ...m, ...dw, kind: 'move', id, k: 'R', f: m.f, t: 0, d: m.d, kg: String(m.kg), doc: m.doc, n: '', multi: true, ts: m.parts.map(p => p.t) }; m.parts.forEach(p => f['p' + p.t] = String(p.kg)); return openSheet(f); }
  if (m.k === 'Y' || m.k === 'D') return openSheet({ ...m, kind: m.k === 'Y' ? 'xy' : 'dy', kg: String(m.kg), n: m.n ? String(m.n) : '' });
  if (m.k === 'O') return openSheet({ kind: 'open', id, kg: String(m.kg), note: m.note || '' });
  if (m.k !== 'T') return openSheet({ ...m, ...dw, kind: 'move', kg: m.kg ? String(m.kg) : '', n: m.n ? String(m.n) : '' });
  const f = { kind: 'settle', id, f: m.f, d: m.d, mode: m.mode, note: m.note, t: m.lines.length === 1 ? m.lines[0].t : 0 };
  m.lines.forEach(l => { if (l.w !== undefined) f['w' + l.t] = String(l.w); });
  if (m.mode !== 'mark') { const d = m.lines.filter(l => acc(m.f, l.t).settle[id].diff > 0); if (d.length) f.waste = d.some(l => l.waste) ? 1 : 0; }
  openSheet(f);
}
function saveNew() {
  const key = form.add || 'c', n = ($('newname').value + (key === 't' || key === 'c' ? ' ' + (form.nc || '') : '')).trim().replace(/\s+/g, ' '), l = key === 'f' ? db.F : key === 'p' ? db.P : key === 'dh' ? db.H : db.T; if (key === 'c') return act.pickc({ dataset: { v: n } }); if (!n) return ['t', 'c'].includes(key) ? 0 : $('newname').focus(); if (key === 't' && /^\/|\/$/.test(form.nc || '')) return;
  const same = exact(l, n);
  const use = i => { if (key === 't' && form.multi) { if (!form.ts.includes(i)) form.ts.push(i); } else { form[key] = i; remember(key, i); } };
  if (same) { if (same.del) { delete same.del; use(same.id); form.add = form.nn = ''; sheet(); draw(); return say(`${esc(same.n)} رجع للقائمة`); } use(same.id); form.add = form.nn = ''; sheet(); return say(`${esc(same.n)} موجود من قبل، واخترته إلك`); }
  const x = { id: Math.max(0, ...l.map(x => x.id)) + 1, ...mk(key, n) }; l.push(x); if (names[key]) { mem[names[key]].push(n); keep(); } use(x.id); form.add = form.nn = ''; sheet(); draw();
}

const act = {
  go: b => go(b.dataset.v), back: b => back(b.dataset.v), fac: b => go('f', +b.dataset.f), ht: b => { ui.ht = ui.ht === +b.dataset.t ? 0 : +b.dataset.t; draw(); }, ft: b => { ui.t = +b.dataset.t; draw(); }, wt: b => { ui.wt = +b.dataset.t; draw(); },
  tab: b => { ui.tab = b.dataset.v; draw(); }, all: () => { ui.all = true; draw(); }, edit: b => edit(+b.dataset.id),
  new: b => openSheet(b.dataset.k === 'Y' ? newRare('Y') : newMove(b.dataset.k || (ui.view === 'dye' || ui.view === 'p' ? 'shape' : 'S'))),
perm: b => go('p', +b.dataset.id), tb: b => { ui.dt = b.dataset.v; if (ui.view !== 'dye') { ui.dh = 0; go('dye'); } else draw(); }, hd: b => { ui.dh = ui.dh === +b.dataset.v ? 0 : +b.dataset.v; draw(); }, who: () => { ui.me = 0; undo = null; toast.hidden = true; draw(); }, as: b => { const id = form.u[+b.dataset.i].id; putTeam(); closeTo(0); ui.me = id; undo = null; toast.hidden = true; draw(true); }, look: b => { setLook(b.dataset.v); sheet(); }, cfg: () => openSheet({ kind: 'cfg', lim: String(db.lim || 1) }),
  cz: b => { const h = +b.dataset.v, z = form.zs ||= {}; if (z[h]) { db.Z = db.Z.filter(x => x.id !== z[h]); delete z[h]; } else z[h] = zeroAt(h).id; sheet(); draw(); },
  rare: b => { if (b.dataset.id) return openSheet({ kind: 'rare', r: +b.dataset.id }); form = { kind: 'rare', r: 0 }; sheet(); sh.querySelector('.shb').scrollTop = 0; }, rk: b => { form = newRare(b.dataset.v, form.r); sheet(); sh.querySelector('.shb').scrollTop = 0; },
  set: b => { const v = b.dataset.v; form[b.dataset.k] = /^-?\d+$/.test(v) ? +v : v; if (b.dataset.k === 'f') form.t = 0; sheet(); }, fixb: b => { const o = snap(); db.M.find(m => m.id === +b.dataset.id).back = ago(0); draw(); say('وصل من التصليح، ورجع للجاهز', o); },
  names: () => openSheet({ kind: 'names', k: 't', ask: null }), nk: b => { Object.assign(form, { k: b.dataset.v, q: '', ask: null }); sheet(); }, nask: b => { const v = b.dataset.v; form = { ...(form.kind === 'names' ? form : { kind: 'names', k: 't' }), ...(b.dataset.k ? { k: b.dataset.k } : {}) }; form.ask = v === undefined ? null : form.k === 'c' ? v : +v; sheet(); sh.querySelector('.shb').scrollTop = 0; }, ndel: nameDel,
  nres: b => { const o = snap(), v = b.dataset.v; if (form.k === 'c') db.CX = db.CX.filter(n => n !== v); else delete NK[form.k][1]().find(x => x.id === +v).del; sheet(); draw(); say('رجع الاسم', o); },
  stmt: b => { const f = +b.dataset.f || 0, t = +b.dataset.t || 0, g = () => { ui.bf = f; ui.bt = t; ui.all = false; if (ui.view === 'bayan') draw(true); else go('bayan'); }; form ? closeThen(g) : g(); }, bsel: b => { ui[b.dataset.k] = +b.dataset.v; ui.all = false; draw(); }, rg: b => { ui.rg = b.dataset.v; ui.all = false; if (ui.rg === 'r' && !ui.d2) { ui.d2 = ago(0); ui.d1 = ago(30); } draw(); },
  team: () => openSheet({ kind: 'team', u: clone(db.U.filter(u => !u.x)) }), uw: b => { form.u[+b.dataset.i].w = +b.dataset.v; sheet(); }, udel: b => { form.u.splice(+b.dataset.v, 1); sheet(); }, uadd: () => { const id = Math.max(...db.U.concat(form.u).map(u => u.id)) + 1; form.u.push({ id, n: `أخ ${id}`, w: 0 }); sheet(); },
  shape: b => openSheet(shapeOf(+b.dataset.id)), medit: b => edit(+b.dataset.id), dw: b => { if (b.dataset.id) edit(+b.dataset.id); form.dwo = 1; sheet(); openPad('dw', 0); },
  twow: b => {
    const v = +b.dataset.v; if (!b.dataset.id) { form.uw = v; return sheet(); }
    const m = db.M.find(m => m.id === +b.dataset.id); if (+!!m.uw === v) return; const o = snap(); if (v) m.uw = 1; else delete m.uw; draw();
    say(`حساب ${esc(fn(m.f))} صار على وزن ${v ? 'المصبغة' : 'المصنع'}: ${KG(accKg(m))}${m.parts || unk(m.t) ? '' : `. الباقي عنده ${KG(acc(m.f, m.t).bal)}`}`, o);
  }, frac: b => openSheet({ kind: 'frac', dh: +b.dataset.v }),
  pr: b => { form = form.kind === 'dy' ? { ...form, r: +b.dataset.id, c: dc1(form.v, +b.dataset.id) } : shapeOf(+b.dataset.id); sheet(); sh.querySelector('.shb').scrollTop = 0; },
  pickc: b => { const n = b.dataset.v.trim().replace(/\s+/g, ' '), F = form, u = ++F.u, k = db.C.find(x => plain(x) === plain(n)) || n; F.cs.push({ u, id: 0, n: k, r: [] }); F['m' + u] = db.M.find(m => m.id === F.r).doc || ''; F.add = F.nn = F.nc = ''; sheet(); openPad('k' + u, 2); },
  dropc: b => { form.cs = form.cs.filter(x => x.u !== +b.dataset.v); sheet(); }, use: b => { form.use = +b.dataset.v; sheet(); },
  rest: b => { if (!b.dataset.id) { form.rest = b.dataset.v; return sheet(); } const o = snap(); db.Y.find(y => y.r === +b.dataset.id).rest = b.dataset.v; draw(); say(b.dataset.v === 'left' ? 'ضل باقي بلا لون على الإذن' : 'انحسب فرق وزن', o); },
  zero: () => { form.zd = zeroAt(form.dh).id; sheet(); draw(); }, unzero: () => { db.Z = db.Z.filter(z => z.id !== form.zd); form.zd = 0; sheet(); draw(); }, unz: b => { const o = snap(); db.Z = db.Z.filter(z => z.id !== +b.dataset.id); sheet(); draw(); say('رجع الرصيد', o); },
  settle: () => { if (!typesOf(db, ui.f).length) return say('سجّل خيط داخل أول، وبعدها رصّد'); openSheet({ kind: 'settle', f: ui.f, t: ui.t || (typesOf(db, ui.f).length === 1 ? typesOf(db, ui.f)[0].id : 0), mode: 'mark', d: ago(0), note: '' }); },
  close: () => closeTo(0), kind: b => { const k = b.dataset.v; if (form.kind !== 'move' || k.length > 1) { form = newMove(k); return sheet(); } form.k = k; if (form.multi && form.k === 'S') act.multi(); else sheet(); }, multi: () => { const F = form; F.multi = !F.multi; if (F.multi) F.ts = F.t ? [F.t] : []; else { F.t = F.ts[0] || 0; F.ts.forEach(t => delete F['p' + t]); } sheet(); },
  pick: b => { const k = b.dataset.k; if (k === 't' && form.multi) { const t = +b.dataset.v; form.ts = form.ts.includes(t) ? form.ts.filter(x => x !== t) : form.ts.concat(t); delete form['p' + t]; form.add = ''; return sheet(); } form[k] = k === 'p' && form.p === +b.dataset.v ? 0 : +b.dataset.v; form.add = ''; remember(k, form[k]); sheet(); },
  addnew: b => { form.add = form.add === b.dataset.k ? '' : b.dataset.k; form.nn = ''; form.nc = ''; sheet(); if (!['c', 't'].includes(form.add)) $('newname')?.focus(); }, savenew: saveNew,
  dt: b => { form.d = b.dataset.v; sheet(); }, mode: b => { form.mode = b.dataset.v; sheet(); }, waste: b => { form.waste = +b.dataset.v; sheet(); }, st: b => { form.t = +b.dataset.v; sheet(); },
  fig: b => openPad(b.dataset.k, +b.dataset.code || 0), key: b => key(b.dataset.v), next, padx: () => closeTo(1), save,
  del: () => { const old = snap(), id = form.id, kd = form.kind; if (kd === 'kclose') delete db.K.find(k => k.id === id).close; else if (kd === 'book') db.K = db.K.filter(k => k.id !== id); else if (kd === 'shape') db.Y = db.Y.filter(y => y.id !== id); else if (kd === 'rename') return act.nask({ dataset: { v: form.t, k: 't' } }); else kill(id); link(db); closeThen(() => { if (ui.view === 'p' && !db.M.some(m => m.id === ui.r && isPermit(m))) swap('dye'); else draw(); }); say(kd === 'shape' ? 'انحذف التشكيل، والإذن صار ناطر' : kd === 'kclose' ? 'رجع التثبيت مفتوح' : kd === 'book' ? 'انحذف التثبيت، والوصولات ضلّت' : 'انحذفت', old); },
  pickt: b => openSheet({ kind: 'pickt', id: +b.dataset.id, t: (m => unkPart(db, m) === null ? m.g : 0)(db.M.find(m => m.id === +b.dataset.id)), every: 0 }), every: b => { form.every = +b.dataset.v; sheet(); }, raw: () => { const f = ui.f; go('raw'); ($('g' + f) || $('q' + f))?.scrollIntoView(); },
  sr: b => go('s', +b.dataset.p), pt: b => { ui.pt = +b.dataset.t; draw(); }, kb: b => { ui.kb = ui.kb === +b.dataset.id ? 0 : +b.dataset.id; draw(); },
  book: () => openSheet({ kind: 'book', p: ui.view === 's' ? ui.p : byName('p', mem.p || CFG.src), t: (ui.view === 's' && ui.pt) || byName('t', mem.t) || 1, kg: '', d: ago(0), note: '' }),
  kedit: b => { const k = db.K.find(k => k.id === +b.dataset.id); openSheet({ kind: 'book', id: k.id, p: k.p, t: k.t, kg: String(k.kg), d: k.d, note: k.note }); },
  kclose: b => { const k = db.K.find(k => k.id === +b.dataset.id); openSheet({ kind: 'kclose', id: k.id, d: k.close?.d || ago(0), note: k.close?.note || '' }); },
  rename: () => { openSheet({ kind: 'rename', id: ui.ht, t: ui.ht, nm: db.T.find(t => t.id === ui.ht).nm ?? tn(ui.ht) }); $('fname').focus(); },
  abc: () => { pk.abc = !pk.abc; drawPad(); if (pk.abc) $('abc').focus(); sheet(); },
  find: () => { openSheet({ kind: 'find', q: '' }); openPad('q', 1); }, fperm: b => { const id = +b.dataset.id; closeThen(() => go('p', id)); },
  undo: () => { if (undo) { db = JSON.parse(undo); undo = null; draw(); say('رجعت متل ما كانت'); } }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (pk && !pad.contains(e.target) && !(b && (b.dataset.a === 'fig' || (form?.kind === 'shape' && ['pickc', 'savenew'].includes(b.dataset.a))))) { closeTo(1); if (!b || b.dataset.a === 'close') return; }
  if (b && !b.disabled && !deny(b)) act[b.dataset.a](b);
});
document.addEventListener('input', e => { if (!form) return; if (e.target.id === 'abc') { form[pk.k] = e.target.value.trim(); sheet(); return; } if (e.target.dataset.x) { form[e.target.dataset.x] = e.target.value; for (const b of sh.querySelectorAll('[data-a=save]')) b.disabled = !formOf().ok; } if (e.target.dataset.u) form.u[+e.target.dataset.u].n = e.target.value; if (e.target.id === 'fnote') form.note = e.target.value; if (e.target.id === 'fname') form.nm = e.target.value; if (e.target.id === 'newname') { form.nn = e.target.value; $('found').innerHTML = found(); } });
document.addEventListener('change', e => { if (['d1', 'd2'].includes(e.target.id)) { ui[e.target.id] = e.target.value; if (ui.d1 && ui.d2 && ui.d1 > ui.d2) [ui.d1, ui.d2] = [ui.d2, ui.d1]; ui.all = false; return draw(); } if (form && e.target.id === 'fdate' && e.target.value) { form.d = e.target.value > ago(0) ? ago(0) : e.target.value; sheet(); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && layers.length) return closeTo(layers.length - 1);
  if (e.target.id === 'newname' && e.key === 'Enter') return saveNew();
  if (e.key === 'Tab' && form) { const l = [...(pk ? pad : sh).querySelectorAll('button:not(:disabled),input')], i = l.indexOf(document.activeElement); if (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1)) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0]?.focus(); } return; }
  if (!pk || e.ctrlKey || e.metaKey) return;
  const k = e.key.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), x = /^[0-9.+*\/-]$/.test(k) ? k : k === '،' || k === ',' ? '.' : k === 'Backspace' ? 'del' : k === 'Enter' ? 'go' : '';
  if (pk.abc) { if (k === 'Enter') { e.preventDefault(); next(); } return; }
  if (x) { e.preventDefault(); x === 'go' ? next() : key(x); }
});

// ليلي ونهاري: الاختيار بيضل على هالموبايل، وبلا اختيار بيمشي على وضع الموبايل. القراءة الأولى براس الصفحة، قبل ما يبيّن شي
const night = matchMedia('(prefers-color-scheme: dark)'), root = document.documentElement, dark = () => root.dataset.look ? root.dataset.look === 'dark' : root.dataset.theme ? root.dataset.theme === 'dark' : night.matches;
const setLook = l => { try { localStorage.setItem('fy-look', l); } catch (e) {} window.look(l); };

window.claude?.hot?.snapshot(() => ({ v: V, db, ui }));
const start = d => { if (d?.v === V && d.db?.M) { db = d.db; if (d.ui) ui = d.ui; } db.CX ||= []; db.U ||= [{ id: 0, n: 'أنا', w: 1 }, { id: 1, n: 'أخ 1', w: 0 }, { id: 2, n: 'أخ 2', w: 0 }]; known(); route(HS().v?.slice(1)); step('replaceState', { v: hashOf(), p: HS().p }, hashOf()); draw(); };
start(window.claude?.hot?.data); window.claude?.hot?.ready?.(d => { if (d?.v === V) start(d); });
}

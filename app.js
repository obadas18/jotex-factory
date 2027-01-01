{
const $ = id => document.getElementById(id), v = $('v'), sh = $('sh'), pad = $('pad'), veil = $('veil'), toast = $('toast');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = x => (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: 2 });
let hush = false; const DOT = '<bdi class="hd0">•••••</bdi>'; // أرقام الرئيسية مخفية لحد ما يكبس العين
const N = x => hush ? DOT : `<bdi>${num(x)}</bdi>`, KG = x => N(x) + ' كيلو', P = x => `<bdi>${x.toFixed(1)}%</bdi>`;
const DN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const yr = d => d.getFullYear() === new Date().getFullYear() ? '' : '/' + d.getFullYear();
const dm = s => { const d = pd(s); return `\u2066${d.getDate()}/${d.getMonth() + 1}${yr(d)}\u2069`; };
const day = s => !s ? 'بلا تاريخ' : s === ago(0) ? `اليوم، ${dm(s)}` : s === ago(1) ? `أمس، ${dm(s)}` : `${DN[pd(s).getDay()]} ${dm(s)}`;
const near = s => !s ? 'بلا تاريخ' : s === ago(0) ? 'اليوم' : s === ago(1) ? 'أمس' : dm(s);
const B = (x, s = num(x)) => hush ? DOT : `<bdi${x < 0 ? ' class="neg"' : ''}>${s}</bdi>`, unk = t => !!db.T.find(x => x.id === t)?.u;
const SG = x => x > 0 ? `<bdi class="pos">+${num(x)}</bdi>` : `<bdi>${num(x)}</bdi>`; // الزايد أخضر بإشارته
const BIG = (x, unit = 'كيلو', s = num(x)) => `<div class="big" style="--n:${s.length}">${B(x, s)}<small>${unit}</small></div>`;
const NOKG = '<span style="font-size:15px;color:var(--warn)">ناقص وزنه</span>';
const boxes = n => n === 1 ? 'علبة' : n === 2 ? 'علبتين' : `${N(n)} ${n < 11 ? 'علب' : 'علبة'}`;
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const MODE = { mark: 'ترصيد: علامة', fix: 'ترصيد: تظبيط الوزن', zero: 'ترصيد: تصفير' };

// الملاحظات بالتطبيق بس، ما بتترحّل على إكسل
const NI = '<svg class="ni" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="ملاحظة"><path d="M5 4h14v11l-5 5H5zM19 15h-5v5M8.500 8.500h7M8.500 12h4"/></svg>', NT = t => t ? `<small class="nt">${NI}${esc(t)}</small>` : '';
// مين سجّل: U = [{id, n, w: 1 بيسجّل}]، ورقم 0 هو صاحب الشغل. اللي بلا by جاي من ملفاته
const team = () => db.U.filter(u => u.id && !u.x), who = () => LN ? { id: ui.me, n: LN.me().who, w: LN.me().rec } : db.U.find(u => u.id === ui.me), whoT = x => x?.by === undefined ? '' : `سجّلها: ${x.by === ui.me ? 'أنا' : esc(x.bn || db.U.find(u => u.id === x.by)?.n || '')}`, BY = x => whoT(x) && `<small class="by">${whoT(x)}</small>`, sign = (o, old) => { const by = old ? old.by : ui.me; if (by !== undefined) o.by = by; const bn = old ? old.bn : LN?.me().who; if (bn) o.bn = bn; return o; };
// وين وصلت كل تسجيلة بالإكسل. اللي ما إله مكان هنيك مكتوب جنبه إنه بالتطبيق بس
const XS = m => { const s = LN?.state(db, m); return s ? `<small class="xs${s.bad ? ' b' : ''}">${esc(s.t)}</small>` : ''; };
// صاحب الشغل بس بيشوف «إخواتي». لما يصير الدخول من السيرفر، بيبعت me: {id, owner}، وبلاها ما حدا بيتعامل كصاحب الشغل. بلا سيرفر (تجربة) ما في طريقة نعرف مين فاتح
let OWNER = REAL.me ? REAL.me.owner === true : true;
// LN: الربط بالإكسل (link.js، بتطبيق جيت هب بس). بلاه الصفحة متل ما هي
const LN = window.LINK?.on ? window.LINK : null;
const V = 8, clone = x => JSON.parse(JSON.stringify(x));
let db = link(clone({ Z: [], Y: [], H: [], C: [], ...REAL })), ui = { me: 0, dh: 0, dt: 'in', r: 0, ro: false, view: 'home', f: 0, t: 0, tab: 'mv', all: false, p: 0, pt: 0, kb: 0 }, form = null, pk = null, undo = null, tt = 0;
const col = t => `var(--c${!t || unk(t) ? 0 : (t > 999 ? db.T.findIndex(x => x.id === t) : t - 1) % 7 + 1})`, fn = id => db.F.find(f => f.id === id)?.n || '', tn = id => db.T.find(t => t.id === id)?.n || '', pn = id => db.P.find(p => p.id === id)?.n || 'بلا مصدر';
// لوين طلع
const TO = { sale: 'بيع', fac: 'لمصنع تاني', src: 'للمورّد', me: 'لعندي', oth: 'غير هيك' };
// وصل نمرته غير نمرة خيطه (tno): بيبيّن بنمرته، ومحسوب على رصيد خيطه
// x.x: كيف مكتوب بالإكسل، إذا تغيّر الاسم أو النمرة من «الأسماء». mu: خيط النمرة فيه على كل وصل
const xno = t => (t?.x ? t.x.no : t?.no) || '', tyOf = id => db.T.find(x => x.id === id), noOf = m => m.k === 'S' ? m.tno || xno(tyOf(m.t)) : m.tno || '', ownNo = m => m.tno || (m.k === 'S' && tyOf(m.t)?.x);
const tnm = (m, t) => { const x = tyOf(t), n = x && (m.tno || (m.k === 'S' && x.x && noOf(m))); return n ? yarnName({ nm: x.nm, no: n }) : tn(t); };
// نفس النوع: على الخيط «خيط فرو»، وعلى الخام «خام فرو». الرصيد واحد
const rn = id => { const t = tyOf(id), o = db.W?.find(w => w.d && w.t === id); if (o) return o.n; if (!t || t.u) return 'خام بلا نوع'; const n = t.nm && !db.T.some(x => x !== t && !x.del && x.nm === t.nm) ? t.nm : t.n; return 'خام ' + n.replace(/^(خيط|خام)\s+/, ''); };
// أسماء الخام: db.W = [{id, n, t: خيطه، أو 0 إذا بينشرى جاهز}]، وd: 1 يعني الاسم العادي لخام هالخيط. الحركة بتحمل w بس إذا خامها مو العادي
const wName = id => db.W?.find(w => w.id === id)?.n || '', rawKey = m => m.w ? -100 - m.w : buyOf(m) ? -2 : m.t || m.parts?.[0]?.t || 0, keyT = k => k > -100 ? k : db.W.find(w => w.id === -100 - k)?.t || -2;
const keyN = k => k === -2 ? 'خام مشترى' : k < -100 ? wName(-100 - k) : rn(k), keyH = k => keyT(k) === -2 ? `<span class="gd">${esc(keyN(k))}</span>` : esc(keyN(k));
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
const known = () => { if (!LN) for (const k of ['P', 'T']) for (const n of mem[k]) if (typeof n === 'string' && n && !exact(db[k], n)) db[k].push({ id: Math.max(0, ...db[k].map(x => x.id)) + 1, ...mk(k.toLowerCase(), n.slice(0, 40)) }); };
const remember = (k, id) => { if (!form || form.id || k !== 'p' || !id) return; { const x = db[names[k]].find(x => x.id === id); mem[k] = x.no || x.n; } keep(); };

/* ---------- الرسم: كل رسمة حجمها من الوزن ---------- */
let gid = 0;
const cute = x => +(+x).toFixed(1), pc = (g, w) => `<g class="pc" style="--w:${w}s">${g}</g>`, INK = '#101828';
// كون: x الوسط، b القاعدة، w العرض. وبلا وزن بيضل قلبه الكرتون فاضي
function cone(x, b, w, c) {
  const h = w * 1.22, t = w * .21, y = b - h, i = 'k' + ++gid; let up = '', dn = '';
  const d = `M${x - t} ${y}C${x - t - w * .09} ${y + h * .35} ${x - w * .47} ${b - h * .22} ${x - w / 2} ${b}A${w / 2} ${w * .13} 0 0 0 ${x + w / 2} ${b}C${x + w * .47} ${b - h * .22} ${x + t + w * .09} ${y + h * .35} ${x + t} ${y}A${t} ${t * .3} 0 0 1 ${x - t} ${y}z`.replace(/\d+\.\d+/g, cute);
  for (let q = y - 15; q < b + 15; q += 5.2) { up += `M${cute(x - w * .56)} ${cute(q + 15)}Q${cute(x)} ${cute(q + 14)} ${cute(x + w * .56)} ${cute(q - 5)}`; dn += `M${cute(x - w * .56)} ${cute(q - 5)}Q${cute(x)} ${cute(q + 14)} ${cute(x + w * .56)} ${cute(q + 15)}`; }
  return `<defs><clipPath id="${i}"><path d="${d}"/></clipPath><linearGradient id="${i}g"><stop offset="0" stop-opacity=".34"/><stop offset=".24" stop-color="#fff" stop-opacity=".16"/><stop offset=".42" stop-color="#fff" stop-opacity=".34"/><stop offset=".68" stop-opacity=".05"/><stop offset="1" stop-opacity=".42"/></linearGradient></defs>
<ellipse cx="${x + w * .03}" cy="${b + w * .09}" rx="${w * .54}" ry="${w * .11}" fill="${INK}" opacity=".13"/><path d="M${x - t * .62} ${y - h * .1}L${x - t * .8} ${y + 4}h${t * 1.6}L${x + t * .62} ${y - h * .1}z" fill="#cdb591"/><path d="M${x + t * .1} ${y - h * .1}V${y + 4}h${t * .7}L${x + t * .62} ${y - h * .1}z" fill="#a98f69"/>
<path d="${d}" style="fill:${c}"/><g clip-path="url(#${i})" fill="none"><path d="${up}" stroke="#fff" stroke-opacity=".34"/><path d="${dn}" stroke="#000" stroke-opacity=".15"/></g><path d="${d}" fill="url(#${i}g)"/><ellipse cx="${x}" cy="${y - h * .1}" rx="${t * .62}" ry="${t * .2}" fill="#e6d3b3"/><ellipse cx="${x}" cy="${y - h * .1}" rx="${t * .36}" ry="${t * .11}" fill="#5b4a33"/>`;
}
const core = (x, b, w = 26) => { const h = w * 1.9, a = w * .22, z = w * .36; return `<ellipse cx="${x}" cy="${b + 1}" rx="${w * .6}" ry="3.5" fill="${INK}" opacity=".12"/><path d="M${x - a} ${b - h}L${x - z} ${b}a${z} ${z * .3} 0 0 0 ${2 * z} 0L${x + a} ${b - h}z" fill="#d8c3a2"/><path d="M${x + a * .2} ${b - h}L${x + z * .3} ${b + z * .28}q${z * .5} 0 ${z * .7} ${-z * .28}L${x + a} ${b - h}z" fill="#b89d76"/><ellipse cx="${x}" cy="${b - h}" rx="${a}" ry="${a * .32}" fill="#5b4a33"/>`; };
// توب خام: لفة وقماش نازل منها بقد الوزن
function roll(x, y, w, r, drop) {
  const i = 'k' + ++gid, C = '#e8e3d8', d = drop > 0 ? `M${x + 8} ${y + r * 1.4}V${y + r * 2 + drop}q${w * .12} 7 ${w * .24} 0t${w * .24} 0 ${w * .24} 0 ${w * .2} 0V${y + r * 1.4}z` : '', l = `M${x} ${y}h${w}a${r * .42} ${r} 0 0 1 0 ${r * 2}h${-w}a${r * .42} ${r} 0 0 1 0 ${-r * 2}z`, p = (d, f) => d && `<path d="${d}" fill="${f}"/>`;
  return `<defs><pattern id="${i}w" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0l3 3.4L6 0M0 3l3 3.4L6 3" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".9"/></pattern><linearGradient id="${i}g" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#3b3222" stop-opacity=".34"/></linearGradient><linearGradient id="${i}d" x2="0" y2="1"><stop offset="0" stop-color="#3b3222" stop-opacity=".3"/><stop offset=".3" stop-color="#3b3222" stop-opacity="0"/></linearGradient></defs>
<ellipse cx="${x + w / 2}" cy="${y + r * 2 + drop + 3}" rx="${w * .5}" ry="6" fill="${INK}" opacity=".1"/>${p(d, C)}${p(d, `url(#${i}w)`)}${p(d, `url(#${i}d)`)}${p(l, C)}${p(l, `url(#${i}w)`)}${p(l, `url(#${i}g)`)}
<ellipse cx="${x}" cy="${y + r}" rx="${r * .42}" ry="${r}" fill="#f6f2ea"/>${[.76, .54, .34].map(k => `<ellipse cx="${x}" cy="${y + r}" rx="${r * .42 * k}" ry="${r * k}" fill="none" stroke="#b9ae98"/>`).join('')}<ellipse cx="${x}" cy="${y + r}" rx="${r * .1}" ry="${r * .22}" fill="#6b5a40"/>`;
}
const bare = (x, y, w, r) => `<ellipse cx="${x + w / 2}" cy="${y + r * 2 + 3}" rx="${w * .5}" ry="4" fill="${INK}" opacity=".1"/><path d="M${x} ${y}h${w}a${r * .42} ${r} 0 0 1 0 ${r * 2}h${-w}a${r * .42} ${r} 0 0 1 0 ${-r * 2}z" fill="#d8c3a2"/><path d="M${x} ${y + r}h${w + r * .42}a${r * .42} ${r} 0 0 1 ${-r * .42} ${r}h${-w}a${r * .42} ${r} 0 0 1 ${-r * .42} ${-r}z" fill="#b89d76"/><ellipse cx="${x}" cy="${y + r}" rx="${r * .42}" ry="${r}" fill="#eadbc0"/><ellipse cx="${x}" cy="${y + r}" rx="${r * .24}" ry="${r * .62}" fill="#5b4a33"/>`;
// حوض صبغ، وبلا لون بيبيّن فاضي
function vat(x, y, r, c) {
  const i = 'k' + ++gid;
  return `<defs><radialGradient id="${i}" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-opacity=".34"/></radialGradient></defs><ellipse cx="${x + 3}" cy="${y + r * .62}" rx="${r * 1.04}" ry="${r * .3}" fill="${INK}" opacity=".12"/><path d="M${x - r} ${y}c0 ${r * .62} ${r * .3} ${r * .86} ${r} ${r * .86}s${r} ${-r * .24} ${r} ${-r * .86}z" fill="#c3c9d4"/><path d="M${x + r * .2} ${y + r * .86}c${r * .6} 0 ${r * .8} ${-r * .24} ${r * .8} ${-r * .86}h${-r * .5}z" fill="#98a1b1"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .4}" fill="#eef1f6"/>${c ? `<ellipse cx="${x}" cy="${y + r * .03}" rx="${r * .88}" ry="${r * .32}" fill="${c}"/><ellipse cx="${x - r * .1}" cy="${y}" rx="${r * .5}" ry="${r * .15}" fill="none" stroke="#fff" stroke-opacity=".34"/>` : `<ellipse cx="${x}" cy="${y + r * .03}" rx="${r * .88}" ry="${r * .32}" fill="#b4bcca"/>`}<ellipse cx="${x}" cy="${y + r * .03}" rx="${r * .88}" ry="${r * .32}" fill="url(#${i})"/>`;
}
// قماش جاهز مطوي: [لون، سماكة]
function stack(x, b, w, l) {
  let y = b, o = `<ellipse cx="${x + w / 2}" cy="${b + 3}" rx="${w * .54}" ry="6" fill="${INK}" opacity=".13"/>`;
  for (const [c, h] of l) { y -= h; o += `<path d="M${x + h / 2} ${y}H${x + w - 3}q3 0 3 3v${h - 6}q0 3-3 3H${x + h / 2}a${h / 2} ${h / 2} 0 0 1 0 ${-h}z" style="fill:${c};stroke:var(--edge);stroke-width:.6"/><path d="M${x + h * .6} ${y + h * .36}H${x + w}M${x + h * .6} ${y + h * .68}H${x + w}" stroke="#000" stroke-opacity=".16"/><path d="M${x + h / 2} ${y + 1}H${x + w - 3}" stroke="#fff" stroke-opacity=".5"/><path d="M${x + h / 2} ${y + h - .5}H${x + w - 3}" stroke="#000" stroke-opacity=".28"/>`; }
  return o;
}
const thr = (d, c, w = 0) => `<path class="thr" pathLength="1" d="${d}" fill="none" style="stroke:${c};--w:${w}s" stroke-width="2.2" stroke-linecap="round"/>`;
const size = (x, m) => Math.sqrt(Math.max(0, x) / (m || 1)); // المساحة بقد الوزن
// ألوان من وزن: {لون: كيلو} بالترتيب من الأكبر
const heap = l => { const o = {}; for (const [n, k] of l) if (k > 0) { const c = swatch(n); o[c] = r2((o[c] || 0) + k); } return Object.entries(o).sort((a, b) => b[1] - a[1]); };
const vats = (l, x = 0, y = 0) => { const m = l[0]?.[1], P = [[42, 44, 24], [118, 40, 24], [88, 70, 22]]; return l.length ? l.slice(0, 3).map(([c, k], i) => pc(vat(x + P[i][0], y + P[i][1], Math.max(P[i][2], (i ? 36 : 42) * size(k, m)), c), .1 + i * .06)).join('') : pc(vat(x + 80, y + 48, 42), .1); };
const folds = (l, H = 86) => { const t = l.slice(0, 6), s = t.reduce((a, x) => a + x[1], 0), fit = H - t.length * 9; return t.length ? t.map(([c, k]) => [c, 9 + fit * k / s * Math.min(1, .35 + t.length * .15)]) : [['var(--line)', 12]]; };
const side = (w, h, g) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${g}</svg>`, head2 = (a, b) => `<div class="hd2"><div>${a}</div>${b}</div>`;
const W = 350, H1 = 150; // الطاولة: كونات (لتلاتة) ومعهن التوب إذا في خام
function bench(L, o = {}) {
  const raw = o.raw !== undefined, n = L.length, sw = W / (n + (raw ? 1.25 : 0)), wd = Math.min(94, sw * .96), m = Math.max(...L.map(x => x.kg), 1), b = H1 - 16;
  const len = Math.max(...L.map(x => num(x.kg).length), raw ? num(o.raw).length - 1 : 0), at = L.map((x, i) => ({ ...x, x: W - (i + .5) * sw, w: x.kg > 0 ? Math.max(20, wd * size(x.kg, m)) : 0 }));
  const rw = Math.min(118, sw * 1.02), rx = (W - n * sw) / 2 - rw / 2 + 6, ry = 22, r = 21, share = raw && o.raw > 0 ? o.raw / (o.raw + Math.max(0, L.reduce((s, x) => s + x.kg, 0))) : 0, dim = x => o.sel && o.sel !== x.t.id ? ' class="dim"' : '';
  const ends = at.filter(x => x.w && x.raw > 0).map((x, i) => { const y = b - x.w * 1.342, ex = rx + rw + 6, ey = ry + 14 + i * 13, d = x.x - ex; return `<g${dim(x)}>${thr(y > ey + 8 ? `M${cute(x.x)} ${cute(y)}C${cute(x.x)} ${cute(y - (y - ey) * 1.05)} ${cute(x.x - d * .4)} ${ey} ${cute(ex)} ${ey}` : `M${cute(x.x)} ${cute(y)}C${cute(x.x - 4)} ${cute(y - 17)} ${cute(x.x - d * .4)} ${cute(Math.min(y, ey) - 17)} ${cute(x.x - d * .6)} ${cute((y + ey) / 2 - 8)}S${cute(ex + d * .16)} ${ey} ${cute(ex)} ${ey}`, col(x.t.id), .15 + i * .12)}</g>`; }).join('');
  const cell = (x, tag) => `<${tag} class="sp" style="--n:${len}" ${x.a || ''}><span>${x.n}</span><strong>${B(x.kg)}</strong></${tag.split(' ')[0]}>`;
  return `<div class="bw"><div class="spools ${o.sel ? 'off' : ''}" style="--h:${(H1 / W).toFixed(3)};--g:${`repeat(${n},minmax(0,1fr))`}${raw ? ' minmax(0,1.25fr)' : ''}"><svg viewBox="0 0 ${W} ${H1}" aria-hidden="true">${ends}${at.map((x, i) => `<g${dim(x)}>${pc(x.w ? cone(x.x, b, x.w, col(x.t.id)) : core(x.x, b), i * .06)}</g>`).join('')}${raw ? pc(share ? roll(rx, ry, rw, r, 14 + 52 * share) : bare(rx, b - 24, rw * .8, 11), .12) : ''}</svg>
${L.map(x => cell({ ...x, n: esc(x.t.n), a: o.a ? `data-a="${o.a}" data-t="${o.back !== undefined && o.sel === x.t.id ? o.back : x.t.id}" aria-pressed="${o.sel === x.t.id}"` : '' }, o.a ? 'button' : 'div')).join('')}${raw ? cell({ kg: o.raw, n: 'خام خارج' }, 'div') : ''}</div></div>`;
}
// خط الرصيد: نقطة لكل يوم صار فيه حركة، وآخره الباقي نفسه. الإصبع عليه بيقرا أي يوم
let BL = null;
function line(f, T, c) {
  const by = new Map(); let bal = 0; for (const x of T.flatMap(t => ledger(db, f, t.id)).sort((a, b) => byTime(a.m, b.m))) { bal = r2(bal + x.op + x.inn - x.out + x.adj); by.set(x.m.d || '', bal); }
  const first = [...by.keys()].filter(Boolean)[0]; if (!first) return BL = null, '';
  const z = pd(ago(0)), S = Math.max(1, Math.round((z - pd(first)) / 864e5)), pre = by.get('') || 0; by.delete('');
  const P = [...by].map(([d, b]) => ({ d, b, x: W - 5 - (W - 10) * Math.max(0, Math.min(1, 1 - Math.round((z - pd(d)) / 864e5) / S)) })), hi = Math.max(0, pre, ...P.map(p => p.b)), lo = Math.min(0, pre, ...P.map(p => p.b)), H = 62, y = b => cute(5 + (hi - b) / (hi - lo || 1) * (H - 10)), y0 = y(0), i = 'k' + ++gid;
  let d = `M${W - 5} ${y(pre)}`; for (const p of P) d += `H${cute(p.x)}V${y(p.b)}`; d += 'H5'; BL = { P, y, c, first, bal };
  const cl = bal < 0 ? 'var(--bad)' : c, two = (g, a = '') => `<g clip-path="url(#${i}u)" style="--k:${c}"${a}>${g}</g>${lo < 0 ? `<g clip-path="url(#${i}d)" style="--k:var(--bad)"${a}>${g}</g>` : ''}`;
  return `<div class="bl" data-bl><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="${i}u"><path d="M-9-9H${W + 9}V${y0 + (lo < 0 ? 0 : 9)}H-9z"/></clipPath><clipPath id="${i}d"><path d="M-9 ${y0}H${W + 9}V${H + 9}H-9z"/></clipPath></defs>${two(`<path class="fill" d="${d}V${y0}H${W - 5}z" style="fill:var(--k)" opacity=".13"/>`)}<path d="M5 ${y0}H${W - 5}" style="stroke:var(--line)"/>${two(`<path class="thr" pathLength="1" d="${d}" fill="none" style="stroke:var(--k);--w:.2s" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`)}<circle cx="5" cy="${y(bal)}" r="8" style="fill:${cl}" opacity=".18" data-h/><circle cx="5" cy="${y(bal)}" r="4.5" style="fill:${cl}" data-p/></svg><p><span>${near(first)}</span><span data-c>حركة الرصيد</span><span>اليوم</span></p></div>`;
}
const read = (el, X) => { // الإصبع على الخط
  const q = s => el.querySelector(s), P = BL.P; let p = null; if (X !== null) { const b = el.getBoundingClientRect(), x = (X - b.left) / b.width * W; p = P.filter(p => p.x >= x - 4).at(-1) || P[0]; }
  const x = p ? p.x : 5, v = p ? p.b : BL.bal; for (const s of ['[data-h]', '[data-p]']) { q(s).setAttribute('cx', x); q(s).setAttribute('cy', BL.y(v)); q(s).style.fill = v < 0 ? 'var(--bad)' : BL.c; }
  q('[data-c]').innerHTML = p ? `${dm(p.d)} · ${B(p.b)}` : 'حركة الرصيد';
};
for (const e of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave']) v.addEventListener(e, ev => { const el = ev.target.closest?.('[data-bl]'); if (!el || !BL) return; const on = e === 'pointerdown' || (e === 'pointermove' && (ev.pointerType === 'mouse' || ev.buttons)); if (on) read(el, ev.clientX); else if (e !== 'pointermove') read(el, null); }, true);
// الكبسات المدوّرة: [رسمتها، اسمها، شو بتعمل، أساسية؟، مسكّرة؟]
const QI = { down: '<path d="M12 4v15M6 13l6 6 6-6"/>', up: '<path d="M12 20V5M6 11l6-6 6 6"/>', cut: '<circle cx="6" cy="7" r="2.500"/><circle cx="6" cy="17" r="2.500"/><path d="M8 8.500 20 17M8 15.500 20 7"/>', scale: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7a3.200 3.200 0 0 0 6 0zM19 7l-3 7a3.200 3.200 0 0 0 6 0z"/>', list: '<path d="M5 7h14M5 12h14M5 17h9"/>', src: '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>', waste: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>', pin: '<path d="M12 21v-6M7 15h10l-2-5V4H9v6z"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', pen: '<path d="M4 20l1-4L16.500 4.500l3 3L8 19zM14 7l3 3"/>', more: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>' };
const acts = l => `<div class="acts">${l.map(([i, t, a, p, no]) => `<button class="qb${p ? ' p' : ''}" ${a} ${no ? 'disabled' : ''}><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${QI[i]}</svg></i>${t}</button>`).join('')}</div>`;
const seg = (w, c, y = 1) => w > 0 ? `<i class="${y ? 'yarn' : ''}" style="width:${w.toFixed(2)}%;--c:${c}"></i>` : '';

/* ---------- الشاشات ---------- */
function yarn() {
  const all = db.T.map(t => ({ t, kg: r2(db.F.reduce((s, f) => s + acc(f.id, t.id).bal, 0)) })).filter(x => !x.t.del && db.M.some(m => m.k !== 'T' && !off(m) && partOf(m, x.t.id) !== null));
  if (ui.ht && !all.some(x => x.t.id === ui.ht)) ui.ht = 0;
  const main = all.filter(x => x.t.id <= 3), oth = all.filter(x => x.t.id > 3).sort((a, b) => !!a.t.u - !!b.t.u || b.kg - a.kg), minus = all.some(x => x.kg < 0);
  const tot = r2(all.filter(x => !ui.ht || x.t.id === ui.ht).reduce((s, x) => s + x.kg, 0));
  const rows = db.F.filter(f => !f.del).map(f => ({ f, ty: typesOf(db, f.id).filter(t => !t.del && (!ui.ht || t.id === ui.ht)).map(t => ({ t, kg: acc(f.id, t.id).bal })) }))
    .filter(x => !ui.ht || x.ty.length).map(x => ({ ...x, kg: r2(x.ty.reduce((s, y) => s + y.kg, 0)) })).sort((a, b) => b.kg - a.kg);
  const top = Math.max(...rows.map(r => r.kg), 1);
  const why = tot < 0 ? 'الخام الخارج أكتر من الخيط الداخل المسجّل، يعني في وصولات خيط ناقصة.' : 'فيه الخيط اللي لسا عندهن، ومعه هالك لسا ما ترصّد.';
  const n = id => db.F.filter(f => !f.del && acc(f.id, id).bal).length, tile = x => `<button data-a="${x.t.u ? 'go" data-v="raw' : `ht" data-t="${x.t.id}`}" aria-pressed="${ui.ht === x.t.id}" style="--h:${col(x.t.id)}"><b>${esc(x.t.n)}</b><strong>${x.t.u ? N(-x.kg) : B(x.kg)}</strong><small>${x.t.u ? 'اضغط واختار النوع' : (k => k === 1 ? 'عند مصنع واحد' : k === 2 ? 'عند مصنعين' : k ? `عند ${N(k)} مصانع` : 'خلص كله')(n(x.t.id))}</small>${spool(x.t.id, x.kg)}</button>`;
  const set = rows.some(x => settlesOf(x.f.id, ui.ht)[0]);
  return `<section class="hero"><div class="w"><p class="lead">الباقي عند المصانع، بالكيلو</p><div class="dhs yt">${[...main, ...oth].map(tile).join('')}</div>${ui.ht ? `<div class="dp" style="--h:${col(ui.ht)}"><div class="hd2"><div><p class="lead">${esc(tn(ui.ht))}</p>${BIG(tot, 'كيلو خيط')}</div></div><p class="sub">${why}</p><button class="lnk" data-a="rename">تعديل الاسم والنمرة، أو حذفه</button></div>` : minus ? '<p class="sub yn">الأحمر: طلع خام أكتر من الخيط المسجّل.</p>' : ''}
${acts([['list', 'بيان الحركة', `data-a="stmt" data-f="0" data-t="${ui.ht || 0}"`], ['src', 'المصادر', 'data-a="go" data-v="src"'], ['waste', 'الهالك', 'data-a="go" data-v="waste"']])}</div></section>
<div class="w"><div class="sec"><h2>المصانع</h2>${ui.ht ? '<button data-a="ht" data-t="0">كل أنواع الخيط</button>' : `<span>${set ? N(rows.length) : 'لسا ما ترصّدت مع حدا'}</span>`}</div>
<div class="list">${rows.map(r => {
    const s = settlesOf(r.f.id, ui.ht)[0], lead = r.ty.slice().sort((a, b) => b.kg - a.kg)[0];
    return `<button class="f fc" data-a="fac" data-f="${r.f.id}">${spool(lead?.t.id, lead ? r.kg : 0)}<span class="fb"><span class="r"><span class="nm">${esc(r.f.n)}</span><span class="kg">${B(r.kg)}</span></span>
${r.kg > 0 ? `<span class="track">${r.ty.map(y => seg(Math.max(0, y.kg) / top * 100, col(y.t.id))).join('')}</span>` : ''}
<span class="keys">${r.ty.map(y => `<span style="--c:${col(y.t.id)}"><i class="dot"></i>${esc(y.t.n)}${r.ty.length > 1 ? ` <b>${B(y.kg)}</b>` : ''}</span>`).join('') || (db.M.some(m => m.f === r.f.id) ? 'ما في حركات محسوبة بالرصيد' : 'لسا ما في حركات')}</span>${set ? `<span class="last">${s ? `آخر ترصيد ${near(s.d)}` : 'لسا ما ترصّدتو'}</span>` : ''}</span></button>`;
  }).join('')}</div>${cover()}</div>`;
}
// كونة صغيرة بلون الخيط. فاضية إذا خلص أو بالسالب
const spool = (t, kg) => `<svg class="spl" viewBox="0 0 46 58" aria-hidden="true">${kg > 0 ? cone(23, 54, 40, col(t)) : core(23, 52, 24)}</svg>`;

const cnt = c => c === 1 ? 'وصل واحد' : c === 2 ? 'وصلين' : `${N(c)} ${c < 11 ? 'وصولات' : 'وصل'}`;
const srcList = l => l.length ? `<div class="sec"><h2>الخيط الداخل حسب المصدر</h2></div><div class="wr">${l.map(x => `<div><div class="r"><b>${esc(pn(x.p))}</b><span><strong>${N(x.kg)}</strong> <small style="display:inline">كيلو</small></span></div><small>${[x.n && boxes(x.n), cnt(x.c), x.z && 'ناقص وزن'].filter(Boolean).join(' · ')}</small></div>`).join('')}</div>` : '';
const cover = () => LN ? '' : `<div class="cov"><h2>شو بتغطي هالأرقام</h2><p>${esc(db.cover?.txt || 'الأسماء والأرقام هون مخترعة للتجربة بس.')}</p><p>الحركات اللي بتسجّلها ما بتنحفظ لما تسكّر الصفحة. بيضل بس آخر مصدر وآخر نوع خيط اخترتهن.</p></div>`;

/* ---------- خام لسا بلا نوع خيط، واللي نوعه تقدير ---------- */
const guessed = f => db.M.filter(m => (!f || m.f === f) && m.g && !off(m) && unkPart(db, m) === null).sort(byTime).reverse(), pkg = m => unkPart(db, m) ?? partOf(m, m.g);
const lost = f => db.M.filter(m => (!f || m.f === f) && !off(m) && unkPart(db, m) !== null).sort(byTime).reverse(), lkg = l => r2(l.reduce((s, m) => s + pkg(m), 0));
const perms = n => n === 1 ? 'إذن واحد' : n === 2 ? 'إذنين' : `${N(n)} ${n < 11 ? 'أذونات' : 'إذن'}`;
function rawView() {
  const grp = get => db.F.map(f => ({ f, l: get(f.id) })).filter(x => x.l.length).sort((a, b) => lkg(b.l) - lkg(a.l)), all = lost(), gs = grp(guessed);
  const list = (g, id) => g.map(x => `<div class="sec" id="${id}${x.f.id}"><h2>${esc(x.f.n)}</h2><span>${perms(x.l.length)} · ${KG(lkg(x.l))}</span></div><div class="grp">${x.l.map(m => `<button class="mv" data-a="pickt" data-id="${m.id}"><span><b>${m.doc ? `إذن <bdi>${esc(m.doc)}</bdi>` : 'بلا رقم إذن'}</b><small>${near(m.d)}${m.fb ? ` · مكتوب: ${esc(m.fb)}` : ''}</small></span><span class="q">${N(pkg(m))}<small style="color:var(--ac)">${id === 'g' ? 'اختار الخيط' : `<i class="dot" style="--c:${col(m.g)}"></i>${esc(tn(m.g))}`}</small></span></button>`).join('')}</div>`).join('');
  return `<section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="yarn" aria-label="رجوع للمصانع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>نوع خيط الخام</h1></div><p class="lead">خام لسا بلا نوع خيط</p>${BIG(lkg(all))}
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
  return `<section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="yarn" aria-label="رجوع للمصانع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>المصادر</h1></div><p class="lead">الباقي إلك عندهن</p>${o.length ? BIG(left, 'كيلو خيط') : '<div class="big"><small>ما في تثبيت مفتوح</small></div>'}
<p class="sub">ثبّتها ولسا ما سحبتها.</p>${acts([['pin', 'تثبيت جديد', 'data-a="book"'], ['down', 'خيط داخل', 'data-a="new" data-k="S"']])}</div></section>
<div class="w"><div class="sec"><h2>المصادر</h2><span>كل الخيط اللي طلع منهن</span></div><div class="list">${l.map(x => `<button class="f" data-a="sr" data-p="${x.p}"><span class="r"><span class="nm">${esc(pn(x.p))}</span><span class="kg">${N(x.s?.kg || 0)}<small>كيلو</small></span></span><span class="last">${x.s ? [x.s.n && boxes(x.s.n), cnt(x.s.c), x.s.z && 'ناقص وزن'].filter(Boolean).join(' · ') : 'لسا ما سحبت منه'}</span>${x.o.map(b => `<span class="track" style="background:var(--soft);border-radius:6px;overflow:hidden">${seg(Math.min(100, (b.drawn - b.back) / b.k.kg * 100), col(b.k.t))}</span><span class="keys"><span>${esc(tn(b.k.t))}</span><span>سحبت <b>${N(b.drawn)}</b> من ${N(b.k.kg)}</span>${b.back ? `<span>رجع له <b>${N(b.back)}</b></span>` : ''}<span>${b.left < 0 ? 'زيادة' : 'باقي'} <b>${B(b.left, num(Math.abs(b.left)))}</b></span></span>`).join('')}</button>`).join('')}</div>
<p class="sub" style="margin:18px 4px 0">اللي ما إله تثبيت بيبيّن مجموعه بس.</p></div>`;
}
const slipRows = (l, ty) => foldM(l).slice().sort(byTime).reverse().map(m => `<button class="mv" ${tapR(m)}><span><b>${esc(fn(m.f))}</b><small>${[(ty || ownNo(m)) && `<i class="dot" style="--c:${col(m.t)}"></i>${esc(tnm(m, m.t))}`, near(m.d), m.doc && `وصل <bdi>${esc(m.doc)}</bdi>`, m.n && boxes(m.n), m.J && JW(m), m.st && `من ${esc(m.st)}`].filter(Boolean).join(' · ')}</small>${NT(m.note)}${BY(m)}${XS(m)}</span><span class="q">${m.kg ? N(m.kg) : NOKG}</span></button>`).join('');
const diffTxt = d => d ? `${d > 0 ? 'زايد' : 'ناقص'} ${KG(Math.abs(d))}` : 'بلا فرق';
function source() {
  const p = ui.p, ty = kinds(p); if (ui.pt && !ty.some(t => t.id === ui.pt)) ui.pt = 0;
  const in_ = x => !ui.pt || x.t === ui.pt, o = opens(p).filter(b => in_(b.k)), c = db.K.filter(k => k.p === p && k.close && in_(k)).sort((a, b) => a.close.d < b.close.d ? 1 : a.close.d > b.close.d ? -1 : b.id - a.id).map(k => booking(db, k));
  const back = db.M.filter(m => m.k === 'Y' && m.to === 'src' && m.p === p && in_(m)).sort(byTime).reverse();
  const free = db.M.filter(m => m.k === 'S' && (m.p || 0) === p && !m.b && in_(m)), all = sources(db, 0, ui.pt).find(x => x.p === p), left = r2(o.reduce((s, b) => s + b.left, 0)), dr = r2(o.reduce((s, b) => s + b.drawn, 0)), rt = r2(o.reduce((s, b) => s + b.back, 0)), bk = r2(o.reduce((s, b) => s + b.k.kg, 0)), cd = r2(c.reduce((s, b) => s + b.diff, 0));
  const one = o.length && o.every(b => b.k.t === o[0].k.t) ? o[0].k.t : 0, per = ty.map(t => ({ t, kg: r2(free.filter(m => m.t === t.id).reduce((s, m) => s + m.kg, 0)) })).filter(x => x.kg);
  const card = b => { const on = ui.kb === b.k.id; return sect(`kb${b.k.id}`, on, `<button class="hd" data-a="kb" data-id="${b.k.id}" aria-expanded="${on}"><span class="r"><b>تثبيت ${N(b.k.kg)}</b>${b.k.close ? `<small>${b.diff ? `فرق تصفية ${diffTxt(b.diff)}` : 'بلا فرق'}</small>` : `<strong>${B(b.left, num(Math.abs(b.left)))}</strong>`}${DNV}</span>${bar(b, col(b.k.t))}<small>${ty.length > 1 ? esc(tn(b.k.t)) + ' · ' : ''}سحبت ${N(b.drawn)} · ${cnt(b.slips.length)}${b.back ? ` · رجع له ${N(b.back)}` : ''} · ${b.k.close ? `من ${dm(b.k.d)} لـ ${dm(b.k.close.d)}، مصفّى` : `من ${dm(b.k.d)}، مفتوح`}</small>${[b.k.note, b.k.close?.note].filter(Boolean).map(n => `<small class="nt" style="display:block">${NI}${esc(n)}</small>`).join('')}${BY(b.k)}</button>`, () => `<div class="in"><div class="lk"><button class="lnk" data-a="kedit" data-id="${b.k.id}">تعديل التثبيت</button><button class="lnk" data-a="kclose" data-id="${b.k.id}">${b.k.close ? 'تعديل التصفية' : 'تصفية'}</button></div>${slipRows(b.slips) || '<p class="sub" style="padding:8px 0 0">لسا ما سحبت منه.</p>'}</div>`, 'bk', 'kb'); };
  return `<div class="cols w" style="padding-inline:0"><div class="stick"><section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="src" aria-label="رجوع للمصادر"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>${esc(pn(p))}</h1></div>
${ty.length > 1 ? `<div class="chips" style="margin:4px 0 16px"><button class="chip" data-a="pt" data-t="0" aria-pressed="${!ui.pt}">الكل</button>${ty.map(t => `<button class="chip" data-a="pt" data-t="${t.id}" aria-pressed="${ui.pt === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}</div>` : ''}
${o.length ? `<p class="lead">${leftTxt(left)}${one ? '، ' + esc(tn(one)) : ''}</p>${BIG(left, 'كيلو', num(Math.abs(left)))}<div class="eq"><div class="track" style="margin-top:14px;background:var(--soft);border-radius:6px;overflow:hidden">${seg(Math.min(100, (dr - rt) / bk * 100), one ? col(one) : 'var(--raw)')}</div><dl><div><dt>${o.length === 1 ? `التثبيت، ${dm(o[0].k.d)}` : 'التثبيتات المفتوحة'}</dt><dd>${N(bk)}</dd></div><div><dt>سحبت</dt><dd><bdi>${dr ? '−' : ''}${num(dr)}</bdi></dd></div>${rt ? `<div><dt>خيط رجع له، انزاد على الباقي</dt><dd>${SG(rt)}</dd></div>` : ''}<div class="tot"><dt>${leftTxt(left)}</dt><dd>${B(left, num(Math.abs(left)))}</dd></div></dl></div>`
    : `<p class="lead">كل الخيط اللي طلع منه</p>${BIG(all?.kg || 0)}<p class="sub">${all ? `${[all.n && boxes(all.n), cnt(all.c), all.z && 'ناقص وزن'].filter(Boolean).join(' · ')}. ` : ''}ما في تثبيت مفتوح${p ? '' : '، وهدول وصولات ما انكتب مصدرهن'}.</p>`}
${p ? acts([['down', 'خيط داخل', 'data-a="new" data-k="S"'], ['pin', 'تثبيت جديد', 'data-a="book"'], ['ok', 'تصفية', `data-a="kclose" data-id="${o[0]?.k.id || 0}"`, 0, !o.length]]) : ''}</div></section></div>
<div class="w" style="width:100%">${drawn(p, ty)}${o.length ? `<div class="sec"><h2>${o.length > 1 ? 'التثبيتات المفتوحة' : 'التثبيت المفتوح'}</h2></div>${o.map(card).join('')}` : ''}
${back.length ? `<div class="sec"><h2>خيط رجع له</h2><span>${KG(add(back, 'kg'))}</span></div><div class="grp">${back.map(m => `<button class="mv" data-a="edit" data-id="${m.id}"><span><b>من ${esc(fn(m.f))}</b><small>${esc(tn(m.t))} · ${near(m.d)}${m.n ? ' · ' + boxes(m.n) : ''}${m.b ? '' : ' · بلا تثبيت'}</small>${NT(m.note)}${BY(m)}</span><span class="q">${SG(m.kg)}</span></button>`).join('')}</div><p class="sub" style="margin:10px 4px 0">بينزاد على الباقي إلك من التثبيت المفتوح.</p>` : ''}
${free.length ? `<div class="sec"><h2>${p ? 'سحبت بلا تثبيت' : 'الوصولات'}</h2><span>${KG(r2(free.reduce((s, m) => s + m.kg, 0)))}</span></div>${per.length > 1 ? `<div class="keys" style="margin:0 4px 10px">${per.map(x => `<span style="--c:${col(x.t.id)}"><i class="dot"></i>${esc(x.t.n)} <b>${N(x.kg)}</b></span>`).join('')}</div>` : ''}<div class="grp">${slipRows(free, ty.length > 1 && !ui.pt)}</div>` : ''}
${c.length ? `<div class="sec"><h2>تثبيتات مصفّاة</h2><span>مجموع الفرق: ${diffTxt(cd)}</span></div>${c.map(card).join('')}<p class="sub" style="margin:14px 4px 0">فرق التصفية مو هالك.</p>` : ''}</div></div>`;
}


function factory() {
  const f = ui.f, ty = typesOf(db, f).filter(t => !t.del || t.id === ui.t);
  if (ui.t && !ty.some(t => t.id === ui.t)) ui.t = 0;
  const as = accs(f, ui.t), s = sum(as), av = r2(s.open + s.sent + s.inn), gone = r2(s.out + s.ret), one = as.length === 1 ? as[0] : null, base = Math.max(av, r2(s.raw + gone), 1);
  const uk = r2(ty.filter(t => t.u).reduce((s, t) => s - acc(f, t.id).bal, 0));
  const rem = ty.filter(t => !ui.t || t.id === ui.t).map(t => ({ t, kg: acc(f, t.id).bal }));
  const yk = ty.filter(t => !t.u).map(t => { const a = acc(f, t.id); return { t, kg: a.bal, raw: sum([a]).raw }; }).sort((a, b) => b.kg - a.kg), cap = yk.slice(0, 3).some(x => num(x.kg).length > 10) ? 2 : 3, up = yk.slice(0, cap), dn = yk.slice(cap), un = ty.find(t => t.u), LT = ty.filter(t => !ui.t || t.id === ui.t), lead = ui.t && !unk(ui.t) ? ui.t : yk[0]?.t.id;
  const why = as.length && !s.sent && !s.raw && !gone && !s.inn && as.every(a => a.since) ? 'ترصّدتو على هالرقم، وما في هالك جوّاته.' : s.bal < 0 ? `طلع خام أكتر من الخيط المسجّل إله بـ ${KG(-s.bal)}. ${uk && !ui.t ? '' : 'يعني في وصولات خيط ناقصة.'}` : 'الباقي فيه الخيط اللي لسا عنده والهالك سوا. قديش منه هالك بيبيّن لما ترصّد معه.', ukT = uk && !unk(ui.t) ? ` ${ui.t ? 'وفي كمان' : 'منه'} ${KG(uk)} خام لسا بلا نوع خيط${ui.t ? '، مو محسوبين هون' : ''}.` : '';
  const row = (t, kg) => `<button data-a="ft" data-t="${ui.t === t.id ? 0 : t.id}" aria-pressed="${ui.t === t.id}"><span><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</span><strong>${B(kg)}</strong></button>`;
  const acct = `<div class="eq"><div class="track">${seg(Math.min(s.raw, base) / base * 100, 'var(--raw)', 0)}${seg(Math.min(gone, base) / base * 100, 'var(--mut)', 0)}${rem.map(r => seg(Math.max(0, r.kg) / base * 100, col(r.t.id))).join('')}</div>
<dl><div><dt>${one && one.since ? `رصيد البداية، ${dm(one.since)}` : 'رصيد البداية'}</dt><dd>${N(s.open)}</dd></div><div><dt>خيط داخل</dt><dd>${SG(s.sent)}</dd></div><div><dt><i class="dot" style="--c:var(--raw)"></i>خام خارج</dt><dd><bdi>${s.raw ? '−' : ''}${num(s.raw)}</bdi></dd></div>${s.inn ? `<div><dt>خيط من مصنع تاني</dt><dd>${SG(s.inn)}</dd></div>` : ''}${s.out ? `<div><dt><i class="dot" style="--c:var(--mut)"></i>خيط خارج</dt><dd><bdi>−${num(s.out)}</bdi></dd></div>` : ''}${s.ret ? `<div><dt><i class="dot" style="--c:var(--mut)"></i>خيط خارج للمورّد</dt><dd><bdi>−${num(s.ret)}</bdi></dd></div>` : ''}<div class="tot"><dt>الباقي</dt><dd>${B(s.bal)}</dd></div></dl>
<p class="sub">${why}${ukT}</p></div>`;
  const TY = [...yk, ...(un ? [{ t: un, kg: acc(f, un.id).bal }] : [])], pic = side(150, 104, `${pc(roll(4, 20, 72, 14, s.raw > 0 ? 34 : 8), .08)}${thr(`M110 ${s.bal > 0 ? 8 : 40}C104 -8 92 30 80 33`, col(lead || 1), .15)}${pc(s.bal > 0 ? cone(110, 92, 66, col(lead || 1)) : core(110, 92), 0)}`);
  return `<div class="cols w" style="padding-inline:0"><div class="stick"><section class="hero" style="padding-top:0"><div class="w"><div class="fh">${BACK('yarn', 'رجوع للمصانع')}<h1>${esc(fn(f))}</h1></div>
<div class="dp" style="--h:${col(lead || 1)}"><div class="hd2"><div><p class="lead">الباقي عنده${ui.t ? '، ' + esc(tn(ui.t)) : ''}</p>${BIG(s.bal)}${TY.length === 1 ? `<p class="sub">${esc(TY[0].t.n)}</p>` : ''}</div>${pic}</div>
${s.bal < 0 || ukT ? `<p class="sub">${s.bal < 0 ? why : ''}${ukT}</p>` : ''}${line(f, LT, col(lead || 1))}
<div class="rk">${TY.length > 1 ? TY.map(x => `<button data-a="ft" data-t="${ui.t === x.t.id ? 0 : x.t.id}" aria-pressed="${ui.t === x.t.id}"><i class="dot" style="--c:${col(x.t.id)}"></i><span><b>${esc(x.t.n)}</b></span><strong>${B(x.kg)}</strong></button>`).join('') : ''}<div class="rko"><i class="dot" style="--c:var(--raw)"></i><span>خام خارج</span><strong>${N(s.raw)}</strong></div></div>${uk ? '<button class="lnk" data-a="raw">اختار نوع خيطهن</button>' : guessed(f).length ? `<button class="lnk" data-a="raw">نوع الخيط تقدير بـ ${perms(guessed(f).length)}، شوفهن</button>` : ''}</div>
${acts([['down', 'خيط داخل', 'data-a="new" data-k="S"'], ['up', 'خام خارج', 'data-a="new" data-k="R"'], ['cut', 'تشكيل', 'data-a="new" data-k="shape"'], ['scale', 'ترصيد', 'data-a="settle"']])}</div></section></div>
<div class="w" style="width:100%"><div class="seg">${[['mv', 'بيان الحركة'], ['ac', 'الحساب'], ['sr', 'المصادر'], ['st', 'الترصيدات']].map(([k, t]) => `<button data-a="tab" data-v="${k}" aria-pressed="${ui.tab === k}">${t}</button>`).join('')}</div>
${ui.tab === 'ac' ? `${acct}<button class="lnk" data-a="new" data-k="Y">خيط خارج: بيع، نقل، أو للمورّد</button>` : ui.tab === 'mv' ? stmt(f, ui.t) : ui.tab === 'sr' ? srcList(sources(db, f, ui.t)) || '<p class="empty">ما في خيط داخل لهون.</p>' : settles(f, s)}</div></div>`;
}
// بيان الحركة: لمصنع، لخيط، أو للاتنين سوا. كل خيط رصيده لحاله
const RNG = { all: 'الكل', wk: 'هالأسبوع', wp: 'الأسبوع الماضي', m: 'هالشهر', p: 'الشهر الماضي', r: 'تاريخ' };
const week = (n = 0, t = new Date()) => { const d = t.getDate() - (t.getDay() + 1) % 7 - n * 7, f = i => iso(new Date(t.getFullYear(), t.getMonth(), d + i, 12)); return [f(0), f(6), f(5)]; };
const range = (k = ui.rg || 'all', d1 = ui.d1, d2 = ui.d2) => { const n = new Date(), a = (y, m) => iso(new Date(y, m, 1, 12)), z = (y, m) => iso(new Date(y, m + 1, 0, 12)), y = n.getFullYear(), m = n.getMonth(); return k === 'wk' || k === 'wp' ? week(k === 'wp' ? 1 : 0) : k === 'm' ? [a(y, m), z(y, m)] : k === 'p' ? [a(y, m - 1), z(y, m - 1)] : k === 'r' ? [d1 || '', d2 || ''] : ['', '']; };
// كبسات الفترة: a اسم الكبسة، on المختار، i وj خانات التاريخ
const rngBar = (a, on, i, j) => `<div class="chips rg row1${a === 'rg' ? ' rg6' : ''}">${Object.keys(RNG).filter(k => a === 'rg' || (k !== 'wk' && k !== 'wp')).map(k => `<button class="chip" data-a="${a}" data-v="${k}" aria-pressed="${on === k}">${RNG[k]}</button>`).join('')}</div>${on === 'r' ? `<div class="g2 rgd"><label>من<input type="date" class="tx" id="${i}" max="${ago(0)}" value="${ui[i] || ''}"></label><label>لـ<input type="date" class="tx" id="${j}" max="${ago(0)}" value="${ui[j] || ''}"></label></div>` : ''}`;
// قديش سحبت من المصدر بفترة، من الوصولات نفسها، بلا علاقة بالتثبيتات. واللي رجع له بسطر لحاله، ما بينطرح
function drawn(p, ty) {
  const on = ui.sg || 'all', [a, z] = range(on, ui.s1, ui.s2), in_ = m => !ui.pt || m.t === ui.pt, S = db.M.filter(m => m.k === 'S' && (m.p || 0) === p && in_(m)), Y = db.M.filter(m => m.k === 'Y' && m.to === 'src' && m.p === p && in_(m)); if (!S.length) return '';
  const at = m => on === 'all' || (m.d && (!a || m.d >= a) && (!z || m.d <= z)), l = S.filter(at), y = Y.filter(at), nd = on === 'all' ? [] : S.filter(m => !m.d), nk = l.filter(m => !m.kg).length, n = add(l, 'n'), show = on === 'all' ? [] : l.slice().sort(byTime).reverse().slice(0, ui.sa ? l.length : 30);
  const per = ty.map(t => ({ t, kg: add(l.filter(m => m.t === t.id), 'kg') })).filter(x => x.kg), wh = on === 'all' ? 'من أول وصل لهلق' : when(a, z);
  return `<div class="sec" id="drawn"><h2>قديش سحبت</h2><span>بلا التثبيتات</span></div>${rngBar('sg', on, 's1', 's2')}
<div class="wr"><div class="lt" style="padding-inline:0"><span><b>سحبت</b><small>${wh}</small></span><span class="kq"><strong>${N(add(l, 'kg'))}</strong><small>${l.length ? [cnt(l.length), n && boxes(n)].filter(Boolean).join(' · ') : 'ما في وصولات'}</small></span></div>${per.length > 1 && !ui.pt ? `<div class="keys">${per.map(x => `<span style="--c:${col(x.t.id)}"><i class="dot"></i>${esc(x.t.n)} <b>${N(x.kg)}</b></span>`).join('')}</div>` : ''}${y.length ? `<div class="r"><b>رجع له، لحاله</b><strong>${N(add(y, 'kg'))}</strong></div>` : ''}${nk ? `<div class="sub">${nk === 1 ? 'في وصل بلا وزن، وما دخل' : `في ${cnt(nk)} بلا وزن، وما دخلوا`} بالمجموع.</div>` : ''}${nd.length ? `<div class="sub">غير ${nd.length === 1 ? 'وصل ما إله' : `${cnt(nd.length)} ما إلهن`} تاريخ، ${KG(add(nd, 'kg'))}، مو داخل بالفترة.</div>` : ''}</div>
${show.length ? `<div class="grp" style="margin-top:14px">${slipRows(show, ty.length > 1 && !ui.pt)}</div>` : ''}${on !== 'all' && l.length > show.length ? `<button class="more" data-a="sa">الوصولات الأقدم (${l.length - show.length})</button>` : ''}`;
}
function stmt(f, t) {
  const T = db.T.filter(x => t ? x.id === t : db.M.some(m => f ? touches(m, f, x.id) : m.k !== 'D' && !off(m) && (m.k === 'T' ? m.lines.some(l => l.t === x.id) : partOf(m, x.id) !== null)));
  const [d1, d2] = range(), L = T.map(x => ({ t: x, ...between(ledger(db, f, x.id), d1, d2) })).filter(x => t || x.rows.length || x.open), many = L.length > 1;
  const W = ui.rg === 'wk' || ui.rg === 'wp' ? week(ui.rg === 'wp' ? 1 : 0) : null, fri = W ? db.M.filter(m => m.d === W[1] && 'SRYT'.includes(m.k) && !m.buy && (!f || m.f === f || m.tf === f) && (!t || (m.k === 'T' ? m.lines.some(l => l.t === t) : partOf(m, t) !== null))).length : 0;
  const head = rngBar('rg', ui.rg || 'all', 'd1', 'd2') + (W ? `<p class="sub wkl">السبت ${dm(W[0])} للخميس ${dm(W[2])}${fri ? `. ومعه ${fri === 1 ? 'حركة' : fri === 2 ? 'حركتين' : `${N(fri)} ${fri < 11 ? 'حركات' : 'حركة'}`} من الجمعة ${dm(W[1])}` : ''}.</p>` : '');
  const rows = L.flatMap(x => fold(x.rows)).sort((a, b) => byTime(a.m, b.m) || a.t - b.t).reverse(), show = ui.all ? rows : rows.slice(0, 30);
  // مو محسوبين: skip فوق لحالهن، والأقدم من بداية الحساب ورا كبسة
  const X = db.M.filter(m => off(m) && !m.buy && 'SRYT'.includes(m.k) && (!f || m.f === f || m.tf === f) && (!t || (m.k === 'T' ? m.lines.some(l => l.t === t) : partOf(m, t) !== null)) && (!d1 || m.d >= d1) && (!d2 || m.d <= d2)).sort(byTime).reverse(), nc = X.filter(m => !old(m)), od = X.filter(old);
  const ncs = nc.length ? `<div class="sec"><h2>مو محسوبين ببرنامج الحسابات</h2><span>${nc.length === 1 ? 'حركة وحدة' : nc.length === 2 ? 'حركتين' : `${N(nc.length)} ${nc.length < 11 ? 'حركات' : 'حركة'}`}</span></div><div class="grp">${nc.map(m => offRow(m, f)).join('')}</div>${t ? '' : '<p class="sub" style="margin:8px 4px 0">ما بيغيّروا الرصيد.</p>'}<div class="sec"><h2>الحركات</h2></div>` : '';
  const ods = od.length ? fcard('old', ui.old, `حركات قبل ${dm(db.from)}`, `<small>${N(od.length)} ${od.length % 100 > 2 && od.length % 100 < 11 ? "حركات" : "حركة"}، للعرض بس</small>`, () => `<div class="grp">${od.map(m => offRow(m, f)).join('')}</div>`) : '';
  if (!L.length) return head + `<p class="empty">${db.M.some(m => !f || m.f === f) ? X.length ? 'ما في حركات محسوبة بالرصيد.' : 'ما في حركات بهالفترة.' : 'لسا ما في حركات. ابدأ بخيط داخل.'}</p>${ncs}${ods}`;
  const sum = L.map(x => `<div class="sm"><p>${many || !f || x.t.del ? `<i class="dot" style="--c:${col(x.t.id)}"></i>${esc(x.t.n)}${x.t.del ? '، محذوف' : ''}` : 'المجموع'}</p>${d1 || x.open ? `<span class="op">${x.op ? 'رصيد البداية' : `الرصيد قبل${d1 ? ` ${dm(d1)}` : ''}`} ${B(x.open)}</span>` : ''}<span class="n3"><span>داخل<b>${SG(x.inn)}</b></span><span>خارج<b>${N(x.out)}</b></span><span>الرصيد<b>${B(x.close)}</b></span></span>${x.adj ? `<span class="op">الترصيد ${x.adj > 0 ? `<span class="gx">زاد ${N(x.adj)}</span>` : `نزّل ${N(-x.adj)}`}</span>` : ''}</div>`).join('');
  return `${head}<div class="wr sms">${sum}</div>${ncs}${show.length ? `<div class="grp" style="border:0">${show.map(x => stRow(x, f, many)).join('')}</div>` : '<p class="empty">ما في حركات بهالفترة.</p>'}${rows.length > show.length ? `<button class="more" data-a="all">الحركات الأقدم (${rows.length - show.length})</button>` : ''}${rows.length > show.length ? '' : ods}`;
}
const offRow = (m, f) => stRow({ m, t: m.t || m.parts?.[0].t || m.lines?.[0].t, off: 1 }, f, true);
function stRow(x, f, many) {
  const m = x.m, T = m.k === 'T' && !x.off, s = T && acc(m.f, x.t).settle[m.id], l = T && m.lines.find(l => l.t === x.t);
  const nm = m.k === 'T' ? MODE[m.mode] : m.k === 'S' ? 'خيط داخل' : m.k === 'O' ? 'رصيد بداية' : m.k === 'R' ? 'خام خارج' : x.mv ? 'خيط بين مصنعين' : x.inn ? 'خيط داخل' : 'خيط خارج';
  const w = m.k === 'Y' ? x.mv ? `من ${esc(fn(m.f))} لـ ${esc(fn(m.tf))}، ${KG(m.kg)}` : x.inn ? `من ${esc(fn(m.f))}` : `${f ? '' : esc(fn(m.f)) + ' · '}${toT(m)}` : m.own ? `لـ ${esc(m.own)}، مو من خيط المصانع` : f ? '' : esc(fn(m.f));
  const ex = [near(m.d), (many || ownNo(m)) && x.t && `<i class="dot" style="--c:${col(x.t)}"></i>${esc(m.k === 'R' ? m.w ? wName(m.w) : rn(x.t) : tnm(m, x.t))}`, w, m.k === 'R' && m.to && toT(m), m.doc && (m.k === 'R' ? 'إذن ' : 'وصل ') + `<bdi>${esc(m.doc)}</bdi>`, m.J && JW(m), m.fd && `وصل المصنع <bdi>${esc(m.fd)}</bdi>`, m.n && boxes(m.n), m.k === 'S' && esc(pn(m.p)), m.g && 'نوعه تقدير', m.k === 'R' && m.dh && esc(hn(m.dh)), dyeTxt(m), m.st && `من ${esc(m.st)}`, m.dn && 'تاريخه من برنامج الحسابات', m.parts && !x.off && `من خام وزنه ${N(accKg(m))}`, m.yk && `وزن الخام ${N(m.kg)}`, m.k === 'R' && m.dw && !m.yk && (m.uw ? `على وزن المصبغة، والمصنع كاتب ${N(m.kg)}` : `المصبغة وزنته ${N(m.dw)}`)].filter(Boolean).join(' · ');
  const more = T ? `${s.diff ? s.isWaste ? `<small class="ws">هالك ${KG(s.waste)}${s.pct != null ? `، ${P(s.pct)}` : ''}</small>` : `<small>${s.diff > 0 ? `نزل ${KG(s.diff)}` : `<span class="gx">زاد ${KG(-s.diff)}</span>`}، مو هالك</small>` : ''}${l.was !== undefined && r2(l.was - s.was) ? `<small>وقت الترصيد كان ${KG(l.was)}، وبعدها تعدّلت حركة أقدم منه.</small>` : ''}` : '';
  if (x.off) return `<button class="mv sr nc" ${tapR(m)}><i class="${m.k === 'R' ? 'raw' : m.k === 'Y' ? 'out' : ''}" style="--c:${col(x.t)}"></i><span class="wt"><b>${nm}</b><small>${ex}</small>${NT(m.note)}${BY(m)}${XS(m)}</span><span class="q">${m.k === 'T' ? '' : m.kg ? N(m.kg) : NOKG}<small>مو محسوب</small></span></button>`;
  const a = r2((x.op || 0) + (x.inn || 0) - (x.out || 0) + (x.adj || 0));
  return `<button class="mv sr" ${tapR(m)}><i class="${m.k === 'R' ? 'raw' : m.k === 'Y' ? 'out' : ''}" style="--c:${T ? 'var(--ac)' : col(x.t)}"></i><span class="wt"><b>${nm}</b><small>${ex}</small>${more}${NT(m.note)}${BY(m)}${XS(m)}</span><span class="q">${m.k === 'S' && !m.kg ? NOKG : a ? SG(a) : ''}<small>الرصيد ${B(x.bal)}</small></span></button>`;
}
function bayan() {
  const f = db.F.some(x => x.id === ui.bf) ? ui.bf : 0, ty = db.T.filter(t => f ? typesOf(db, f).includes(t) : db.F.some(x => typesOf(db, x.id).includes(t))), t = ty.some(x => x.id === ui.bt) ? ui.bt : 0, one = t || (ty.length === 1 ? ty[0].id : 0), ch = (k, l, v) => `<div class="chips row1">${[{ id: 0, n: k === 'bf' ? 'كل المصانع' : 'كل الخيوط' }, ...l].map(x => `<button class="chip" data-a="bsel" data-k="${k}" data-v="${x.id}" aria-pressed="${v === x.id}">${k === 'bt' && x.id ? `<i class="dot" style="--c:${col(x.id)}"></i>` : ''}${esc(x.n)}${x.del ? '، محذوف' : ''}</button>`).join('')}</div>`;
  const bal = one ? r2((f ? [f] : db.F.map(x => x.id)).reduce((s, x) => s + acc(x, one).bal, 0)) : 0;
  return `<div class="bh"><div class="w fh">${BACK('yarn', 'رجوع للمصانع')}<h1>بيان الحركة</h1></div></div><section class="hero" style="padding-top:0"><div class="w"><span class="lb2">المصنع</span>${ch('bf', db.F.filter(x => db.M.some(m => m.f === x.id || m.tf === x.id)), f)}<span class="lb2">الخيط</span>${ch('bt', ty.slice().sort((a, b) => !!a.del - !!b.del), t)}${one ? `<p class="lead" style="margin-top:18px">الباقي هلأ، ${esc(tn(one))}${f ? ' عند ' + esc(fn(f)) : ''}</p>${BIG(bal)}` : ''}</div></section><div class="w" style="padding-top:8px">${stmt(f, t)}</div>`;
}
function settleRow(m, A, full) {
  const ls = m.lines.filter(l => !ui.t || l.t === ui.t);
  return `<button class="st" data-a="edit" data-id="${m.id}"><span class="r"><b>${MODE[m.mode]}</b>${full ? `<span>${day(m.d)}</span>` : ''}</span>${ls.map(l => {
    const s = A(l.t).settle[m.id];
    return `<span class="ln"><span><i class="dot" style="--c:${col(l.t)}"></i>${esc(tn(l.t))}</span>${m.mode === 'mark' ? `<span>الرصيد <strong>${N(s.now)}</strong> كيلو</span>` : `<span>كان <strong>${N(s.was)}</strong> وصار <strong>${N(s.now)}</strong></span>${s.diff ? s.isWaste ? `<span class="ws">هالك ${KG(s.waste)}${s.pct != null ? `، ${P(s.pct)}` : ''}</span>` : `<span>${s.diff > 0 ? `نزل ${KG(s.diff)}` : `<span class="gx">زاد ${KG(-s.diff)}</span>`}، مو هالك</span>` : ''}`}</span>${l.was !== undefined && r2(l.was - s.was) ? `<span class="note" style="display:block">وقت الترصيد كان ${KG(l.was)}، وبعدها تعدّلت حركة أقدم منه.</span>` : ''}`;
  }).join('')}${m.note ? `<span class="note" style="display:block">${NI}${esc(m.note)}</span>` : ''}${BY(m)}${XS(m)}</button>`;
}
function settles(f, s) {
  const c = {}, A = t => c[t] ||= acc(f, t), l = settlesOf(f, ui.t);
  if (!l.length) return '<p class="empty">لسا ما ترصّدتو. أول ترصيد بيبيّن الهالك.</p>';
  return `${s.pct != null ? `<div class="wr" style="margin:12px 0"><div><div class="r${LC(s.pct)}"><b>هالكه لهلأ</b><span><span class="k">${KG(s.waste)}</span><strong>${P(s.pct)}</strong></span></div></div></div>` : ''}<div class="list" style="grid-template-columns:minmax(0,1fr)">${l.map(m => settleRow(m, A, true)).join('')}</div>`;
}

function waste() {
  const T = db.T.filter(t => !t.u && db.F.some(f => acc(f.id, t.id).count));
  if (ui.wt && !T.some(t => t.id === ui.wt)) ui.wt = 0;
  const per = db.F.map(f => ({ n: f.n, id: f.id, s: sum(accs(f.id, ui.wt)), c: accs(f.id, ui.wt).length })).filter(x => x.c);
  const all = sum(per.map(p => p.s)), pt = T.filter(t => !ui.wt || t.id === ui.wt).map(t => ({ n: t.n, t: t.id, s: sum(db.F.map(f => acc(f.id, t.id))) }));
  all.pct = all.waste + all.wraw > 0 ? all.waste / (all.waste + all.wraw) * 100 : null;
  const mx = Math.max(...per.concat(pt).map(p => p.s.pct || 0), 1);
  const rows = l => l.slice().sort((a, b) => (b.s.pct ?? -1) - (a.s.pct ?? -1)).map(p => `<div><div class="r"><b>${p.t ? `<i class="dot" style="--c:${col(p.t)}"></i>` : ''}${esc(p.n)}</b>${p.s.pct != null ? `<span class="${LC(p.s.pct).trim()}"><span class="k">${KG(p.s.waste)}</span><strong>${P(p.s.pct)}</strong></span>` : '<span class="k" style="margin:0">لسا ما ترصّد</span>'}</div>${p.s.pct != null ? `<div class="wb"><i style="width:${(p.s.pct / mx * 100).toFixed(1)}%"></i></div>` : ''}</div>`).join('');
  return `<section class="hero" style="padding-top:0"><div class="w"><div class="fh"><button class="back" data-a="back" data-v="yarn" aria-label="رجوع للمصانع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button><h1>الهالك</h1></div><p class="lead${LC(all.pct || 0)}">الهالك المعروف${ui.wt ? '، ' + esc(tn(ui.wt)) : ''}</p><div class="big${LC(all.pct || 0)}" style="--n:5">${all.pct != null ? `<bdi>${all.pct.toFixed(1)}%</bdi><small>${KG(all.waste)}</small>` : '<small>لسا ما في ترصيد</small>'}</div>
<p class="sub">${all.pct != null ? `يعني من كل 100 كيلو خيط انشغلت، راح <span class="lx">${N(r2(Math.round(all.pct * 10) / 10))} هالك</span>. ` : ''}الرقم من الترصيدات بس، ما في نسبة محطوطة سلف.</p>
${T.length > 1 && all.pct != null ? `<div class="chips" style="margin-top:16px"><button class="chip" data-a="wt" data-t="0" aria-pressed="${!ui.wt}">الكل</button>${T.map(t => `<button class="chip" data-a="wt" data-t="${t.id}" aria-pressed="${ui.wt === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}</div>` : ''}</div></section>
${all.pct == null ? '<div class="w"><p class="empty" style="margin-top:22px">أول ما تترصّد مع مصنع، بيبيّن هون هالكه بالكيلو والنسبة.</p></div>' : `<div class="w"><div class="${ui.wt ? '' : 'cols'}"><div><div class="sec"><h2>حسب المصنع</h2></div><div class="wr">${rows(per)}</div></div>${ui.wt ? '' : `<div><div class="sec"><h2>حسب نوع الخيط</h2></div><div class="wr">${rows(pt)}</div></div>`}</div>
<p class="sub" style="margin:16px 4px">غير هاد، في ${KG(sum(per.map(p => p.s)).bal)} باقي عند المصانع، وهالكهن بيبيّن بالترصيد الجاي.</p></div>`}`;
}

/* ---------- التصبيغ: السلسلة، المصابغ، الإذن ---------- */
const SW = [['اسود', '#23252b'], ['كحلي', '#1f3158'], ['ابيض', '#fbfbf9'], ['افويت', '#f1e8d3'], ['سكري', '#f3e9cf'], ['بيج', '#d3b98f'], ['نبيتي', '#74202f'], ['برجندي', '#8a2347'], ['عنابي', '#6a1a2c'], ['كافيه', '#74513a'], ['بني', '#5f3d2a'], ['هافان', '#96613f'], ['عسلي', '#c98f2e'],
  ['فضي', '#b4bac4'], ['رمادي', '#8b919b'], ['روز', '#e79bb1'], ['زهري', '#ee9fbd'], ['زيتوني', '#6d7038'], ['زيتي', '#4d5f2f'], ['جيشي', '#56603f'], ['منت', '#9edcc8'], ['اصفر', '#efc02f'], ['سيمون', '#f2a088'], ['بانجاني', '#53264a'], ['فوشي', '#d23b88'], ['كشمي', '#c79c78'], ['لبني', '#a3c9ea'], ['لحمي', '#eec3a6'], ['الافندر', '#b7a3dc'], ['بترولي', '#1d5a66'], ['احمر', '#c3282d'], ['اخضر', '#2f8a55'], ['ازرق', '#2b62b5'], ['اورنج', '#ea7a2c'], ['انديجو', '#2f3a78']];
const swatch = n => { const p = plain(n || ''); return SW.find(([k]) => p.includes(plain(k)))?.[1] || '#aeb4bf'; };
const hn = id => db.H.find(h => h.id === id)?.n || 'بلا مصبغة', dh = p => p.y?.dh || p.m.dh || 0, rolls = n => n === 1 ? 'توب واحد' : n === 2 ? 'توبين' : `${N(n)} ${n < 11 ? 'أتواب' : 'توب'}`;
const age = d => d ? Math.round((pd(ago(0)) - pd(d)) / 864e5) : -1, ageT = d => { const a = age(d); return a < 0 ? 'بلا تاريخ' : a === 0 ? 'اليوم' : a === 1 ? 'من أمس' : a === 2 ? 'من يومين' : `من <bdi>${num(a)}</bdi> ${a < 11 ? 'أيام' : 'يوم'}`; };
// خام مشترى: R بلا مصنع ولا نوع خيط (f: 0, t: 0)، وbuy اسم اللي اشتراه منه. ما بينزل من خيط أي مصنع. وإذا انتقل لمصبغة تانية بيضل مشترى
const buyOf = m => { for (let i = 0; m && m.k === 'D' && i < 9; i++) m = db.M.find(x => x.id === m.r); return m?.buy || ''; };
const frm = m => { if (m.J && m.k === 'R' && new Set(m.J.l.map(x => x.f + '|' + (x.buy || ''))).size > 1) return m.J.l.map(x => buyOf(x) ? `<span class="gd">مشترى من ${esc(buyOf(x))}</span>` : esc(fn(x.f))).filter((x, i, a) => a.indexOf(x) === i).join(' + '); const b = buyOf(m); return b ? `<span class="gd">مشترى من ${esc(b)}</span>` : esc(fn(m.f)); };
const dn = p => p.m.doc ? `إذن <bdi>${esc(p.m.doc)}</bdi>` : 'إذن بلا رقم', PM = id => { const G = joint(db, id); return G ? joined(db, G) : dye(db, db.M.find(m => m.id === id)); };
// المدموج: الأوزان وبيناتهن + وأسماء المصانع
const JW = m => m.J.l.map(x => N(dyeKg(x))).join(' + '), jdoc = m => m.J.l.some(x => x.doc) ? m.doc : '', JN = m => m.k === 'S' ? 'وصل' : 'إذن';
const CFG = LN ? LN.cfg(db) : REAL.cfg || {}, HF = CFG.hf || 0; // المصبغة اللي إلها رقم حافظة، من البيانات
const nextHf = () => { const l = db.M.filter(m => m.dh === HF && /^\d+$/.test(m.hf || '')).sort(byTime).slice(-5); return l.length ? String(Math.max(...l.map(m => +m.hf)) + 1) : ''; };
const hfField = F => { if (!F.id && F.hf === undefined) F.hf = F.hfs = nextHf(); return fig('hf', 'رقم الحافظة', F.hfs && F.hf === F.hfs ? 'مقترح' : '', 0, 1); }; // بيتغيّر أو بينترك فاضي
// ذاكرة كل اسم لوحده، من الحركات نفسها: المصدر لأي مصنع وأي خيط، والمصنع أي خام ولأي مصبغة. اللي اختاره بإيده (h) ما بينكتب فوقه، واللي طلع لحاله (au) مكتوب جنبه
const lastM = ok => db.M.reduce((b, m) => ok(m) && (!b || byTime(b, m) < 0) ? m : b, null), inUse = (l, id) => !!id && db[l].some(x => x.id === id && !x.del && !x.u);
function recall(F) {
  if (F.id) return; const h = F.h ||= {}, au = F.au ||= {}, S = F.k === 'S', known = m => inUse('T', m.t); for (const k of ['f', 't', 'dh']) if (F[k] && F[k] !== au[k]) h[k] = 1;
  const set = (k, v) => { if (h[k]) return; v ||= 0; if (k === 't' && F.t !== v) delete F.tno; F[k] = au[k] = v; };
  if (F.kind === 'book') return set('t', [lastM(m => m.k === 'S' && m.p === F.p && known(m)), db.K.filter(k => k.p === F.p && known(k)).sort(byTime).at(-1)].filter(Boolean).sort(byTime).at(-1)?.t);
  if (isBuy(F)) { const n = (F.buy || '').trim(), l = lastM(m => m.buy && m.buy === n && inUse('H', m.dh)) || lastM(m => m.buy && inUse('H', m.dh)); return set('dh', l?.dh); }
  if (S) { const to = F.p ? [...new Set(db.M.filter(m => m.k === 'S' && m.p === F.p && m.f).map(m => m.f))] : []; set('f', to.length === 1 && inUse('F', to[0]) ? to[0] : 0); } else set('f', 0); // بيبعت لأكتر من مصنع: بيختار هو
  if (S) set('t', ((F.p && F.f && lastM(m => m.k === 'S' && m.p === F.p && m.f === F.f && known(m))) || (F.p && lastM(m => m.k === 'S' && m.p === F.p && known(m))) || (F.f && lastM(m => m.k === 'S' && m.f === F.f && known(m))) || 0).t);
  else {
    const l = F.f && (lastM(m => m.k === 'R' && m.f === F.f && known(m)) || lastM(m => m.k === 'S' && m.f === F.f && known(m)));
    if (!F.multi && !h.t) { set('t', l?.t); if (l?.w && inUse('W', l.w)) F.w = l.w; else delete F.w; }
    if (!F.to) set('dh', F.f && lastM(m => m.k === 'R' && m.f === F.f && inUse('H', m.dh))?.dh);
  }
}
const lbA = (F, k, n) => `<span class="lb">${n}${!F.id && F[k] && F.au?.[k] === F[k] && !F.h[k] ? (n.endsWith('؟') ? ' ' : '، ') + 'متل آخر مرة' : ''}</span>`;
// المدموجين بيبيّنوا سطر واحد، محل آخر واحد منهن. إذا بيناتهن ترصيد أو واحد برّا الفترة، بيضلوا سطرين
function fold(rows) {
  let o = rows; for (const j of db.J) {
    const G = j.m.map(i => joint(db, i)).find(Boolean); if (!G) continue; const ids = G.l.map(x => x.id), at = o.flatMap((x, i) => ids.includes(x.m.id) ? [i] : []), a = at[0], b = at.at(-1); if (at.length < 2 || o.slice(a, b).some(x => x.m.k === 'T')) continue;
    const l = at.map(i => o[i]), m = joinM({ j, l: l.map(x => x.m) }); let h = 0; m.J.l = G.l.filter(x => l.some(y => y.m.id === x.id));
    o = o.flatMap((x, i) => { if (i === b) return [{ ...x, m, inn: add(l, 'inn'), out: add(l, 'out') }]; if (at.includes(i)) { h = r2(h + x.inn - x.out); return []; } return [i > a && i < b ? { ...x, bal: r2(x.bal - h) } : x]; });
  } return o;
}
const foldM = l => db.J.length ? fold(l.slice().sort(byTime).map(m => ({ m, inn: 0, out: 0 }))).map(x => x.m) : l;
const tapR = m => m.J && m.k === 'S' ? `data-a="jv" data-id="${m.id}"` : m.k === 'R' && !m.z && !m.to ? `data-a="perm" data-id="${m.id}"` : `data-a="edit" data-id="${m.id}"`;
const dyeTxt = m => m.k !== 'R' || m.z || m.to ? '' : (p => p.st === 'wait' ? 'ناطر تشكيل' : p.st === 'done' ? 'خلص بالمصبغة' : 'بالمصبغة')(PM(m.id));
const WR = new Set(['new', 'settle', 'edit', 'book', 'kedit', 'kclose', 'rename', 'pickt', 'save', 'del', 'shape', 'rest', 'medit', 'unz', 'rare', 'fixb', 'twow', 'dw']);
const newest = (a, b) => byTime(b.m, a.m);

// شريط القماش: كل لون بحصته من الوزن، واللي رجع منه معبّى
const BACK = (view, t) => `<button class="back" data-a="back" data-v="${view}" aria-label="${t}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button>`;
function chain() { hush = !ui.eye; try { return home(); } finally { hush = false; } }
function home() {
  const all = permits(db), W = all.filter(p => p.st === 'wait').sort(newest), I = all.filter(p => p.st === 'in'), A = I.filter(p => p.ask && (!ui.me || p.y.by === ui.me)), mo = ago(0).slice(0, 7);
  const y = db.T.filter(t => !t.u).map(t => ({ t, kg: r2(db.F.reduce((s, f) => s + acc(f.id, t.id).bal, 0)) })).filter(x => x.kg).sort((a, b) => b.kg - a.kg), mine = r => r.d.startsWith(mo), rc = all.flatMap(p => p.c.flatMap(c => c.x.r)).concat(db.cover?.old || []).filter(mine), fx = db.M.filter(m => m.k === 'D' && m.v === 'fix' && !m.back && mine(m)), rk = r2(add(rc, 'k') - add(fx, 'kg'));
  const old = I.filter(p => p.m.d).sort((a, b) => byTime(a.m, b.m)), left = add(I, 'rem'), wt = add(W, 'rem'), top = y[0]?.kg || 0, nm = t => esc(t.nm || t.n);
  // الرسمة: تلات كونات، توب، أحواض، وقماش مطوي، والخيط ماشي بيناتهن
  const cs = y.slice(0, 3).filter(x => x.kg > 0).map(x => 100 * Math.max(.3, size(x.kg, top))), k = Math.min(1, 196 / cs.reduce((s, w) => s + w, 0)), ws = cs.map(w => w * k), od = cs.length === 3 ? [1, 0, 2] : cs.length === 2 ? [1, 0] : [0]; let cx = 286 - ws.reduce((s, w) => s + w, 0) / 2; const cp = [];
  for (const i of od) if (ws[i]) { cp[i] = cx + ws[i] / 2; cx += ws[i]; }
  const bx = cp[0] || 286, by = cp.length ? 208 - ws[0] * 1.22 : 158, tc = col(y[0]?.kg > 0 ? y[0].t.id : 0), mx = Math.max(top, wt, left, 1), dyeC = heap(I.flatMap(p => p.c.filter(c => c.st !== 'done').map(c => [c.x.n, c.open]))), rdy = heap(all.flatMap(p => p.c.flatMap(c => c.x.r.filter(mine).map(r => [c.x.n, r.k])))), bt = wt ? 320 + 30 * size(wt, mx) + 8 : 322, fo = folds(rdy), fh = fo.reduce((s, x) => s + x[1], 0), vt = dyeC.length || !left ? vats(dyeC, 220, 396) : vats([['#cfc8b8', 1]], 220, 396);
  const art = `<svg viewBox="180 70 210 550" aria-hidden="true">${thr(`M${cute(bx - 18)} ${cute(by + 7)}C${cute(bx - 88)} ${cute(by - 9)} 262 176 240 206S190 236 192 270S214 322 246 312M${wt ? 336 : 330} ${cute(bt)}C388 ${cute(bt + 22)} 206 372 198 408S206 440 ${left ? 226 : 262} ${left ? 440 : 446}M330 480C392 500 204 492 198 ${cute(598 - Math.min(62, fh * .5 + 30))}S210 ${cute(600 - Math.min(34, fh / 2))} 238 ${cute(600 - Math.min(34, fh / 2))}`, tc, .1)}
${cp.map((x, i) => pc(cone(x, i ? 206 : 208, ws[i], col(y[i].t.id)), i * .06)).join('') || pc(core(286, 206, 44), 0)}${pc(wt ? roll(242, 286, 108, 21, 8 + 30 * size(wt, mx)) : bare(248, 300, 92, 12), .1)}${vt}${pc(stack(232, 600, 124, fo), .3)}</svg>`;
  const st = (a, y0, l, g, t, x, ...s) => `<button class="ch${g ? ' g' : ''}" ${a} style="--y:${y0};--l:${l};--n:${hush ? 5 : num(x).length}"><b>${t}</b><strong>${B(x)}</strong>${hush ? '' : s.filter(Boolean).map(s => `<small>${s}</small>`).join('')}</button>`;
  const go2 = p => `data-a="${ui.ro || ui.me ? 'perm' : 'shape'}" data-id="${p.m.id}"`, L = all.filter(p => p.left && !p.ask && p.st !== 'wait').sort(newest), X = LN?.alerts(db) || [];
  const top2 = `${!ui.ro && A.length ? alertBox('q', A.length === 1 ? 'سؤال ناطر جوابك' : `${N(A.length)} أسئلة ناطرة جوابك`, A.map(p => `<button class="mv" data-a="perm" data-id="${p.m.id}"><span><b>${dn(p)}، ${frm(p.m)}</b><small>في ${KG(p.askKg ?? p.left)} بلا لون. شو هنن؟</small></span><span class="go">جاوب</span></button>`).join('')) : ''}${X.length ? alertBox('b', X.length === 1 ? 'تسجيلة ما انكتبت بالإكسل' : `${N(X.length)} تسجيلات ما انكتبت بالإكسل`, X.slice(0, 3).map(x => `<button class="mv" ${x.id ? `data-a="xgo" data-id="${x.id}"` : 'data-a="xl"'}><span><b>${esc(x.n)}</b><small>${esc(x.t)}</small></span><span class="go">افتح</span></button>`).join('') + (X.length > 3 ? '<button class="more" data-a="xl">شوف الكل</button>' : '')) : ''}`;
  return `${top2 ? `<div class="w als">${top2}</div>` : ''}<div class="hg"><section class="hero" style="padding-top:2px"><div class="w"><div class="thw"><div class="th">${art}
${st('data-a="go" data-v="yarn"', .1, .86, 1, 'خيط عند المصانع', top, y[0] ? nm(y[0].t) : 'كيلو', y[1] && `${N(y[1].kg)} ${nm(y[1].t)}`, y.length > 3 ? `و${N(y.length - 2)} أنواع تانية` : y[2] && `${N(y[2].kg)} ${nm(y[2].t)}`)}
${st('data-a="tb" data-v="wait"', .99, .54, 0, 'خام ناطر تشكيل', wt, W.length ? perms(W.length) : 'ما في شي ناطر')}
${st('data-a="tb" data-v="in"', 1.55, .54, 0, 'بالمصابغ', left, I.length ? `الأقدم ${ageT(old[0]?.m.d)}` : 'ما في شي')}
${st('data-a="tb" data-v="done"', 2.11, .54, 0, `جاهز خارج بشهر ${pd(ago(0)).getMonth() + 1}`, rk, rc.length ? rolls(add(rc, 'n')) : 'لسا ما وصل شي')}</div></div></div></section>
<div class="w">${LN ? LN.bar(db) : ''}<div class="cols"><div>${L.length ? `<div class="sec" id="hleft"><h2>إلها باقي تشكيل</h2></div><div class="grp">${L.map(p => `<button class="mv" ${go2(p)}><span><b>${dn(p)}، ${frm(p.m)}</b><small>${hdot(dh(p))}${esc(hn(dh(p)))} · تشكّل ${N(p.sum)}</small></span><span class="q">${N(p.left)}<small>${ui.ro || ui.me ? 'باقي' : 'كمّل'}</small></span></button>`).join('')}</div>` : ''}${W.length ? `<div class="sec"><h2>ناطر تشكيل</h2></div><div class="grp">${W.map(p => `<button class="mv" data-a="${ui.ro || (ui.me && p.m.J) ? 'perm' : 'shape'}" data-id="${p.m.id}"><span><b>${dn(p)}، ${frm(p.m)}</b><small>${KG(p.rem)} · ${hdot(dh(p))}${esc(hn(dh(p)))} · ${near(p.m.d)}</small></span>${ui.ro ? '' : '<span class="go">شكّل</span>'}</button>`).join('')}</div>` : ''}</div>
<div>${old.length ? `<div class="sec"><h2>الأقدم بالمصابغ</h2><button data-a="tb" data-v="in">الكل</button></div><div class="list one">${old.slice(0, 3).map(card).join('')}</div>` : ''}</div></div>
${LN ? '' : `<div class="cov"><p>هي نسخة تجربة، وكل أسمائها وأرقامها مخترعة. اللي بتسجّله فيها ما بينكتب بالإكسل، وما بينحفظ لما تسكّرها.</p></div>`}${ui.me ? '' : `<button class="grp mv" style="margin-top:18px" data-a="names"><span><b>الأسماء</b><small>أنواع الخيط، المصانع، المصادر، المصابغ، الألوان. حذف ورجعة.</small></span><span class="go">${GEAR}</span></button>`}</div></div>`;
}
const GEAR = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>';
function teamForm() {
  return { title: 'إخواتي', ok: true, save: 'حفظ', body: `<p class="sub" style="margin-top:4px">اللي بيسجّل بيشوف كبسة «تسجيل»، وبيعدّل اللي سجّله هو بس. التثبيت والترصيد وتصفير الرصيد إلك لحالك.</p>
${form.u.map((u, i) => `<div class="fd"><label for="u${i}">${u.id ? 'اسم أخوك' : 'اسمك، بيبيّن جنب تسجيلاتك'}</label><div class="colr one"><input class="tx" id="u${i}" data-u="${i}" maxlength="20" autocomplete="off" value="${esc(u.n)}">${u.id && form.u.length > 2 ? `<button class="dl" data-a="udel" data-v="${i}" aria-label="حذف ${esc(u.n)}">حذف</button>` : ''}</div>${u.id ? `<div class="two" style="margin-top:8px" role="group" aria-label="${esc(u.n)}"><button class="chip" data-a="uw" data-i="${i}" data-v="0" aria-pressed="${!u.w}">يشوف بس</button><button class="chip" data-a="uw" data-i="${i}" data-v="1" aria-pressed="${!!u.w}">يسجّل</button></div><button class="lnk" data-a="as" data-i="${i}">شوف الصفحة متل ما بيشوفها ${esc(u.n)}</button>` : ''}</div>`).join('')}
<button class="btn addc" data-a="uadd">+ ضيف أخ</button><p class="sub" style="margin-top:16px">كل تسجيلة بتنكتب عليها مين سجّلها.</p>` };
}
function putTeam() {
  for (const u of form.u) { const n = (u.n || '').trim().replace(/\s+/g, ' '), x = db.U.find(x => x.id === u.id); if (x) Object.assign(x, { n: n || x.n, w: u.w }); else db.U.push({ ...u, n: n || `أخ ${u.id}` }); }
  for (const x of db.U) if (!form.u.some(u => u.id === x.id)) x.x = 1;
}
function saveTeam() { const o = snap(); putTeam(); closeTo(0); draw(); say('انحفظ', o); }
// شو ممنوع بعرض إخواته: «يشوف بس» ولا شي، و«يسجّل» بيعدّل تسجيله هو بس
const MINE = new Set(['settle', 'book', 'kedit', 'kclose', 'rename', 'pickt', 'unz', 'zero', 'team', 'names', 'nedit', 'nask', 'ndel', 'nres', 'cz', 'jn', 'jp', 'jall', 'unj', 'arr', 'arrn', 'cnt', 'frc', 'skp', 'turn', 'unturn']);
function deny(b) {
  const a = b.dataset.a, id = +b.dataset.id; if (!ui.me) return false; if (ui.ro) return WR.has(a) || MINE.has(a); if (MINE.has(a) || (['shape', 'rest'].includes(a) && id && joint(db, id))) return true;
  const not = x => !!x && x.by !== ui.me;
  if (['edit', 'medit', 'fixb', 'twow', 'dw'].includes(a) && id) return not(db.M.find(m => m.id === id)); if (a === 'shape' || (a === 'rest' && id)) return not(db.Y.find(y => y.r === id));
  return false;
}
function gate(root) {
  if (!ui.me) return; for (const b of root.querySelectorAll('[data-a]')) if (deny(b)) { if (['edit', 'pickt', 'twow', 'arr'].includes(b.dataset.a)) b.classList.add('na'); else (b.closest('.ask') || b).hidden = true; }
  for (const g of root.querySelectorAll('.acts')) { const n = [...g.children].filter(x => !x.hidden).length; g.hidden = !n; if (n) g.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`; }
}
// شو أجا وشو ما أجا: للعرض بس، والتسكير على مجموع الإذن
const MK = { done: '<path pathLength="1" d="M5 12.500l4.500 4.500L19 7.500"/>', part: '<path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/><circle cx="12" cy="12" r="8"/>', wait: '<circle cx="12" cy="12" r="8"/>', gone: '<path d="M5 12h13M13 7l5 5-5 5"/>' };
const got = c => c.a || c.k, cst = (p, c) => p.st === 'done' && c.st === 'part' ? 'done' : c.st, lastD = c => c.x.r.map(r => r.d).filter(Boolean).sort().at(-1) || '';
const came = p => p.c.filter(c => cst(p, c) === 'done').length, cameT = p => { const n = p.c.filter(c => c.st !== 'gone').length; return n ? `وصل ${N(came(p))} من ${n === 2 ? 'لونين' : n === 1 ? 'لون واحد' : `${N(n)} ${n < 11 ? 'ألوان' : 'لون'}`}` : 'طلع كله'; };
const mark = s => `<svg class="mk ${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MK[s]}</svg>`;
const stT = (p, c) => { const s = cst(p, c); return s === 'done' ? `وصل <b>${N(got(c))}</b>${lastD(c) ? ` · ${near(lastD(c))}` : ''}` : s === 'part' ? `وصل منه ${N(got(c))} · <b>باقي ${N(c.rem)}</b>` : s === 'gone' ? 'طلع بلا صبغ' : `لسا ما وصل · <b>${N(c.need)}</b>`; };
const rowsC = (p, hit) => `<span class="cols2">${p.c.map(c => `<span class="${cst(p, c)}${hit && hit(c) ? ' hit' : ''}">${mark(cst(p, c))}<i class="sw" style="--k:${swatch(c.x.n)}"></i><span class="cn2">${esc(c.x.n || 'بلا اسم')}</span><span class="cs">${stT(p, c)}</span>${wasS(c)}</span>`).join('')}</span>`;
const card = (p, _, l) => cardOf(p, l !== undefined && ui.view === 'dye' && p.c.length);
const cardOf = (p, full, hit, act = 'perm') => `<button class="f pm" data-a="${act}" data-id="${p.m.id}"><span class="r"><span class="nm${buyOf(p.m) ? ' gd' : ''}">${dn(p)}${p.m.note || p.y?.note || p.c.some(c => c.x.r.some(r => r.note)) ? NI : ''}${hot(p) ? RD : ''}</span><span class="kg">${p.st === 'done' ? `<small>وصل</small> ${N(p.k)}` : `${N(p.rem)}<small>${p.st === 'wait' ? 'كيلو' : 'باقي'}</small>`}</span></span>${full ? `<span class="sb">${frm(p.m)}، ${hdot(dh(p))}${esc(hn(dh(p)))}</span>${p.c.length ? rowsC(p, hit) : ''}` : ''}<span class="ft"><span class="keys">${full ? '' : `<span>${frm(p.m)}</span><span>${hdot(dh(p))}${esc(hn(dh(p)))}</span>`}${p.st === 'wait' ? '<span>ناطر تشكيل</span>' : ''}${p.fix ? `<span><b>${KG(p.fix)} بالتصليح</b></span>` : ''}${full ? `<span><b>${cameT(p)}</b></span>` : ''}${p.st === 'done' || hot(p) ? (l => l.pct === null ? '' : `<span class="${LC(l.z).trim()}">${l.z < 0 ? 'زيادة' : 'هالك'}${p.st === 'done' ? '' : ' لهلق'} <b>${lossP(l)}</b></span>`)(loss(p)) : ''}${p.left && p.st !== 'wait' ? `<span style="color:var(--warn);font-weight:700">${KG(p.left)} بلا لون</span>` : ''}</span><span class="last">${p.st === 'done' ? near(p.m.d) : ageT(p.m.d)}</span></span></button>`;

const TAB = { wait: 'ناطر تشكيل', in: 'بالمصبغة', done: 'خلص', loss: 'الهالك' };
const dyeSet = () => permits(db).filter(p => !ui.dh || dh(p) === ui.dh);
function dyeList() {
  const q = findP(ui.fq), S = q ? dyeSet().filter(q.on) : dyeSet(); if (q && !(ui.dt === 'loss' ? losses(S).n : S.some(p => p.st === ui.dt))) return `<p class="empty">ما في إذن هون فيه <bdi>${esc(ui.fq)}</bdi>.</p>`;
  if (ui.dt === 'loss') return lossList(S);
  const l = S.filter(p => p.st === ui.dt).sort(newest);
  return l.length ? `<div class="list">${l.map(p => cardOf(p, p.c.length, q?.hit)).join('')}</div>` : `<p class="empty">${ui.dt === 'wait' ? 'كل الأذونات تشكّلت.' : 'ما في أذونات هون.'}</p>`;
}
/* البحث فلتر بمحله: الصفحة وترتيبها متل ما هن، واللي ما فيه اللون بيختفي بس، ضمن المصبغة والخانة المفتوحين. اللون المطلوب معلّم.
   رقم هو كود لون أو رقم إذن بالزبط بيجيب هدول بس، وإلا كل شي فيه اللي انكتب */
function findP(t) {
  const q = plain(t || ''), all = permits(db), own = p => [p.m.doc, p.m.fd, p.m.hf, ...(p.P || []).map(x => x.m.doc)].map(x => plain(x || '')), of = c => [c.x.o, ...c.x.r.map(r => r.x)].map(x => plain(x || ''));
  if (!q) return null; const num = /^\d+$/.test(q), old = c => trOf(c.x.id, 't').map(t => t.n), code = c => num && [c.x.n || '', ...old(c)].some(n => codeOf(n) === q), ex = num && all.some(p => p.c.some(code) || own(p).includes(q));
  const hit = ex ? c => code(c) || of(c).includes(q) : c => [c.x.n || '', ...old(c)].some(n => plain(n).includes(q)) || of(c).some(x => x.includes(q)), on = p => (ex ? own(p).includes(q) : plain([...own(p), ...(p.P || [p]).map(x => fn(x.m.f)), buyOf(p.m) && 'مشترى ' + buyOf(p.m)].join(' ')).includes(q)) || p.c.some(hit);
  return { hit, on };
}
// لون كل مصبغة ثابت بكل الشاشات، والهالك فوق الحد عليه نقطة حمرا
const hc = id => `var(--h${id ? Math.max(0, db.H.findIndex(h => h.id === id)) % 4 + 1 : 0})`, hdot = id => `<i class="dot" style="--c:${hc(id)}"></i>`, RD = `<i class="rd" role="img" aria-label="هالك فوق ${HI}%"></i>`, hot = p => { const l = loss(p); return l.pct !== null && l.pct > HI; };
const inKind = (p, k) => p.m.parts ? p.m.parts.some(x => x.t === k) : rawKey(p.m) === k, colOf = id => { for (const y of db.Y) { const c = y.c.find(c => c.id === id); if (c) return { y, c }; } return {}; };
// شو بيضل من سجل اللون لما ينحفظ التشكيل من جديد
const kept = p => p ? Object.fromEntries(['cl', 'fr', 're', 'rx'].filter(k => p[k]).map(k => [k, p[k]])) : {};
const ALI = { q: '؟', b: '!', i: '!' }, alertBox = (k, t, body) => `<div class="al ${k}" role="${k === 'b' ? 'alert' : 'group'}"${k === 'b' ? '' : ` aria-label="${t.replace(/<[^>]+>/g, '')}"`}><div class="alh"><i aria-hidden="true">${ALI[k]}</i><b>${t}</b></div>${body}</div>`;
// بداية تصبيغ الأذونات المعروضة: قبلها ما في راح ولا رجع بالصفحة
let ds0 = ''; const DS = () => ds0 ||= permits(db).map(p => p.m.d).filter(Boolean).sort()[0] || ago(0), since = (a, z) => (z && z < DS()) || (a && a < DS()) ? `<div class="sub">المصابغ هون من ${dm(DS())}، واللي قبلها مو داخل بالمجموع.</div>` : '';
const when = (a, z) => a && z ? `من ${dm(a)} لـ ${dm(z > ago(0) ? ago(0) : z)}` : a ? `من ${dm(a)}` : z ? `لـ ${dm(z)}` : 'كل التواريخ';
const inR = (d, a, z) => !!d && (!a || d >= a) && (!z || d <= z);
// قديش راح خام وقديش وصل جاهز بفترة، كل حركة بتاريخها. خام فترة وجاهزها ممكن يكونوا من أذونات مختلفة، فالفرق بيناتهن مو هالك وما بينعرض
function dyeDates() {
  const on = ui.hg || 'm', [a, z] = range(on, ui.h1, ui.h2), ok = d => d >= DS() && inR(d, a, z), all = permits(db), one = ui.dh;
  const raw = db.M.filter(m => m.dh && !m.to && !m.own && ok(m.d || '') && (m.k === 'R' || (m.k === 'D' && m.v === 'move'))).map(m => ({ h: m.dh, kg: m.kg, mv: m.k === 'D' }));
  const rd = all.flatMap(p => p.c.flatMap(c => c.x.r.map(x => ({ h: dh(p), d: x.d, k: x.k, n: x.n })))).concat((db.cover?.old || []).map(x => ({ h: x.h || 0, ...x }))).filter(x => x.k && ok(x.d || ''));
  const D = db.M.filter(m => m.k === 'D' && ok(m.d || '') && (!one || m.dh === one)), bk = D.filter(m => m.v === 'back'), fx = D.filter(m => m.v === 'fix');
  const row = (n, A, B) => `<div><div class="r"><b>${n}</b></div><div class="n3 n2"><span>خام راح<b>${N(add(A, 'kg'))}</b><small>${A.length ? perms(A.length) : 'ولا إذن'}</small></span><span>جاهز وصل<b>${N(add(B, 'k'))}</b><small>${add(B, 'n') ? rolls(add(B, 'n')) : 'ولا توب'}</small></span></div></div>`;
  const H = one ? [] : [...db.H.map(h => h.id), 0].filter(h => raw.some(x => x.h === h) || rd.some(x => x.h === h)), f = l => one ? l.filter(x => x.h === one) : l;
  const R0 = f(raw).filter(x => one || !x.mv), D0 = f(rd);
  return fcard('ho', ui.ho, 'خام وجاهز بالتاريخ', `<small class="fds"><span>${on === 'r' ? when(a, z) : RNG[on]}، خام <b>${N(add(R0, 'kg'))}</b> جاهز <b>${N(add(D0, 'k'))}</b></span></small>`, () => `${rngBar('hg', on, 'h1', 'h2')}
<div class="wr">${row(`${one ? esc(hn(one)) + '، ' : ''}${when(a, z)}`, R0, D0)}${H.length > 1 ? H.map(h => row(esc(hn(h)), raw.filter(x => x.h === h), rd.filter(x => x.h === h))).join('') : ''}${bk.length ? `<div class="r"><b>خام طلع بلا صبغ</b><strong>${N(add(bk, 'kg'))}</strong></div>` : ''}${fx.length ? `<div class="r"><b>جاهز رجع للتصليح</b><strong>${N(add(fx, 'kg'))}</strong></div>` : ''}${on === 'all' ? `<div class="sub">من ${dm(DS())} لهلق.</div>` : since(a, z)}</div>`);
}
// الخام اللي لسا بالمصابغ حسب نوعه، ومجموعه هو نفسه «الباقي». إذن من خيطين بيتقسم على وزنهن
function rawKinds(l, all = l) {
  const K = new Map(), put = (k, kg, w) => { const x = K.get(k) || { k, kg: 0, w: 0 }; x.kg = r2(x.kg + kg); if (w) x.w = r2(x.w + kg); K.set(k, x); };
  for (const p of l) { if (!(p.rem > 0)) continue; const w = p.st === 'wait', P = p.m.parts; if (P) { let left = p.rem; P.forEach((x, i) => { const kg = i === P.length - 1 ? left : r2(p.rem * x.kg / p.m.kg); left = r2(left - kg); put(x.t, kg, w); }); } else put(rawKey(p.m), p.rem, w); }
  for (const p of all) for (const k of p.m.parts ? p.m.parts.map(x => x.t) : [rawKey(p.m)]) if (!K.has(k)) K.set(k, { k, kg: 0, w: 0 });
  return K.size ? `<div class="rk"><h2>الخام حسب نوعه</h2>${[...K.values()].sort((a, b) => b.kg - a.kg).map(x => `<button data-a="rkv" data-v="${x.k}"><i class="dot" style="--c:${keyT(x.k) === -2 ? 'var(--gd)' : col(keyT(x.k))}"></i><span><b>${keyH(x.k)}</b><small>${x.kg ? x.w ? `${x.w === x.kg ? 'كله' : `منه ${N(x.w)}`} ناطر تشكيل` : 'كله متشكّل' : 'خلص كله'}</small></span><strong>${N(x.kg)}</strong>${CHV}</button>`).join('')}</div>` : '';
}
const CHV = '<svg class="chv" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
function dyeView() {
  const all = permits(db), S = dyeSet(), act = S.filter(p => p.st !== 'done'), n = k => S.filter(p => p.st === k).length, one = ui.dh, bal = one ? carry(db, one) : 0, q = findP(ui.fq), n1 = k => q ? S.filter(p => p.st === k && q.on(p)).length : n(k);
  const H = db.H.map(h => { const l = all.filter(p => dh(p) === h.id && p.st !== 'done'); return { id: h.id, n: h.n, c: l.length, kg: add(l, 'rem'), b: carry(db, h.id) }; }).filter(x => x.c || x.id === one || (!db.H.find(h => h.id === x.id).del && (x.b || x.id <= 3))), open = all.filter(p => p.st !== 'done');
  const fr = (h, t, b, s) => `<button class="frac" data-a="frac" data-v="${h}"><span>${t}</span><b>${B(b)}</b>${s ? `<small>${s}</small>` : ''}</button>`, acc1 = [['خام دخل المصبغة، بكسوره', add(S.map(p => p.m), 'kg')], ['خام طلع بلا صبغ', -r2(add(S, 'back') + add(S, 'move'))], ['خام وصل مع الجاهز', add(S, 'a')], ['جاهز استلمته', add(S, 'k')], ['جاهز بالتصليح', add(S, 'fix')]].filter(([t, x], i) => x || i === 0 || i === 3);
  return `<section class="hero"><div class="w"><div class="dhs" role="group" aria-label="المصبغة">${[{ id: 0, n: 'كل المصابغ', c: open.length, kg: add(open, 'rem') }, ...H].map(x => `<button data-a="hd" data-v="${x.id}" aria-pressed="${one === x.id}" style="--h:${hc(x.id)}"><b>${esc(x.n)}</b><strong>${N(x.kg)}</strong><small>${x.c ? perms(x.c) : 'ما في شي'}</small></button>`).join('')}</div>
<div class="dp" style="--h:${hc(one)}"><div class="hd2"><div><p class="lead">الباقي ${one ? 'عند ' + esc(hn(one)) : 'بكل المصابغ'}</p>${BIG(add(act, 'rem'))}<p class="sub">${perms(act.length)}${n('wait') ? `، منهن ${n('wait') === act.length ? 'كلهن' : N(n('wait'))} ناطر تشكيل` : ''}.</p></div>${side(160, 110, vats(heap(act.flatMap(p => p.c.filter(c => c.st !== 'done').map(c => [c.x.n, c.open])))))}</div>
${rawKinds(act, S)}<div class="fracs">${one ? fr(one, 'رصيد الكسور', bal, '') : H.filter(x => x.b).map(x => fr(x.id, `رصيد الكسور، ${esc(x.n)}`, x.b, '')).join('')}</div>
${one ? fcard('ha', ui.ha, `حساب ${esc(hn(one))}`, `<small>من ${dm(DS())}</small>`, () => `<div class="eq" style="margin-top:0"><dl>${acc1.map(([t, x]) => `<div><dt>${t}</dt><dd><bdi>${num(x)}</bdi></dd></div>`).join('')}</dl></div>`) : ''}${dyeDates()}</div></div></section>
<div class="w"><div class="fq" id="fbox"><button class="fig" data-a="find">${q ? `<bdi>${esc(ui.fq)}</bdi>` : '<em>دوّر بلون أو رقم إذن</em>'}</button>${q ? '<button class="btn" data-a="fx">إلغاء البحث</button>' : ''}</div><div class="seg" id="dtabs" style="margin-top:10px">${Object.keys(TAB).map(k => `<button data-a="tb" data-v="${k}" aria-pressed="${ui.dt === k}">${TAB[k]}${k === 'loss' ? S.some(hot) ? ' ' + RD : '' : ` <bdi>${n1(k)}</bdi>`}</button>`).join('')}</div><div id="plist"${q ? ' class="on"' : ''}>${dyeList()}</div>
<div class="cov"><h2>كيف بيتسكّر الإذن</h2><p>على مجموع الإذن كله، مو كل لون لحاله. والكسور بتصير برصيد لحالها.</p></div></div>`;
}
// كل أذونات صنف خام واحد وتشكيلاتها: الناطر، وبعده اللي بالمصبغة، وبعده اللي خلص
function kindView() {
  const all = permits(db).filter(p => inKind(p, ui.k)), S = all.filter(p => !ui.dh || dh(p) === ui.dh).sort(newest), H = db.H.filter(h => all.some(p => dh(p) === h.id)), act = S.filter(p => p.st !== 'done'), part = p => p.m.parts ? r2(p.rem * p.m.parts.find(x => x.t === ui.k).kg / p.m.kg) : p.rem;
  const G = [['wait', 'ناطر تشكيل'], ['in', 'بالمصبغة'], ['done', 'خلص']].map(([k, t]) => [t, S.filter(p => p.st === k), k]).filter(x => x[1].length);
  return `<section class="hero" style="padding-top:0"><div class="w"><div class="fh">${BACK('dye', 'رجوع للمصابغ')}<h1>${keyH(ui.k)}</h1></div>${H.length > 1 ? `<div class="chips hcs" role="group" aria-label="المصبغة">${[{ id: 0, n: 'كل المصابغ' }, ...H].map(h => `<button class="chip" data-a="hd" data-v="${h.id}" aria-pressed="${ui.dh === h.id}">${h.id ? hdot(h.id) : ''}${esc(h.n)}</button>`).join('')}</div>` : ''}
<div class="dp" style="--h:${hc(ui.dh)}"><div class="hd2"><div><p class="lead">الباقي منه ${ui.dh ? 'عند ' + esc(hn(ui.dh)) : 'بالمصابغ'}</p>${BIG(r2(act.reduce((s, p) => s + part(p), 0)))}<p class="sub">${S.length ? perms(S.length) : 'ولا إذن'}${act.length ? `، ${act.length === S.length ? 'كلهن' : N(act.length)} لسا ما خلصوا` : ''}.</p></div>${side(46, 58, keyT(ui.k) === -2 ? roll(9, 18, 27, 12, 8) : cone(23, 54, 40, col(keyT(ui.k))))}</div></div></div></section>
<div class="w">${G.map(([t, l, k]) => { const s = k === 'done' && !ui.all ? l.slice(0, 10) : l; return `<div class="sec"><h2>${t}</h2><span>${perms(l.length)}</span></div><div class="list">${s.map(p => cardOf(p, p.c.length)).join('')}</div>${s.length < l.length ? `<button class="more" data-a="all">الأقدم (${l.length - s.length})</button>` : ''}`; }).join('') || '<p class="empty">ما في إذن من هالخام هون.</p>'}</div>`;
}

// النسبة من الخام اللي وصل. أقل من 0.05% بتنكتب هيك، مو صفر
// الهالك وكل أرقامه أحمر (lx)، والزيادة وكل أرقامها أخضر (gx)
const LC = z => z > 0 ? ' lx' : z < 0 ? ' gx' : '';
const lossP = l => { const x = Math.abs(l.pct); return !l.z ? P(0) : x < .05 ? 'أقل من <bdi>0.1%</bdi>' : P(x); };
// هالك المصبغة، لكل الأذونات أو لمصبغة وحدة: المجموع، وبعده كل صنف خيط بكرت، وبكبسة بيفتح أذوناته، الأعلى هالك أول
const lossQ = l => `<span class="kq${LC(l.z)}"><strong>${N(Math.abs(l.z))}</strong><small>${l.z ? (l.z < 0 ? 'زيادة ' : 'هالك ') + lossP(l) : 'بلا هالك'}</small></span>`;
// هالك الإذن رقم واحد، فتاريخه آخر يوم وصل فيه جاهزه
const lastR = p => p.c.reduce((d, c) => c.x.r.reduce((d, x) => x.k && x.d > d ? x.d : d, d), '');
function lossList(S0) {
  const on = ui.lg || 'all', [a, z] = range(on, ui.l1, ui.l2), S1 = on === 'all' ? S0 : S0.filter(p => inR(lastR(p), a, z)), S = ui.lo ? S1.filter(p => loss(p).z > 0) : S1, t = losses(S), K = new Map();
  if (!losses(S0).n) return '<p class="empty">أول ما يوصل خام مع جاهزه، بيبيّن هون هالكه.</p>';
  const head = `${rngBar('lg', on, 'l1', 'l2')}<div class="chips" style="margin-bottom:16px" role="group" aria-label="شو بينجمع">${[['', 'الصافي'], ['1', 'الهالك بس']].map(([k, n]) => `<button class="chip" data-a="lo" data-v="${k}" aria-pressed="${!!ui.lo === !!k}">${n}</button>`).join('')}</div>`;
  if (!t.n) return `${head}<p class="empty" id="loss">${ui.lo && losses(S1).n ? 'ولا إذن عليه هالك بهالفترة.' : 'ما في إذن وصل آخر جاهزه بهالفترة.'}</p>${since(a, z)}`;
  for (const p of S) { const l = loss(p); if (l.pct === null) continue; const k = rawKey(p.m); K.has(k) || K.set(k, []); K.get(k).push({ p, l }); }
  const G = [...K].map(([k, l]) => ({ t: db.T.find(x => x.id === k), k, l: l.sort((a, b) => b.l.z - a.l.z), s: losses(l.map(x => x.p)) })).sort((a, b) => b.s.z - a.s.z);
  return `${head}<div class="lt" id="loss"><span><b>${ui.lo ? 'مجموع الهالك' : t.z < 0 ? 'صافي الزيادة' : 'صافي الهالك'}${ui.dh ? ' عند ' + esc(hn(ui.dh)) : ''}</b><small>${on === 'all' ? '' : when(a, z) + '، '}${perms(t.n)}، خام ${N(t.a)}</small></span>${lossQ(t)}</div>
${t.nu && t.nd ? `<p class="sub lts"><span class="lx">هالك ${N(t.up)}</span> من ${perms(t.nu)}، ناقص <span class="gx">زيادة ${N(t.dn)}</span> من ${perms(t.nd)}.</p>` : ''}
${G.map(g => { const on = ui.lk === g.k; return sect(`lk${g.k}`, on, `<button class="kh" data-a="lk" data-v="${g.k}" aria-expanded="${on}"><span class="kt">${side(46, 58, keyT(g.k) === -2 ? roll(9, 18, 27, 12, 8) : cone(23, 54, 40, col(keyT(g.k))))}<span class="kn"><b>${keyH(g.k)}</b><small>${perms(g.s.n)}</small></span>${lossQ(g.s)}</span><span class="k2"><span>خام وصل<b>${N(g.s.a)}</b></span><span>جاهز<b>${N(r2(g.s.a - g.s.z))}</b></span>${DNV}</span></button>`, () => `<div class="kr">${g.l.map(({ p, l }) => `<button data-a="perm" data-id="${p.m.id}"><span><b>${dn(p)}${l.pct > HI ? RD : ''}</b><small>${frm(p.m)} · خام ${N(l.a)} · جاهز ${N(l.k)}</small>${l.pct > HI ? `<small class="lx">${(w => w.even ? 'على كل الألوان' : w.at.map(x => esc(x.n)).join('، '))(lossWhy(p))}</small>` : ''}${on === 'all' ? '' : `<small>آخر جاهز ${near(lastR(p))}</small>`}</span>${lossQ(l)}</button>`).join('')}</div>`, 'kc', 'lk'); }).join('')}
${since(a, z)}<p class="sub" style="margin:0 4px">النسبة من الخام اللي وصل.${ui.lo ? ' الأذونات اللي فيها زيادة مو محسوبة هون.' : ''}${on === 'all' ? '' : ' تاريخ الإذن هو آخر يوم وصل فيه جاهزه.'}${t.miss ? ` في ${perms(t.miss)} ${t.miss === 1 ? 'فيه' : 'فيهن'} لون فرقه كبير وما انحسب، ومكتوب جوّا الإذن.` : ''} هالك الخيط بالمصانع غير هاد، وبيبيّن بالترصيد.</p>`;
}
function permit() {
  const p = PM(ui.r), m = p.m, D = dh(p), w = p.st === 'wait', yarn = (m.parts ? m.parts.map(x => x.t) : [m.t]).filter(t => !unk(t)).map(t => esc(tn(t))).join(' + ') || 'لسا بلا نوع', ds = p.c.flatMap(c => c.x.r.map(r => r.d)).filter(Boolean).sort(), ls = loss(p), onlyFix = p.fix && !p.rem, from = m.k === 'D' && db.M.find(x => x.id === m.r);
  const st = (ok, t, s, a = '') => `<${a ? `button ${a}` : 'div'} class="sp2 ${ok ? 'ok' : ''}"><i></i><span><b>${t}</b><small>${s}</small></span></${a ? 'button' : 'div'}>`;
  return `<div class="cols w" style="padding-inline:0"><div class="stick"><section class="hero" style="padding-top:0"><div class="w"><div class="fh">${BACK('dye', 'رجوع للمصابغ')}<h1${buyOf(m) ? ' class="gd"' : ''}>${dn(p)}</h1></div>${head2(`<p class="lead">${w ? 'ناطر تشكيل' : onlyFix ? `بالتصليح عند ${esc(hn(D))}` : p.st === 'done' ? 'خلص، والجاهز وصل' : `الباقي عند ${esc(hn(D))}`}</p>${BIG(p.st === 'done' ? p.k : onlyFix ? p.fix : p.rem)}`, w ? side(134, 104, pc(roll(12, 8, 108, 21, 36), 0)) : p.st === 'done' ? side(138, 104, pc(stack(6, 94, 124, folds(heap(p.c.map(c => [c.x.n, c.k])))), 0)) : side(160, 110, vats(heap(p.c.map(c => [c.x.n, onlyFix ? c.fix : c.open])))))}<p class="sub">${m.parts || rawKey(m) === -2 ? '' : `${keyH(rawKey(m))}، `}${frm(m)}${m.mc ? `، ماكينة <bdi>${esc(m.mc)}</bdi>` : ''}، ${esc(hn(D))}${m.hf ? `، حافظة <bdi>${esc(m.hf)}</bdi>` : ''}${m.fd ? `، وصل المصنع <bdi>${esc(m.fd)}</bdi>` : ''}، ${day(m.d)}${m.J ? `. الوزن ${JW(m)}` : ''}${from ? `. إجا من ${esc(hn(dh(PM(from.id))))}` : ''}</p>${XS(m)}${m.note || p.y?.note ? `<p class="note">${[m.note, p.y?.note].filter(Boolean).map(t => `<span style="display:block">${NI}${esc(t)}</span>`).join('')}</p>` : ''}${m.k === 'R' && !m.buy && off(m) ? `<p class="note">${m.skip ? 'هالإذن مو محسوب ببرنامج الحسابات، فما نزل من رصيد خيط المصنع.' : 'قبل بداية الحساب، فمو محسوب برصيد خيط المصنع.'}</p>${m.skip && !m.J ? skipB(m) : ''}` : m.sk && !m.J ? skipB(m) : m.yk ? `<p class="note">نزل من خيط المصنع ${KG(m.yk)}، متل برنامج الحسابات. وزن الخام ${KG(m.kg)}.</p>` : ''}
${p.ask ? askBox(p.askKg ?? p.left, 0, `data-id="${p.askId || m.id}"`) : ''}${XB(m)}
${acts([['cut', w ? 'شكّل الإذن' : p.left ? 'كمّل التشكيل' : 'تعديل التشكيل', `data-a="shape" data-id="${m.id}"`, w || p.left], ['pen', 'تعديل الخام', `data-a="${m.J ? 'jv' : 'medit'}" data-id="${m.id}"`], ...(m.k === 'R' && !m.dw ? [['scale', 'وزن المصبغة', `data-a="${m.J ? 'jv" data-v="dw' : 'dw'}" data-id="${m.id}"`]] : []), ['more', 'حركة تانية', `data-a="rare" data-id="${m.id}"`]])}${!w && D === HF && !m.hf ? `<button class="lnk" data-a="${m.J ? 'jv' : 'medit'}" data-id="${m.id}">ضيف رقم الحافظة</button>` : ''}${m.J ? `<button class="lnk" data-a="unj" data-id="${m.id}">فك الدمج</button>` : p.st !== 'done' && !ui.me && mates(m).length ? `<button class="lnk" data-a="jn" data-id="${m.id}">ادمج مع إذن تاني</button>` : ''}</div></section></div>
<div class="w" style="width:100%">${whyBox(p)}${missBox(p, ls)}${m.dw && !m.J ? twoW(p) : ''}${p.c.length ? `<div class="sec"><h2>الألوان، بترتيب تشكيلك</h2><span>${cameT(p)}</span></div>${p.c.map(c => `<div class="bk"><div class="hd"><span class="r"><b><i class="sw" style="--k:${swatch(c.x.n)}"></i>${esc(c.x.n || 'بلا اسم')}${hotC(p, c) ? RD : ''}</b><span class="stx ${cst(p, c)}">${mark(cst(p, c))}${cst(p, c) === 'done' ? 'وصل' : cst(p, c) === 'part' ? 'وصل منه' : c.st === 'gone' ? 'طلع بلا صبغ' : 'لسا ما وصل'}</span></span><span class="three"><span>تشكّل<b>${N(c.x.kg)}</b></span><span>وصل خام<b>${N(c.a)}</b></span><span>${cst(p, c) === 'done' ? `جاهز<b>${N(c.k)}</b>` : `باقي<b>${N(cst(p, c) === 'wait' ? c.need : c.rem)}</b>`}</span></span><small>${[c.x.m && `رسالة <bdi>${esc(m.J && c.at && c.x.m === c.at.doc ? m.doc : c.x.m)}</bdi>`, m.hf && `حافظة <bdi>${esc(m.hf)}</bdi>`, c.x.o && `أمر <bdi>${esc(c.x.o)}</bdi>`, c.gone > (c.x.fr || 0) && c.st !== 'gone' && `طلع منه ${N(r2(c.gone - (c.x.fr || 0)))} بلا صبغ`, c.x.fr && `نزل منه ${N(c.x.fr)} للكسور`, c.fix && `<b>${N(c.fix)} بالتصليح</b>`].filter(Boolean).join(' · ')}</small>${wasB(p, c)}${frBtn(c)}</div>${c.x.r.length ? `<div class="in">${c.x.r.slice().sort((a, b) => a.d < b.d ? 1 : -1).map(r => `<button class="mv" data-a="arr" data-c="${c.x.id}" data-id="${r.id}"><span><b>${near(r.d)}${r.q ? '، درجة تانية' : ''}</b><small>${[r.x && `إذن مصبغة <bdi>${esc(r.x)}</bdi>`, r.a ? `خام ${N(r.a)}` : '', r.s && esc(r.s)].filter(Boolean).join(' · ')}</small>${r.hd ? '<small class="xs">انضاف بالتطبيق بس</small>' : r.off ? `<small class="xs">مو محسوب. بالإكسل ${N(r.o.k)}</small>` : r.o ? `<small class="xs">مصحّح بالتطبيق. بالإكسل ${N(r.o.k)}${r.o.a !== r.a ? `، خام ${N(r.o.a || 0)}` : ''}</small>` : ''}${NT(r.note)}${BY(r)}</span><span class="q${r.off ? ' offq' : ''}">${N(r.k)}<small>${r.n ? rolls(r.n) : 'جاهز'}</small></span></button>`).join('')}</div>` : ''}<div class="lk2"><button class="lnk arn" data-a="arrn" data-c="${c.x.id}">+ وصول ناقص</button>${canTurn(p, c) ? `<button class="lnk arn" data-a="turn" data-c="${c.x.id}">تحوّل لأسود</button>` : ''}</div></div>`).join('')}` : ''}${p.c.length > 1 && p.rem && Math.abs(r2(add(p.c, 'rem') - p.rem)) > 1 ? `<p class="sub" style="margin:12px 4px 0">الباقي بالإذن ${KG(p.rem)}، على مجموع الإذن كله.</p>` : ''}${p.D.length ? `<div class="sec"><h2>حركات تانية</h2></div><div class="grp">${p.D.slice().sort(byTime).reverse().map(x => dRow(x, p)).join('')}</div>` : ''}${w ? '' : `<div class="sec"><h2>حساب الإذن</h2><span>الجاهز بيتسجّل بالسكنر</span></div><div class="wr"><div class="eq" style="margin:0"><dl><div><dt>${m.dw ? 'وزن الخام بالمصبغة' : 'وزن الإذن'}</dt><dd>${N(dyeKg(m))}</dd></div>${p.back ? `<div><dt>طلع بلا صبغ</dt><dd><bdi>−${num(p.back)}</bdi></dd></div>` : ''}${p.move ? `<div><dt>انتقل لمصبغة تانية</dt><dd><bdi>−${num(p.move)}</bdi></dd></div>` : ''}${w ? '' : `<div><dt>التشكيل</dt><dd>${N(p.sum)}</dd></div>${p.y?.use ? `<div class="min"><dt>منهن من رصيد الكسور</dt><dd>${N(p.y?.use)}</dd></div>` : ''}${p.left ? `<div><dt>باقي بلا لون</dt><dd style="color:var(--warn)">${N(p.left)}</dd></div>` : ''}${p.frac ? `<div class="min"><dt>كسر، نزل برصيد الكسور</dt><dd>${N(p.frac)}</dd></div>` : ''}${p.diff ? `<div class="min"><dt>فرق وزن بالتشكيل${p.diff < 0 ? '، الألوان أكتر من الإذن' : ''}</dt><dd>${N(Math.abs(p.diff))}</dd></div>` : ''}<div><dt>خام وصل</dt><dd>${N(p.a)}</dd></div><div><dt>جاهز${p.n ? `، ${rolls(p.n)}` : ''}</dt><dd>${N(p.k)}</dd></div>${p.fix ? `<div><dt>جاهز بالتصليح</dt><dd>${N(p.fix)}</dd></div>` : ''}<div class="tot${LC(ls.z)}"><dt>${ls.z < 0 ? 'زيادة بالمصبغة' : 'هالك المصبغة'}${ls.pct !== null && p.st !== 'done' ? ' لهلأ' : ''}${ls.z ? `<small style="display:block;font-weight:400">${KG(Math.abs(ls.z))} من ${N(ls.a)} خام</small>` : ''}</dt><dd>${ls.pct === null ? `<small>${ls.miss.length ? 'لسا ما كمل' : 'لسا ما رجع شي'}</small>` : lossP(ls)}</dd></div>${ls.miss.map(x => `<div class="min"><dt>${esc(x.n)}، ${x.kg > 0 ? 'جاهز ناقص عن خامه' : 'جاهز زايد عن خامه'}</dt><dd style="color:var(--warn)">${N(Math.abs(x.kg))}</dd></div>`).join('')}`}</dl>${!w && ls.miss.length ? '<p class="sub">الفرق كبير، فما انحسب بالنسبة: يا لسا ما كمل وصوله، يا خامه أو جاهزه مكتوب بإذن تاني.</p>' : ''}</div></div>`}<div class="sec"><h2>رحلة الإذن</h2></div><div class="wr trip">${buyOf(m) ? '' : st(1, 'خيط', `${yarn}، عند ${esc(fn(m.f))}`, `data-a="fac" data-f="${m.f}"`)}${st(1, buyOf(m) ? `<span class="gd">خام مشترى من ${esc(buyOf(m))}</span>` : 'خام من المصنع', `${m.J ? `${m.J.l.map(x => N(x.kg)).join(' + ')} كيلو` : KG(m.kg)}${m.dw ? `، والمصبغة وزنته ${N(m.dw)}` : ''}، ${near(m.d)}${whoT(m) && `. ${whoT(m)}`}`)}${st(!w && !p.left, 'تشكيل', w ? 'لسا ما تشكّل' : `${p.c.length === 1 ? 'لون واحد' : p.c.length === 2 ? 'لونين' : `${N(p.c.length)} ألوان`}، ${KG(p.sum)}${p.left ? `، وباقي ${N(p.left)}` : ''}${whoT(p.y) && `. ${whoT(p.y)}`}`)}${st(p.st === 'done', 'جاهز', p.k ? `${KG(p.k)}، ${ds.length && ds[0] !== ds.at(-1) ? `من ${near(ds[0])} لـ ${near(ds.at(-1))}` : near(ds[0] || '')}` : 'لسا ما وصل شي')}</div>
</div></div>`;
}
// «مو محسوب» بقرار قديم: صاحب التطبيق بيدخله بالحساب وبيرجّعه. اللي قبل بداية الحساب داخل برصيد البداية، فما بينحسب مرتين
const skipB = m => ui.me || !m.f || old(m) ? '' : `<button class="lnk" data-a="skp" data-id="${m.id}">${m.skip ? 'احسبه من رصيد المصنع' : 'رجّعه مو محسوب'}</button>`;
// وزن المصنع ووزن المصبغة: كبسة وحدة بتختار حساب المصنع على أنو وزن
const dwT = (kg, dw, who = 'المصنع') => { const z = r2(dw - kg); return z ? `المصبغة ${z > 0 ? 'زايد' : 'ناقص'} ${N(Math.abs(z))} عن ${who}` : 'الوزنين متل بعض'; };
const wChips = (kg, dw, uw, at = '') => `<div class="two">${[[0, 'وزن المصنع', kg], [1, 'وزن المصبغة', dw]].map(([v, t, w]) => `<button class="chip kd" data-a="twow" data-v="${v}" ${at} aria-pressed="${+!!uw === v}"><b>${N(w)}</b><small>${t}</small></button>`).join('')}</div>`;
function twoW(p) {
  const by = buyOf(p.m), m = p.m, T = db.M.filter(x => x.k === 'T' && x.f === m.f && byTime(x, m) > 0).sort(byTime)[0];
  return `<div class="sec"><h2>وزن الخام</h2><span>${dwT(m.kg, m.dw, by ? 'البايع' : undefined)}</span></div><div class="wr" style="padding:12px 0">${by ? `<p class="sub">وزن البايع ${KG(m.kg)}، ووزن المصبغة ${KG(m.dw)}. التشكيل على وزن المصبغة.</p>` : `<div class="fd" style="margin-top:0"><span class="lb">حساب ${esc(fn(m.f))} على أنو وزن؟</span>${wChips(m.kg, m.dw, m.uw, `data-id="${m.id}"`)}</div>`}${T ? `<p class="hint">في ترصيد بعد هالإذن (${dm(T.d)}). إذا غيّرت الاختيار بيتغيّر حسابه.</p>` : ''}${p.c.length && p.diff < 0 ? `<p class="hint">الألوان زايدة ${KG(-p.diff)} عن وزن المصبغة. ألوانك ضلّت متل ما هي، وفيك تعدّلها من «تعديل التشكيل».</p>` : ''}<button class="lnk" data-a="dw" data-id="${m.id}">تعديل وزن المصبغة</button></div>`;
}
const dRow = (x, p) => { const c = p.c.find(c => c.x.id === x.c), t = [c ? esc(c.x.n) : p.c.length ? 'بلا لون' : '', x.v === 'move' ? '' : x.v === 'back' ? toT(x) : x.back ? `وصل ${near(x.back)}` : 'لسا بالمصبغة', near(x.d), x.n && rolls(x.n)].filter(Boolean).join(' · '); return `<div class="mv ro1"><button data-a="edit" data-id="${x.id}" style="text-align:start"><b>${x.v === 'fix' ? 'جاهز داخل للتصليح' : x.v === 'move' ? `خام لـ ${esc(hn(x.dh))}` : 'خام خارج بلا صبغ'}</b><small>${t}</small>${NT(x.note)}${BY(x)}${XS(x)}</button><span class="q">${N(x.kg)}${x.v === 'fix' && !x.back ? `<button class="go" style="font-size:15px" data-a="fixb" data-id="${x.id}">وصل</button>` : ''}</span></div>`; };
const askBox = (l, v, at = '') => `<div class="ask"><b>في ${KG(l)} بلا لون. شو هنن؟</b><div class="two k3"><button class="chip" data-a="rest" data-v="left" ${at} aria-pressed="${v === 'left'}">باقي، بدي شكّله</button><button class="chip" data-a="rest" data-v="diff" ${at} aria-pressed="${v === 'diff'}">فرق وزن وخلص</button><button class="chip" data-a="rest" data-v="frac" ${at} aria-pressed="${v === 'frac'}">ضيفه للكسور</button></div></div>`;
// ليش ما انكتب بالإكسل: مكتوب بصفحة الإذن نفسها كمان
const XB = m => { const l = LN?.alerts(db).filter(x => x.id && (m.J ? m.J.l.some(y => y.id === x.id) : x.id === m.id)) || []; return l.map(x => alertBox('b', 'ما انكتب بالإكسل', `<p>${esc(x.t)}</p>`)).join(''); };
// الهالك فوق الحد: وين هو وشو سببه المبيّن بالأرقام
const hotC = (p, c) => !!lossWhy(p)?.at.some(x => x.id === c.x.id);
const WHY1 = { none: w => `خام ${N(w.r.a)} مكتوب واصل ${near(w.r.d)} بلا جاهز جنبه. ممكن جاهزه ما انكتب.`, over: w => `الخام المكتوب واصل ${N(w.a)}، وتشكيله ${N(w.was)}: زايد ${N(w.kg)}. ممكن وزن الخام انكتب زيادة.`, roll: w => `الناقص قد ${w.m === 1 ? 'توب واحد' : 'توبين'} تقريباً (متوسط التوب ${N(w.avg)}). ممكن ${w.m === 1 ? 'توب ما انكتب' : 'توبين ما انكتبوا'}.`, swap: w => `${esc(w.n)} بنفس الإذن زايد ${N(w.kg)}. ممكن جاهز انكتب على اللون الغلط.` };
function whyBox(p) {
  const w = lossWhy(p); if (!w) return ''; const some = w.at.some(x => x.why.length), dx = c => c.x.r.map(r => r.x).filter(Boolean).at(-1);
  return alertBox('b', `هالك ${lossP(w)}${p.st === 'done' ? '' : ' لهلق'}، فوق الـ ${HI}%`, `<p>${KG(w.z)} ${w.even ? 'موزّعين على كل الألوان، مو على لون واحد' : w.at.length > 1 ? 'أغلبهن هون' : 'مكانهن هون'}:</p>${w.at.map(x => `<div class="wy"><b><i class="sw" style="--k:${swatch(x.n)}"></i>${esc(x.n)}<span class="lx">${N(x.z)}، ${P(x.pct)}</span></b>${x.r ? `<small>أكتره بوصول ${near(x.r.r.d)}${x.r.r.x ? `، إذن مصبغة <bdi>${esc(x.r.r.x)}</bdi>` : ''}</small>` : ''}${x.why.map(y => `<p>${WHY1[y.t](y)}</p>`).join('') || (some ? '<p>ما في سبب مبيّن بالأرقام لهاللون.</p>' : '')}</div>`).join('')}${some ? '' : `<p>المسجّل ما بيبيّن السبب، والأرقام لحالها ما بتكفي. اسأل المصبغة عن ${w.even ? 'هالإذن' : esc(w.at[0].n)}${dx(w.at[0].c) ? `، إذن مصبغة <bdi>${esc(dx(w.at[0].c))}</bdi>` : ''}.</p>`}`);
}
// لون فرقه كبير وما انحسب بالهالك: بيختار يحسبه، أو يصحّح جاهزه من وصولاته تحت
const missBox = (p, ls) => { const on = p.c.filter(c => c.x.cl); return (ls.miss.length ? alertBox('q', 'فرق كبير، وما انحسب بالهالك', ls.miss.map(x => `<div class="wy"><b><i class="sw" style="--k:${swatch(x.n)}"></i>${esc(x.n)}</b><small>خام ${N(x.a)}، جاهز ${N(x.k)}. ${x.kg > 0 ? 'ناقص' : 'زايد'} ${N(Math.abs(x.kg))}</small><button class="chip" data-a="cnt" data-c="${x.id}">احسبه متل ما هو</button></div>`).join('') + (ui.me ? '' : '<p>إذا في وزن غلط أو ناقص، صحّحه من وصولات اللون تحت.</p>')) : '') + on.map(c => `<button class="lnk" data-a="cnt" data-c="${c.x.id}">${esc(c.x.n)} محسوب بالهالك بطلبك. رجّعه مو محسوب</button>`).join(''); };
const frBtn = c => bathP(c.x) + frB0(c), frB0 = c => { const l = r2(c.x.kg - c.gone - c.a); return c.x.fr ? `<button class="lnk" data-a="frc" data-c="${c.x.id}">رجّع الـ ${N(c.x.fr)} من الكسور للون</button>` : c.st === 'done' && c.a > 0 && l >= .1 ? `<button class="lnk" data-a="frc" data-c="${c.x.id}" data-v="${l}">زاد منه ${N(l)}. ضيف لرصيد الكسور</button>` : ''; };
/* وصول جاهز: تصحيح أو إضافة، بالتطبيق بس. الإكسل بيكتبه السكنر، فاللي بيتغيّر هناك بيغلب */
function arrForm() {
  const F = form, { y, c } = colOf(F.c), x = F.id && c.r.find(r => r.id === F.id), a = total(F.a), k = total(F.k), dup = !x && k && c.r.some(r => Math.abs((r.k || 0) - k) <= .5), p = PM(y.r);
  return { title: x ? 'تصحيح وصول' : 'وصول ناقص', ok: k > 0 && !dup, save: 'حفظ', del: !x ? '' : x.hd ? 'حذف' : x.o ? 'رجّعه متل الإكسل' : 'لا تحسبه', body: `<p class="lead" style="margin-top:6px">${esc(c.n)}، ${dn(p)}</p>${x ? `<p class="sub">${near(x.d)}${x.x ? `، إذن مصبغة <bdi>${esc(x.x)}</bdi>` : ''}${x.o ? `. بالإكسل: خام ${N(x.o.a || 0)}، جاهز ${N(x.o.k || 0)}` : ''}</p>` : ''}
${fig('a', 'خام وصل', 'كيلو', 0)}${fig('k', 'جاهز وصل', 'كيلو', 0)}${fig('n', 'عدد الأتواب', '', 0, 3)}${a && k ? `<div class="res">${a >= k ? 'هالك' : 'زيادة'} هالوصول <b>${KG(Math.abs(r2(a - k)))}</b> (${P(Math.abs(a - k) / a * 100)})</div>` : ''}${dup ? '<p class="hint">في وصول بنفس الجاهز مكتوب على هاللون.</p>' : ''}${x ? '' : dateField()}${noteField('ملاحظات')}
<p class="sub" style="margin-top:12px">بيتغيّر بالتطبيق وعلى كل الموبايلات، والإكسل بيضل متل ما كتبه السكنر. لتغيّره هنيك كمان، عدّله من «وارد» بالسكنر، وهالتصحيح بيروح لحاله وما بينحسب مرتين.</p>` };
}
// باقي لون لرصيد الكسور: بيبلّش بالرقم اللي زاد، وبيكتب اللي بدو ياه
function frcForm() {
  const F = form, { y, c } = colOf(F.c), kg = total(F.kg), over = kg > F.max + .001;
  return { title: 'لرصيد الكسور', ok: kg > 0 && !over, save: 'حفظ', body: `<p class="lead" style="margin-top:6px">${esc(c.n)}، ${dn(PM(y.r))}</p>${fig('kg', 'قديش تنزّل للكسور؟', 'كيلو', 1)}${over ? `<p class="hint">زاد منه ${KG(F.max)} بس.</p>` : `<div class="res">رصيد الكسور عند ${esc(hn(y.dh))} ${N(carry(db, y.dh))}${kg ? `، وبيصير <b>${KG(r2(carry(db, y.dh) + kg))}</b>` : ''}</div>`}` };
}
/* لون تحوّل لأسود بالمصبغة، كله أو جزء منه. y.tr = [{id, f: اللون الأصلي, t: الأسود, n: اسمه الأصلي, kg, w: وزنه قبل, d, how}]
   how: name تغيّر اسم السطر نفسه · del راح السطر كله لأسود موجود (src بيرجّعه) · part نقص وزنه. ps: شو انضاف على الأسود، حوض حوض بأمره
   b: من أي حوض طلع، {j رقمه الأصلي, k وزنه, o أمره, w طلع كله}. fw و bw: السطرين متل ما كانوا قبل، للتراجع. المجموع ما بيتغيّر، والإكسل بيوصله الوزن والاسم الجديد لحالهن */
const isBlk = n => plain(n || '').includes('اسود'), famC = n => (String(n || '').match(/فرو|وشين|مخمل|مد|عينه|عينة/g) || []).join(' ');
const blacks = n => { const l = allC(1).filter(isBlk), f = l.filter(x => famC(x) === famC(n)), u = x => db.Y.reduce((s, y) => s + y.c.filter(c => plain(c.n) === plain(x)).length, 0); return (f.length ? f : l).sort((a, b) => u(b) - u(a)).slice(0, 6); };
const trOf = (id, k) => db.Y.flatMap(y => (y.tr || []).filter(t => t[k] === id && y.c.some(c => c.id === t.t))), trC = c => trOf(c.id, 't').length || trOf(c.id, 'f').length;
const canTurn = (p, c) => p.st !== 'done' && !isBlk(c.x.n) && c.open > 0 && (c.st === 'wait' || c.st === 'part') && cst(p, c) !== 'done';
const nameT = t => t.how === 'name' && !db.Y.some(y => y.tr?.some(x => x !== t && x.t === t.t)), canBack = (p, t) => { const c = p.c.find(c => c.x.id === t.t); return !!c && p.st !== 'done' && (nameT(t) ? !c.a && !c.gk : r2(c.need - Math.max(c.a, c.gk)) >= t.kg - .01); };
const cut1 = (c, kg) => { const o = c.kx || String(c.kg); c.kg = r2(c.kg - kg); c.kx = `${o}-${kg}`; }, add1 = (c, kg) => { const o = c.kx || String(c.kg); c.kg = r2(c.kg + kg); c.kx = `${o}+${kg}`; };
// سطر بكذا حوض: كل حوض بوزنه وأمره
const trsF = id => db.Y.flatMap(y => (y.tr || []).filter(t => t.f === id && t.b)), rf = c => c.r.length || c.rx?.length || c.fr || db.M.some(d => d.k === 'D' && d.c === c.id), ordX = l => { l = [...l]; while (l.length && !l.at(-1)) l.pop(); return l.length > 1 ? ordT(l) : l[0] || ''; }, str3 = c => ({ kg: c.kg, kx: c.kx || '', o: c.o || '' });
const lst = (c, one) => { const b = bathK(c.kx), L = b.length && Math.abs(add(b.map(k => ({ k })), 'k') - c.kg) < 1 ? b : one && !/[-+*/]/.test(c.kx || '') ? c.kg > 0 ? [c.kg] : [] : null; if (!L) return null; const o = ordL(c.o), ok = o.length <= Math.max(1, L.length), l = L.map((k, i) => ({ k, o: ok ? (L.length === 1 ? c.o || '' : o[i] || '') : '' })); l.ok = ok; return l; };
const baths = c => lst(c, trsF(c.id).length), setL = (c, L, kg, ok) => { c.kg = r2(kg); if (L.length > 1) c.kx = L.map(x => x.k).join('+'); else delete c.kx; if (ok) c.o = ordX(L.map(x => x.o)); };
const sameL = (c, w) => { const a = lst(c, 1), b = lst(w, 1); if (a && b && Math.abs(c.kg - w.kg) < .01 && JSON.stringify(a) === JSON.stringify(b)) { c.kg = w.kg; c.o = w.o; if (w.kx) c.kx = w.kx; else delete c.kx; } };
const gones = (id, not) => trsF(id).filter(t => t !== not).flatMap(t => t.b.filter(b => b.w)).map(b => b.j).sort((a, b) => a - b), orig = (id, i) => { for (const r of gones(id)) if (i >= r) i++; return i; };
const inB = (c, ps, kg) => { const L = lst(c, 1); if (L) setL(c, [...L, ...ps], c.kg + kg, L.ok); else { c.kx = `${c.kx}+${ps.map(x => x.k).join('+')}`; c.kg = r2(c.kg + kg); } };
// بيطلّع من الأسود اللي انضاف عليه بهالتحويل، وبيرجّع أوامره متل ما هي هلق
function outB(c, t, y) {
  const ps = t.ps, kg = t.kg, L = lst(c, 1), n = ps.length, off = () => { const e = `+${ps.map(x => x.k).join('+')}`, x = c.kx || ''; c.kg = r2(c.kg - kg); if (x.endsWith(e)) c.kx = x.slice(0, -e.length); else delete c.kx; }; if (!L) return off();
  const fit = s => s >= 0 && ps.every((p, i) => L[s + i] && Math.abs(L[s + i].k - p.k) < .01), l = y.tr.filter(x => x.t === t.t), want = L.length - l.slice(l.indexOf(t)).reduce((s, x) => s + x.ps.length, 0);
  let at = fit(want) ? want : -1; if (at < 0) for (let s = L.length - n, m = -1; s >= 0; s--) if (fit(s)) { const q = ps.filter((p, i) => p.o && p.o === L[s + i].o).length; if (q > m) { m = q; at = s; } }
  if (at < 0) return off(); const os = L.slice(at, at + n).map(x => x.o), g = [...L]; g.splice(at, n); setL(c, g, c.kg - kg, L.ok); return os;
}
// رجوع الأحواض لمحلها الأصلي، بأي ترتيب
function inF(c, t) { const L = baths(c) || [], ok = L.ok !== false, left = t.b.filter(b => b.w).map(b => b.j); for (const b of t.b) { const o = trsF(t.f).find(x => x !== t && x.b.some(z => z.w && z.j === b.j)), rm = [...gones(t.f, t), ...left.filter(j => j !== b.j)], at = Math.min(L.length, b.j - rm.filter(j => j < b.j).length); if (o) { o.b.find(z => z.j === b.j).w = 0; L.splice(at, 0, { k: b.k, o: b.o }); } else if (b.w) { left.splice(left.indexOf(b.j), 1); L.splice(at, 0, { k: b.k, o: b.o }); } else if (L[at]) L[at].k = r2(L[at].k + b.k); else L.push({ k: b.k, o: b.o }); } setL(c, L, c.kg + t.kg, ok); }
const back1 = (c, kg, sg) => { const e = `${sg}${kg}`, x = c.kx || ''; c.kg = r2(c.kg + (sg === '-' ? kg : -kg)); if (x.endsWith(e) && /[-+*/]/.test(x.slice(0, -e.length))) c.kx = x.slice(0, -e.length); else delete c.kx; };
// وزن الأحواض المختارة. لما الكسر انترك (950.5+950 انسجلت 1900) الوزنين بيضلوا بلا كسر ومجموعهن نفسه
const movK = (c, L, sel) => { const all = add(L, 'k'), rest = add(L.filter((_, i) => !sel.includes(i)), 'k'); return !sel.length ? 0 : Math.abs(all - c.kg) > .001 || Number.isInteger(c.kg) ? r2(c.kg - Math.floor(rest + .001)) : r2(all - rest); };
const exB = (y, c, n) => y.c.find(z => z.id !== c.id && sameC(z.n, n) && (z.m || '') === (c.m || ''));
// شو رح يتحوّل: L الأحواض (إذا كذا حوض)، sel المختارة، kg الوزن
function turnS() {
  const F = form, { y, c } = colOf(F.c), p = PM(y.r), q = p.c.find(z => z.x.id === F.c), max = Math.min(c.kg, r2(q.open)), L = baths(c), J = L && L.length > 1, hot = J && (q.a || q.k || q.gone > 0), how = hot ? 'part' : F.how, sel = J ? how === 'all' ? L.map((_, i) => i) : (F.b || []).filter(i => i < L.length) : [0];
  const mv = J ? movK(c, L, sel) : 0, kg = how === 'all' ? max : J && sel.length !== 1 ? mv : total(F.kg), top = J && how !== 'all' && sel.length === 1 ? Math.min(max, mv) : max;
  return { mv, F, y, c, p, q, max, L, J, hot, how, sel, kg, top, over: kg > top + .001, ex: exB(y, c, F.n) };
}
function turnForm() {
  const { F, y, c, p, q, max, L, J, hot, how, sel, kg, top, over, ex } = turnS(), B = blacks(c.n), all = kg >= max - .001, some = q.a || q.k, no = i => orig(c.id, i) + 1;
  return { title: 'تحويل لأسود', ok: kg > 0 && !over && !!F.n, save: 'حفظ التحويل', body: `<div class="tn0"><i class="sw" style="--k:${swatch(c.n)}"></i><b>${esc(c.n)}</b><span>${some ? `باقي منه <b>${N(max)}</b>` : `<b>${N(max)}</b> كيلو`}</span></div><p class="sub">${dn(p)}${c.m && c.m !== p.m.doc ? `، رسالة <bdi>${esc(c.m)}</bdi>` : ''}، ${esc(hn(dh(p)))}</p>
${hot ? '' : `<div class="fd"><span class="lb">قديش تحوّل؟</span><div class="two"><button class="chip" data-a="thow" data-v="all" aria-pressed="${how === 'all'}">${some ? 'كل الباقي' : 'كله'}</button><button class="chip" data-a="thow" data-v="part" aria-pressed="${how === 'part'}">جزء منه</button></div></div>`}
${J && how === 'part' ? `<div class="fd"><span class="lb">أي حوض تحوّل؟</span><div class="tbs">${L.map((x, i) => `<button class="chip" data-a="tbth" data-v="${i}" aria-pressed="${sel.includes(i)}"><span>حوض <bdi>${no(i)}</bdi></span><b>${N(x.k)}</b></button>`).join('')}</div></div>` : ''}${how === 'part' && (!J || sel.length === 1) ? fig('kg', 'الوزن اللي تحوّل', 'كيلو', 1, 2) : ''}${over ? `<p class="hint">${top < max || !some ? 'فيه' : 'باقي منه'} ${KG(top)} بس.</p>` : ''}
${B.length > 1 ? `<div class="fd"><span class="lb">أي أسود؟</span><div class="chips">${B.map(n => `<button class="chip" data-a="tcol" data-v="${esc(n)}" aria-pressed="${F.n === n}"><i class="sw" style="--k:${swatch(n)}"></i>${esc(n)}</button>`).join('')}</div></div>` : ''}
${kg > 0 && !over ? `<div class="tn1">${all && !some && !q.gone ? '' : `<span><i class="sw" style="--k:${swatch(c.n)}"></i><b>${esc(c.n)}</b><em><s>${N(c.kg)}</s> <b>${N(r2(c.kg - kg))}</b></em></span>`}<span><i class="sw" style="--k:${swatch(F.n)}"></i><b>${esc(ex ? ex.n : F.n)}</b><em>${ex ? `<s>${N(ex.kg)}</s> ` : ''}<b>${N(r2((ex?.kg || 0) + kg))}</b></em></span><p>مجموع الإذن بيضل ${N(p.sum)}.</p></div>` : ''}` };
}
function saveTurn() {
  const o = snap(), { F, y, c, L, J, mv, sel, kg, ex } = turnS(), n = ex ? ex.n : F.n, w = c.kg, i0 = y.c.indexOf(c), t = sign({ id: db.next++, f: c.id, t: 0, n: c.n, kg, w, d: ago(0), fw: str3(c) }), out = kg >= c.kg - .001 && !rf(c), old = structuredClone(c);
  const tk = L && sel.length === 1 && L[sel[0]] && kg < (J ? mv : L[sel[0]].k) - .001 ? kg : 0, b = L ? sel.map(i => ({ j: orig(c.id, i), k: tk || L[i].k, o: L[i].o, w: tk ? 0 : 1 })) : 0;
  t.ps = b ? b.map(x => ({ k: b.length === 1 ? kg : x.k, o: x.w ? x.o : '' })) : [{ k: kg, o: out ? c.o || '' : '' }];
  if (out && !ex && !trOf(c.id, 'f').length) { c.n = n; t.t = c.id; t.how = 'name'; }
  else {
    if (b) t.b = b;
    if (ex) { t.bw = str3(ex); inB(ex, t.ps, kg); t.t = ex.id; } else { const z = { id: t.t = db.next++, n, kg, m: c.m || '', o: '', r: [] }; setL(z, t.ps, kg, 1); y.c.splice(i0 + 1, 0, z); }
    if (out) { t.src = { i: i0, c: old }; y.c = y.c.filter(z => z !== c); t.how = 'del'; }
    else { t.how = 'part'; if (b) setL(c, L.map((x, i) => !sel.includes(i) ? x : tk ? { k: r2(x.k - tk), o: x.o } : 0).filter(Boolean), c.kg - kg, L.ok); else cut1(c, kg); }
  }
  (y.tr ||= []).push(t); if (!db.C.some(x => plain(x) === plain(n))) db.C.unshift(n); closeTo(0); draw(); say(`تحوّل ${KG(kg)} من ${esc(t.n)} لأسود`, o);
}
function unturn(id) {
  const y = db.Y.find(y => y.tr?.some(t => t.id === id)), t = y?.tr.find(t => t.id === id); if (!t || !canBack(PM(y.r), t)) return; const o = snap(), b = y.c.find(c => c.id === t.t);
  if (nameT(t)) b.n = t.n;
  else {
    const os = outB(b, t, y); t.ps.forEach((x, i) => { if (os?.[i] && (!t.b || t.b[i].w)) { x.o = os[i]; if (t.b) t.b[i].o = os[i]; } });
    if (t.src && os) { const c = t.src.c, L = lst(c, 1); if (L?.ok && L.length === t.ps.length && L.some((x, i) => x.o !== t.ps[i].o)) setL(c, L.map((x, i) => ({ k: x.k, o: t.ps[i].o })), c.kg, 1); }
    let f = y.c.find(c => c.id === t.f && c !== b), h;
    if (!f && t.src) y.c.splice(Math.min(t.src.i, y.c.length), 0, t.src.c);
    else {
      if (!f && (h = y.tr.find(x => x !== t && x.src?.c.id === t.f))) { f = { ...h.src.c, kg: 0, o: t.b ? '' : h.src.c.o }; delete f.kx; y.c.splice(Math.min(h.src.i, y.c.length), 0, f); delete h.src; }
      if (f) { if (t.b) inF(f, t); else back1(f, t.kg, '-'); sameL(f, t.fw); } else { f = { id: db.next++, n: t.n, kg: t.kg, m: b.m || '', o: '', r: [] }; setL(f, t.ps, t.kg, 1); y.c.splice(y.c.indexOf(b), 0, f); sameL(f, t.fw); }
    }
    if (t.bw) sameL(b, t.bw); if (b.kg <= 0 && !rf(b)) y.c = y.c.filter(c => c !== b);
  }
  y.tr = y.tr.filter(x => x !== t); if (!y.tr.length) delete y.tr; draw(); say(`رجع ${esc(t.n)} متل ما كان`, o);
}
const whB = t => t.b && (t.b.length > 1 || t.b[0].j || !t.b[0].w || t.how !== 'del') ? `${t.b.length === 1 && !t.b[0].w ? 'من ' : ''}${t.b.map(b => `حوض <bdi>${b.j + 1}</bdi>`).join(' و')} · ` : '';
// شو كان: على الأسود من وين إجا، وعلى اللون الأصلي قديش راح منه
const wasB = (p, c) => trOf(c.x.id, 't').map(t => `<div class="tr"><i class="sw" style="--k:${swatch(t.n)}"></i><span>${t.kg >= c.x.kg - .01 ? '' : `<b>${N(t.kg)}</b> منه `}كان <b>${esc(t.n)}</b><small>${whB(t)}تحوّل لأسود، ${near(t.d)}</small></span>${canBack(p, t) ? `<button class="lnk" data-a="unturn" data-v="${t.id}">تراجع</button>` : ''}</div>`).join('') + trOf(c.x.id, 'f').filter(t => t.t !== c.x.id).map(t => `<div class="tr"><i class="sw" style="--k:${swatch('اسود')}"></i><span>كان <b>${N(t.w)}</b>، راح منه <b>${N(t.kg)}</b><small>${whB(t)}تحوّل لأسود، ${near(t.d)}</small></span></div>`).join('');
const wasS = c => trOf(c.x.id, 't').map(t => `<small class="trs"><i class="sw" style="--k:${swatch(t.n)}"></i>${t.kg >= c.x.kg - .01 ? '' : `${N(t.kg)} منه `}كان ${esc(t.n)}</small>`).join('');
function saveFrc() { const o = snap(), F = form, { y, c } = colOf(F.c); c.fr = total(F.kg); closeTo(0); draw(); say(`نزل ${KG(c.fr)} برصيد الكسور عند ${esc(hn(y.dh))}، وصار ${N(carry(db, y.dh))}`, o); }
function saveArr(off) {
  const o = snap(), F = form, { c } = colOf(F.c), x = F.id && c.r.find(r => r.id === F.id), nt = (F.note || '').trim(), e = { a: total(F.a), k: total(F.k), n: +F.n || 0, ...(nt ? { note: nt } : {}) };
  if (!x) (c.rx ||= []).push(sign({ id: Date.now(), d: F.d, x: '', ...e }));
  else if (x.hd) { const i = c.rx.findIndex(r => r.id === x.id); if (off) c.rx.splice(i, 1); else { const { note, ...z } = c.rx[i]; c.rx[i] = { ...z, ...e }; } }
  else { const b = x.o || x, q = rkey(b), same = e.a === (b.a || 0) && e.k === (b.k || 0) && e.n === (b.n || 0) && nt === (b.note || ''); c.re ||= {}; if (off && x.o || !off && same) delete c.re[q]; else c.re[q] = off ? { x: 1 } : e; }
  if (c.rx && !c.rx.length) delete c.rx; if (c.re && !Object.keys(c.re).length) delete c.re; lay(c); closeTo(0); draw(); say(off ? x.hd ? 'انحذف الوصول' : x.o ? 'رجع متل الإكسل' : 'صار مو محسوب' : 'انحفظ بالتطبيق', o);
}

/* ---------- شبابيك التصبيغ ---------- */
const kinds4 = k => `<div class="two k3" style="margin-top:6px">${[['S', 'خيط داخل', 'للمصنع'], ['R', 'خام خارج', 'من المصنع للمصبغة'], ['shape', 'تشكيل الإذن', 'بالمصبغة']].map(([v, t, w]) => `<button class="chip kd" data-a="kind" data-v="${v}" aria-pressed="${k === v}"><b>${t}</b><small>${w}</small></button>`).join('')}</div><button class="lnk" data-a="rare">حركة تانية: بيع، نقل، تصليح</button>`;
const newMove = k => k === 'shape' ? { kind: 'shape', gen: 1, r: 0, of: ui.view === 'f' ? ui.f : 0, cs: [], u: 0 } : { kind: 'move', k, f: ui.view === 'f' ? ui.f : 0, p: ui.view === 's' && ui.p ? ui.p : byName('p', mem.p || CFG.src), t: 0, d: ago(0), kg: '', doc: '', n: '' };
const RARE = [['Y', 'خيط خارج', 'من المصنع: بيع، لمصنع تاني، للمورّد، لعندي'], ['RX', 'خام خارج، مو للمصبغة', 'من المصنع: بيع، أو لعندي'], ['back', 'خام خارج بلا صبغ', 'من المصبغة: لعندي، للمصنع، بيع'], ['move', 'خام لمصبغة تانية', 'من مصبغة لمصبغة'], ['fix', 'جاهز داخل للتصليح', 'بيرجع للمصبغة لتصلّحه']];
const rareForm = () => ({ title: 'حركة تانية', nofoot: 1, body: `<div class="grp" style="margin-top:8px">${RARE.filter(x => !form.r || !['Y', 'RX'].includes(x[0])).map(([v, t, w]) => `<button class="mv" data-a="rk" data-v="${v}"><span><b>${t}</b><small>${w}</small></span></button>`).join('')}</div>` });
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
    body: `<p class="sub" style="margin-top:4px">${frm(p.m)}، ${esc(hn(dh(p)))}</p>${l.length ? `<div class="fd"><span class="lb">${p.c.length ? 'أي لون؟' : 'من شو؟'}</span>${ch1('c', l.map(x => ({ id: x.id, n: x.n, c: x.id ? `<i class="sw" style="--k:${swatch(x.n)}"></i>` : '' })))}</div>` : `<p class="empty" style="margin-top:14px">${fix ? 'لسا ما وصل منه جاهز.' : 'ما ضل خام على هالإذن.'}</p>`}${F.v === 'back' ? pickTo([['me', 'لعندي'], ['fac', 'للمصنع'], ['sale', 'بيع'], ['oth', 'غير هيك']], F.to) : ''}${F.v === 'move' ? `<div class="fd"><span class="lb">لأي مصبغة؟</span>${ch1('dh', live(db.H, 'dh').filter(h => h.id !== dh(p)))}</div>${F.dh === HF ? hfField(F) : ''}` : ''}
${fig('kg', fix ? 'وزن الجاهز' : 'وزن الخام', 'كيلو', 1)}${x ? over ? `<p class="hint">${fix ? 'الجاهز اللي وصل' : 'الباقي منه'} ${KG(x.kg)} بس.</p>` : `<div class="res">${fix ? 'الجاهز اللي عندك منه' : 'الباقي منه بالمصبغة'} ${N(x.kg)}${kg ? `، وبيصير <b>${KG(r2(x.kg - kg))}</b>` : ''}</div>` : ''}${F.v === 'move' && x ? '<p class="sub" style="margin-top:10px">بيبيّن عند المصبغة التانية ناطر تشكيل، بنفس رقم الإذن.</p>' : ''}${fix ? `${fig('n', 'عدد الأتواب', '', 0, 3)}<p class="sub" style="margin-top:10px">بينزل من الجاهز لحد ما تكبس «وصل»، وما بينحسب مرتين.</p>` : ''}${dateField()}${noteField('ملاحظات')}` };
}
function saveRare() {
  const o = snap(), F = form, old = F.id && db.M.find(x => x.id === F.id), nt = (F.note || '').trim(), kg = total(F.kg), to = F.to ? { to: F.to, ...(F.to === 'sale' ? { who: F.who.trim() } : F.to === 'oth' ? { why: F.why.trim() } : {}) } : {};
  let m; if (F.kind === 'xy') m = { k: 'Y', f: F.f, t: F.t, ...to, ...(F.to === 'fac' ? { tf: F.tf } : F.to === 'src' ? { p: F.p, ...(F.b ? { b: F.b } : {}) } : {}), doc: F.doc || '', n: +F.n || 0 };
  else { const q = PM(F.r), r = homeOf(q, F.c), p = db.M.find(x => x.id === r) || q.m; m = { k: 'D', v: F.v, r, c: F.c, ...(F.v === 'back' ? to : {}), ...(F.v === 'move' ? { dh: F.dh, f: p.f, ...(p.parts ? { parts: p.parts } : { t: p.t }), doc: p.doc, ...(p.w ? { w: p.w } : {}), ...(p.mc ? { mc: p.mc } : {}), ...(F.dh === HF && F.hf ? { hf: F.hf } : {}) } : {}), n: +F.n || 0, ...(old?.back ? { back: old.back } : {}) }; }
  sign(Object.assign(m, { id: F.id || db.next++, d: F.d, kg, ...(nt ? { note: nt } : {}) }), old);
  db.M = db.M.filter(x => x.id !== m.id).concat(m); if (m.v === 'move') { const y = db.Y.find(y => y.r === m.id); if (y) y.dh = m.dh; }
  link(db); draw(); closeThen(() => { if (m.k === 'D' && !F.id) go('p', m.r); else draw(); }); say(F.id ? 'انحفظ التعديل' : `انحفظ: ${KG(kg)}`, o);
}

/* ---------- الأسماء: حذف ورجعة. المحذوف بيختفي من القوائم، وحركاته بتضل باسمه ---------- */
const NK = { t: ['الخيط', () => db.T.filter(t => !t.u)], w: ['الخام', () => [...db.T.filter(t => !t.u && !t.del).map(t => ({ id: 't' + t.id, n: rn(t.id), t: t.id, d: 1 })), ...db.W.filter(w => !w.d)]], f: ['المصانع', () => db.F], p: ['المصادر', () => db.P], dh: ['المصابغ', () => db.H], c: ['الألوان', () => { const s = new Set(sheetC().map(plain)), h = new Set(db.C.map(plain)); return [...db.C.map(n => ({ id: n, n, del: db.CX.includes(n), sh: !s.size || s.has(plain(n)) ? 0 : 2 })), ...sheetC().filter(n => !h.has(plain(n))).map(n => ({ id: n, n, sh: 1 }))]; }] };
function left(k, id) { // شو ضل عليه قبل الحذف
  if (k === 't' || k === 'f') { const l = (k === 't' ? db.F.map(f => ({ f: f.id, t: id, n: f.n })) : typesOf(db, id).map(t => ({ f: id, t: t.id, n: t.n }))).map(x => ({ ...x, kg: acc(x.f, x.t).bal })).filter(x => x.kg); return { z: l, b: k === 't' ? db.K.filter(b => b.t === id && !b.close) : [], stop: [] }; }
  if (k === 'p') return { z: [], b: db.K.filter(b => b.p === id && !b.close), stop: [] };
  if (k === 'w') return { z: [], b: [], stop: [], on: permits(db).filter(p => p.m.w === id && p.st !== 'done') };
  if (k === 'dh') return { z: [], b: [], fr: carry(db, id), stop: permits(db).filter(p => dh(p) === id && p.st !== 'done') };
  return { z: [], b: [], stop: [], on: permits(db).filter(p => p.c.some(c => c.x.n === id && (c.st === 'wait' || c.st === 'part'))) };
}
function namesForm() {
  const F = form, q = F.q || '', l = NK[F.k][1](), nm = x => esc(x.n);
  if (F.ask !== undefined && F.ask !== null) {
    const x = l.find(x => x.id === F.ask), L = left(F.k, F.ask), row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, rows = [...L.z.map(z => row(esc(z.n), B(z.kg))), ...L.b.map(b => row(`تثبيت مفتوح، ${esc(F.k === 'p' ? tn(b.t) : pn(b.p))}`, B(booking(db, b).left))), ...(L.fr ? [row('رصيد الكسور', B(L.fr))] : []), ...L.stop.map(p => row(dn(p), N(p.rem || p.fix)))], bal = L.z.length || L.b.length || L.fr;
    return { title: `حذف ${nm(x)}`, nofoot: 1, body: `<p class="lead" style="margin-top:6px">${L.stop.length ? `لسا عنده ${perms(L.stop.length)}. لازم يخلصوا أول، وبعدها فيك تحذفه.` : bal ? 'لسا عليه رصيد:' : L.on?.length ? `لسا موجود على ${perms(L.on.length)} بالمصابغ، وبيضل عليهن متل ما هو.` : 'ما عليه رصيد.'}</p>${rows.length ? `<div class="eq" style="margin-top:8px"><dl>${rows.join('')}</dl></div>` : ''}${L.stop.length ? '' : `<p class="sub" style="margin-top:12px">${bal ? `التصفير بينكتب بتاريخ اليوم${L.z.length ? '، ترصيد عند كل مصنع، وما بينحسب هالك' : ''}. ` : ''}بيختفي من القوائم والاختيار. حركاته القديمة بتضل باسمه، وفيك ترجّعه.</p>`}<div class="shf" style="padding:18px 0 0;border:0">${L.stop.length ? '' : `<button class="btn d" style="flex:1" data-a="ndel">${bal ? 'صفّر واحذف' : 'احذف'}</button>`}<button class="btn" style="flex:1" data-a="nask">تراجع</button></div>` };
  }
  const on = l.filter(x => !x.del && (F.k !== 'c' || !q || plain(x.n).includes(plain(q)))), off = l.filter(x => x.del), info = x => { if (F.k === 'c') return x.sh === 2 ? 'مو بشيت الأكواد' : ''; if (F.k === 'w') return x.t ? `بينقص من ${esc(tn(x.t))}` : 'بينشرى جاهز، ما بينقص من خيط'; const L = left(F.k, x.id), n = F.k === 't' ? r2(L.z.reduce((s, z) => s + z.kg, 0)) : 0; return F.k === 't' && L.z.length ? `رصيده ${B(n)}` : F.k === 'f' && L.z.length ? `عنده ${L.z.map(z => `${esc(z.n)} ${B(z.kg)}`).join('، ')}` : L.b.length ? 'في تثبيت مفتوح' : L.stop.length ? `${perms(L.stop.length)} لسا عنده` : L.fr ? `رصيد كسور ${B(L.fr)}` : 'بلا رصيد'; };
  return { title: 'الأسماء', nofoot: 1, body: `<div class="seg nk" style="margin:6px 0 12px">${Object.keys(NK).map(k => `<button data-a="nk" data-v="${k}" aria-pressed="${F.k === k}">${NK[k][0]}</button>`).join('')}</div>${F.k === 'c' ? `${LN ? `<div class="grp cds"><div class="mv ro1"><span><b>المصدر: شيت الأكواد</b><small>${LN.codesT()}</small></span><button class="lnk" style="margin:0" data-a="codes">حدّث</button></div></div><p class="sub" style="margin:8px 4px 0">ضيف اللون الجديد بورقة «الأكواد»، نفسها تبع السكنر: الكود بأول عمود واسمه جنبه. بيطلع هون لحاله.</p>` : ''}${fig('q', 'دوّر بكود اللون', 'كود', 0, 1)}` : ''}<div class="grp" style="margin-top:12px">${on.slice(0, 60).map(x => `<div class="mv ro1"><span><b>${F.k === 'c' ? `<i class="sw" style="--k:${swatch(x.n)}"></i>` : ''}${nm(x)}</b>${info(x) && `<small>${info(x)}</small>`}</span><button class="lnk" style="margin:0"${x.sh === 1 ? ' hidden' : ''} data-a="nedit" data-v="${esc(x.id)}" aria-label="تعديل ${nm(x)}">تعديل</button></div>`).join('') || '<p class="empty" style="background:none">ما في شي هون.</p>'}</div><button class="btn addc" data-a="nedit">+ ${NADD[F.k]}</button>${off.length ? `<div class="sec"><h2>محذوفة</h2></div><div class="grp">${off.map(x => `<div class="mv ro1"><span><b>${nm(x)}</b>${['t', 'f'].includes(F.k) ? `<button class="lnk" style="margin:0" data-a="stmt" data-${F.k}="${x.id}">بيان حركته</button>` : ''}</span><button class="lnk" style="margin:0" data-a="nres" data-v="${esc(x.id)}">رجّعه</button></div>`).join('')}</div><p class="sub" style="margin-top:10px">الرجعة بترجّع الاسم بس. الرصيد اللي تصفّر بيضل صفر.</p>` : ''}${toast.hidden ? '' : '<div style="height:120px"></div>'}` }; // محل لـ«تراجع» تحت القائمة
}
const NADD = { t: 'خيط جديد', w: 'خام جديد', f: 'مصنع جديد', p: 'مصدر جديد', dh: 'مصبغة جديدة', c: 'لون جديد' }, squash = s => (s || '').trim().replace(/\s+/g, ' '), LST = { t: 'T', f: 'F', p: 'P', dh: 'H' };
const nameNew = (k, id) => {
  if (k === 'c') { const m = /^(.*?)\s*(\d*)$/.exec(id || ''); return { kind: 'name', k, id, nm: m[1], no: m[2], from: 'names' }; }
  if (k === 'w') { const x = id && NK.w[1]().find(x => x.id === id); return { kind: 'name', k, id: id || 0, nm: x?.n || '', wt: x ? x.t : -1, wd: !!x?.d, from: 'names' }; }
  const x = id && db[LST[k]].find(x => x.id === id); return { kind: 'name', k, id: id || 0, nm: k === 't' ? x?.nm || (x && !x.no ? x.n : '') : x?.n || '', no: x?.no || '', mu: x?.mu ? 1 : 0, from: 'names' };
};
// كل شي بالاسم. اللي بالإكسل ما بيتغيّر: الأسطر القديمة بتضل متل ما هي
function nameForm() {
  const F = form, t = F.k === 't', x = F.id && F.k === 'w' ? NK.w[1]().find(x => x.id === F.id) : F.id && F.k !== 'c' && db[LST[F.k]].find(x => x.id === F.id), xl = x?.x?.n || (F.k === 'c' ? xcol(F.id) : x?.n);
  const wl = F.k === 'w' && (F.wd || (F.id && nameUsed('w', F.id))), note = F.k === 'w' ? `${wl ? `${F.wt ? `بينقص من ${esc(tn(F.wt))}` : 'بينشرى جاهز، ما بينقص من خيط'}. ` : ''}${F.id ? 'الأرصدة ما بتتغيّر. ' : ''}الإكسل ما فيه خانة لنوع الخام، فالاسم بيبيّن بالتطبيق بس.` : !F.id ? '' : t ? 'الأرصدة ما بتتغيّر. والوصولات القديمة بتضل بنمرتها هون وبالإكسل، والنمرة الجديدة للوصولات الجاية.' : `الأرصدة ما بتتغيّر.${LN && nameUsed(F.k, F.id) ? ` بالإكسل بيضل مكتوب «${esc(xl)}».` : ''}`;
  return { title: F.id ? `تعديل ${esc(F.k === 'c' ? F.id : x.n)}` : NADD[F.k], ok: F.k !== 'w' || F.wt >= 0, save: 'حفظ', del: F.wd ? '' : undefined, body: `<div class="fd" style="margin-top:8px"><label for="fname">الاسم</label><input class="tx" id="fname" maxlength="40" autocomplete="off" value="${esc(F.nm || '')}"></div>${t ? `<div class="fd"><span class="lb">النمرة</span><div class="two">${[[0, 'نمرة وحدة'], [1, 'على كل وصل']].map(([v, n]) => `<button class="chip" data-a="set" data-k="mu" data-v="${v}" aria-pressed="${!!F.mu === !!v}">${n}</button>`).join('')}</div></div>${F.mu ? '<p class="sub" style="margin-top:8px">بتختار النمرة وقت تسجّل الوصل، والرصيد واحد.</p>' : fig('no', 'رقم النمرة', 'النمرة', 0, 5)}` : F.k === 'c' ? fig('no', 'كود اللون', 'كود', 0, 1) : F.k === 'w' && !wl ? `<div class="fd"><span class="lb">من أي خيط بينقص؟</span><div class="chips">${db.T.filter(t => !t.u && !t.del).map(t => `<button class="chip" data-a="set" data-k="wt" data-v="${t.id}" aria-pressed="${F.wt === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}<button class="chip" data-a="set" data-k="wt" data-v="0" aria-pressed="${F.wt === 0}">ولا واحد، بينشرى جاهز</button></div></div>` : ''}${F.nh ? `<p class="hint">${F.nh}</p>` : ''}${note ? `<p class="sub" style="margin-top:12px">${note}</p>` : ''}${F.from ? '<button class="lnk" data-a="nback">رجوع للأسماء</button>' : ''}` };
}
const nameUsed = (k, id) => k === 'w' ? db.M.some(m => m.w === id) : k === 't' ? db.K.some(b => b.t === id) || db.M.some(m => m.t === id || m.g === id || m.parts?.some(p => p.t === id) || m.lines?.some(l => l.t === id)) : k === 'f' ? db.M.some(m => m.f === id || m.tf === id) : k === 'p' ? db.K.some(b => b.p === id) || db.M.some(m => m.p === id) : k === 'dh' ? db.M.some(m => m.dh === id) || db.Y.some(y => y.dh === id) || db.Z.some(z => z.dh === id) : db.Y.some(y => y.c.some(c => c.n === id));
// الألوان: cn = {الاسم بالإكسل: الاسم هون}
const xcol = n => Object.keys(db.cn || {}).find(k => db.cn[k] === n) || n;
function saveName() {
  const F = form, k = F.k, nm = squash(F.nm), bad = t => { F.nh = t; sheet(); }, o = snap(), done = t => { if (F.from) { form = { kind: 'names', k, q: '', ask: null }; say(t, o); sheet(); draw(); } else { closeTo(0); draw(); say(t, o); } };
  if (!nm && !(k === 't' && !F.mu && F.no)) return bad('اكتب اسم.');
  if (k === 'c') {
    const n = squash(`${nm} ${F.no || ''}`), was = F.id; if (n === was) return done('انحفظ'); if (db.C.some(c => c !== was && plain(c) === plain(n)) || Object.keys(db.cn || {}).some(c => c !== xcol(was) && plain(c) === plain(n))) return bad('هاد اللون موجود من قبل.');
    if (!was) { db.C.unshift(n); return done(`انضاف ${esc(n)}`); }
    if (nameUsed('c', was)) { const x = xcol(was); db.cn = { ...db.cn }; if (x === n) delete db.cn[x]; else db.cn[x] = n; for (const y of db.Y) for (const c of y.c) if (c.n === was) c.n = n; }
    db.C = db.C.map(c => c === was ? n : c); db.CX = db.CX.map(c => c === was ? n : c); return done(`صار ${esc(n)}`);
  }
  if (k === 'w') {
    if (NK.w[1]().some(x => x.id !== F.id && plain(x.n) === plain(nm))) return bad(`${esc(nm)} موجود من قبل.`); const x = F.wd ? db.W.find(w => w.d && w.t === F.wt) : db.W.find(w => w.id === F.id);
    if (x) { x.n = nm; if (!F.wd) x.t = F.wt; } else db.W.push({ id: db.next++, n: nm, t: F.wt, ...(F.wd ? { d: 1 } : {}) });
    if (F.wd) { const y = db.W.find(w => w.d && w.t === F.wt); db.W = db.W.filter(w => w !== y); if (rn(F.wt) !== nm) db.W.push(y); }
    return done(F.id ? `صار ${esc(nm)}` : `انضاف ${esc(nm)}`);
  }
  const l = db[LST[k]], x = F.id && l.find(x => x.id === F.id), no = k === 't' && !F.mu ? F.no || '' : '', n = k === 't' ? yarnName({ nm, no }) : nm, ot = l.filter(y => y !== x);
  if (no && !okNo(no)) return bad('كمّل النمرة، متل 40/80.');
  const same = ot.find(y => plain(y.n) === plain(n) || (k !== 't' && y.x && plain(y.x.n) === plain(n))); if (same) return bad(`${esc(n)} موجود من قبل${same.del ? '، بين المحذوفة. رجّعه من هنيك' : ''}.`);
  const sn = no && ot.find(y => !y.u && !y.del && y.no === no); if (sn) return bad(`النمرة <bdi>${esc(no)}</bdi> هلق لخيط ${esc(sn.n)}. إذا بدك ياها لحالها، خلّي نمرة ${esc(sn.n)} «على كل وصل» أول.`);
  const y = x || { id: LN ? db.next++ : Math.max(0, ...l.map(x => x.id)) + 1 }; if (!x) l.push(y);
  if (k !== 't') { if (x && !x.x && nameUsed(k, x.id)) x.x = { n: x.n }; y.n = n; if (y.x?.n === n) delete y.x; }
  else {
    if (x && !x.x && nameUsed(k, x.id) && (no !== (x.no || '') || F.mu || !x.no)) x.x = { n: x.n, no: x.no || '', nm: x.nm || '' };
    Object.assign(y, { n, no, nm }); if (F.mu) y.mu = 1; else delete y.mu;
    // نمرتها بالإكسل محسوبة على خيط تاني : هالخيط بينعرف من وصولاته، مو من النمرة
    if (!y.x && no && ot.some(z => !z.u && xno(z) === no)) y.x = { n: `${no} #${y.id}`, no: '', nm: `${no} #${y.id}` };
    if (y.x && !y.mu && y.x.no && y.x.no === no) delete y.x;
    if (y.x?.no && no && !ot.some(z => xno(z) === no)) db.same = { ...db.same, [no]: y.x.no };
  }
  done(x ? 'انحفظ التعديل' : `انضاف ${esc(n)}`);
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
const kill = id => { for (const x of db.M.filter(m => m.k === 'D' && m.r === id)) kill(x.id); db.M = db.M.filter(m => m.id !== id); db.Y = db.Y.filter(y => y.r !== id); if (db.J.some(j => j.m.includes(id))) db.J = db.J.map(j => ({ ...j, m: j.m.filter(i => i !== id) })).filter(j => j.m.length > 1); };
const pickP = (l, none) => l.length ? `<div class="fd"><span class="lb">أي إذن؟</span><div class="grp">${l.map(p => `<button class="mv" data-a="pr" data-id="${p.m.id}"><span><b>${dn(p)}</b><small>${frm(p.m)} · ${esc(hn(dh(p)))} · ${near(p.m.d)}</small></span><span class="q">${N(form.v === 'fix' ? p.k : form.kind === 'shape' && p.st !== 'wait' ? p.left : p.rem)}<small>${form.v === 'fix' ? 'جاهز' : 'باقي'}</small></span></button>`).join('')}</div></div>` : `<p class="empty" style="margin-top:14px">${none}</p>`;
const BN = n => n === 2 ? 'حوضين' : `${N(n)} ${n < 11 ? 'أحواض' : 'حوض'}`;
const bathK = s => { const l = String(s || '').replace(/\s/g, '').split('+').filter(Boolean); return l.length > 1 && l.every(x => /^\d+(\.\d+)?$/.test(x) && +x) ? l.map(Number) : []; };
const ordL = s => { s = String(s || '').replace(/\s/g, ''); const m = /^(\d+)-(\d+)$/.exec(s); if (m && m[2].length <= m[1].length) { const a = +m[1], z = +(m[1].slice(0, m[1].length - m[2].length) + m[2]); if (z > a && z - a < 30) return Array.from({ length: z - a + 1 }, (_, i) => String(a + i).padStart(m[1].length, '0')); } return s ? s.split('+').map(x => x === '?' ? '' : x) : []; };
const ordT = l => { if (!l.some(Boolean)) return ''; if (l.every((x, i) => /^\d+$/.test(x) && x.length === l[0].length && +x === +l[0] + i) && l.length > 1) { const a = l[0], z = l[l.length - 1]; let i = 0; while (a[i] === z[i]) i++; return `${a}-${z.slice(i)}`; } return l.map(x => x || '?').join('+'); };
// خانة أمر لكل حوض، والأمر المكتوب عالسطر بيتجمّع منهن
const bathF = F => { for (const x of F.cs) { const u = x.u, b = bathK(F['k' + u]), l = ordL(F['o' + u]), on = b.length && l.length <= b.length; if (on) { for (let i = 0; i < b.length; i++) F[`o${u}_${i}`] ??= l[i] || ''; F['o' + u] = (x.tr ? ordX : ordT)(b.map((_, i) => F[`o${u}_${i}`])); } for (let i = on ? b.length : 0; F[`o${u}_${i}`] !== undefined; i++) { if (!on && !i && !b.length) F['o' + u] = F[`o${u}_0`]; delete F[`o${u}_${i}`]; } x.b = on ? b : []; } };
const sameC = (a, b) => plain(a) === plain(b) || ((codeOf(a) || '').length > 2 && codeOf(a) === codeOf(b));
// نفس الكود ونفس الرسالة بينجمعوا بسطر. اللي وصل منه أو طلع منه شي ما بيندمج بغيره
function joinB(F) {
  if (PM(F.r).m.J) return; const old = db.Y.find(y => y.r === F.r)?.c || [], hot = x => { const c = x.id && old.find(c => c.id === x.id); return x.r.length || (c && ['cl', 'fr', 're', 'rx'].some(k => c[k])) || (x.id && db.M.some(m => m.k === 'D' && m.c === x.id)); }; bathF(F);
  for (let i = 0; i < F.cs.length; i++) for (let j = i + 1; j < F.cs.length; j++) {
    const a = F.cs[i], b = F.cs[j], A = a.u, B = b.u; if (a.nc || b.nc || !sameC(a.n, b.n) || (F['m' + A] || '') !== (F['m' + B] || '') || hot(b) || (hot(a) && b.id) || !total(F['k' + A]) || !total(F['k' + B])) continue;
    const n = k => bathK(F['k' + k]).length || 1, na = n(A), nb = n(B), l = (k, n) => { const o = F[`o${k}_0`] !== undefined ? Array.from({ length: n }, (_, i) => F[`o${k}_${i}`]) : [F['o' + k] || '']; while (o.length < n) o.push(''); return o; }, o = [...l(A, na), ...l(B, nb)], Q = F.q || {}, bad = k => Q['k' + k] !== undefined && Q['k' + k] === F['k' + k], qo = k => i => Q[`o${k}_${i}`] !== undefined ? 1 : !i && Q['o' + k] !== undefined && Q['o' + k] === l(k, 1)[0], qa = Array.from({ length: na }, (_, i) => qo(A)(i)), qb = Array.from({ length: nb }, (_, i) => qo(B)(i)), bk = bad(A) || bad(B);
    F['k' + A] = `${String(F['k' + A]).replace(/[-+*/]$/, '')}+${String(F['k' + B]).replace(/[-+*/]$/, '')}`; o.forEach((v, i) => { F[`o${A}_${i}`] = v; }); if (F.q) { if (bk) Q['k' + A] = F['k' + A]; delete Q['o' + A]; [...qa, ...qb].forEach((q, i) => { if (q) Q[`o${A}_${i}`] = o[i]; }); } if (F.qc && F.qc[B] === b.n && F.qc[A] === undefined) F.qc[A] = a.n;
    if (b.id && b.tr) { a.id ||= b.id; a.tr = 1; (F.mg ||= []).push({ from: b.id, to: a.id, na: na + (a.id !== b.id ? gones(a.id).length : 0) }); }
    F.cs.splice(j--, 1); (F.bo ||= {})[A] = 1; bathF(F);
  }
}
const bathR = (b, o, f, h, g) => `<div class="bt">${h ? `<p>${h}</p>` : ''}${b.map((k, i) => `<div><span>حوض <bdi>${g ? g(i) : i + 1}</bdi></span><b>${N(k)}<small>كيلو</small></b>${f ? f(i) : o[i] ? `<span>أمر <bdi>${esc(o[i])}</bdi></span>` : '<span></span>'}</div>`).join('')}</div>`, bathB = (n, on, at) => `<button class="btb" data-a="bth" ${at} aria-expanded="${!!on}">${BN(n)}${DNV}</button>`;
const bathP = c => { const b = bathK(c.kx), o = ordL(c.o); return b.length && Math.abs(add(b.map(k => ({ k })), 'k') - c.kg) < 1 ? sect('bt' + c.id, ui.bt === c.id, bathB(b.length, ui.bt === c.id, `data-id="${c.id}"`), () => bathR(b, o.length <= b.length ? o : [], 0, '', i => orig(c.id, i) + 1), '', 'bt') : ''; };
function shapeOf(r) {
  const p = PM(r), J = p.m.J, f = { kind: 'shape', id: p.y?.id || 0, r: p.m.id, dh: dh(p), hf: p.m.hf || '', nohf: !p.m.hf && !J, use: (J ? add(p.P.map(q => q.y).filter(Boolean), 'use') : p.y?.use) || 0, rest: p.y?.rest === 'auto' ? '' : p.y?.rest || '', note: (J ? p.P.find(q => q.y)?.y.note : p.y?.note) || '', u: 0, cs: [] }; f.use0 = f.use; f.dh0 = f.dh; f.us = f.use ? String(f.use) : '';
  for (const c of p.y?.c || []) { const u = ++f.u; const at = J && p.c.find(x => x.x === c)?.at; f.cs.push({ u, id: c.id, n: c.n, r: c.r, tr: trC(c), ...(at ? { at: at.id } : {}) }); f['k' + u] = c.kg ? String(c.kg) : ''; f['m' + u] = at && c.m === at.doc ? jdoc(p.m) : c.m || ''; f['o' + u] = c.o || ''; if (bathK(c.kx).length && Math.abs(whole(total(c.kx)) - c.kg) < .01) f['k' + u] = c.kx; }
  joinB(f); return f;
}
const curS = () => { const F = form, p = PM(F.r), m = p.m, base = p.base, w = p.w ?? whole(base); return { p, m, base, w, ...shape(base, F.cs.map(x => ({ kg: val('k' + x.u, 2), has: x.r.length > 0 })), F.use, w) }; };
// الألوان: اللي بالإكسل وبالتطبيق، ومعهن شيت الأكواد (المصدر). نفس اللون بيضل باسمه القديم، والأذونات القديمة ما بتنلمس
const sheetC = () => LN?.codes().l || [], codeOf = n => (n.match(/(\d+)\s*$/) || [])[1];
// الشيت هو المصدر: كود من 3 أرقام وفوق مكتوب بالقائمة باسم تاني، بيمشي على اسم الشيت إذا مو على أي إذن. المستعمل ما بينلمس
const likeSheet = () => { for (const s of sheetC()) { const k = codeOf(s); if (!k || k.length < 3) continue; const old = n => codeOf(n) === k && plain(n) !== plain(s) && !nameUsed('c', n); if (db.C.some(old)) { const to = db.C.find(x => plain(x) === plain(s)) || s; db.CX = db.CX.filter(n => !old(n)); db.C = [...new Set(db.C.map(n => old(n) ? to : n))]; } } };
// اسم الكود للون الجديد: متل الشيت، بكل المصابغ. اللي مكتوب على الأذونات بيضل باسمه. الأقل من 3 أرقام ما بينلمس (كود واحد لكذا لون)
const asC = n => { const k = codeOf(n), s = k && k.length > 2 && sheetC().find(x => codeOf(x) === k); return s ? db.C.find(x => plain(x) === plain(s)) || s : n; };
const allC = q => { const S = sheetC(); if (!S.length) return db.C; const h = new Map(db.C.map(n => [plain(n), n])), s = S.map(n => h.get(plain(n)) || n); return [...new Set((q ? [...s, ...db.C] : [...db.C, ...s]).map(n => asC(n)))]; };
function colFound(inPad) {
  const q = plain(form.nn || ''), q2 = form.nc || '', fur = db.M.find(m => m.id === form.r)?.t === db.T.find(t => xno(t) === CFG.furNo)?.id, isF = n => CFG.isF ? CFG.isF(n) : !!CFG.furName && n.includes(CFG.furName), used = form.cs.map(x => plain(x.n)), at = n => { const c = n.split(/\s+/); return c.includes(q2) ? 0 : c.some(x => x.startsWith(q2)) ? 1 : 2; };
  const l = allC(q || q2).filter(n => !db.CX.includes(n) && (q || q2 ? plain(n).includes(q) && n.includes(q2) : isF(n) === fur) && (q || q2 || !used.includes(plain(n)))); if (q2) l.sort((a, b) => at(a) - at(b)); l.splice(10);
  const cs = l.map(n => `<button class="chip" data-a="pickc" data-v="${esc(n)}"><i class="sw" style="--k:${swatch(n)}"></i>${esc(n)}</button>`).join(''); if (inPad) return cs;
  if (pk?.k === 'nc' && !pk.abc) return '';
  return l.length ? `<p class="sub" style="margin:10px 0 6px">${q || q2 ? 'من ألوانك:' : 'أكتر ألوانك:'}</p><div class="chips">${cs}</div>` : '';
}
// لون إجا من صورة التشكيلة بلا كود معروف (nc: الألوان الممكنة): بيختاره أو بيكتب كوده، وقبلها ما بينحفظ
const ncBox = x => `<div class="fd"><span class="lb">أي ${esc(x.n)}؟ اختاره، أو اكتب كوده.</span>${x.nc.length ? `<div class="chips" style="margin-bottom:8px">${x.nc.map(n => `<button class="chip" data-a="ncp" data-u="${x.u}" data-v="${esc(n)}"><i class="sw" style="--k:${swatch(n)}"></i>${esc(n)}</button>`).join('')}</div>` : ''}${fig('c' + x.u, 'كود اللون', 'كود', 0, 1, 0, 1)}</div>`;
function shapeForm() {
  const F = form;
  if (!F.r) return { title: 'تشكيل الإذن', nofoot: 1, body: kinds4('shape') + (F.of ? `<p class="lead" style="margin-top:14px">أذونات ${esc(fn(F.of))}</p>` : '') + pickP(permits(db).filter(p => (!F.of || (p.P || [p]).some(q => q.m.f === F.of)) && !(ui.me && p.m.J) && (p.st === 'wait' || (p.left && !p.ask && (!ui.me || p.y.by === ui.me)))).sort(newest), F.of ? 'ما عنده إذن ناطر تشكيل.' : 'كل الأذونات تشكّلت. سجّل خام خارج أول.') + (F.of ? '<button class="lnk" data-a="allf">أذونات كل المصانع</button>' : '') };
  const bal = F.dh ? carry(db, F.dh, F.r) : 0; const can = Math.max(0, whole(bal), F.use0 && F.dh === F.dh0 ? F.use0 : 0), us = val('us', 2); F.use = us > can ? 0 : us; const S = curS(), m = S.m, sp = spread(S.base, S.sum, F.rest, F.use, db.lim, S.w), n = F.cs.length, l = S.sum ? r2(S.w + F.use - S.sum) : 0, delta = F.dh === 2 || F.dh === 1, was = PM(F.r);
  bathF(F); const ok = n && F.dh && !F.cs.some(x => x.nc && !F['c' + x.u]) && us <= can && !S.empty && S.sum > 0 && !(l >= 1 && l >= (db.lim || 1) && !F.rest);
  return { title: `تشكيل ${m.doc ? `إذن ${esc(m.doc)}` : 'إذن بلا رقم'}`, ok, save: F.id ? 'حفظ التعديل' : 'حفظ التشكيل', del: F.cs.some(x => x.r.length) || db.M.some(d => d.k === 'D' && d.r === F.r && d.c) ? '' : 'حذف التشكيل',
    body: `<div class="rem ${S.left < 0 ? 'over' : ''}"><div><span>${S.left < 0 ? 'زايد عن الإذن' : 'باقي للتشكيل'}</span><strong>${N(Math.abs(S.left))}</strong></div><p>${m.dw ? 'وزن الخام بالمصبغة' : 'وزن الإذن'} ${m.J ? JW(m) : N(dyeKg(m))}${S.base !== dyeKg(m) ? `، طلع منه ${N(r2(dyeKg(m) - S.base))}` : ''}${F.id && was.left && S.got === was.sum ? '، وكان باقي منه بلا لون ' + N(was.left) : S.got ? `، تشكّل منه ${N(S.got)}` : ''}</p>${bal || F.use ? `<div class="old"><span>رصيد من قبل <b>${N(r2(bal - F.use))}</b></span><span class="ob">${bal > 0 && !F.use ? '<button data-a="zero">تصفير الرصيد</button>' : ''}</span></div>` : F.zd && db.Z.some(z => z.id === F.zd) ? `<div class="old"><span>رصيد من قبل <b>0</b></span><span class="ob"><button data-a="unzero">رجّع الرصيد</button></span></div>` : ''}</div>
${can >= 1 || us ? `<div class="us">${fig('us', 'قديش تضيف من الرصيد على الإذن؟', 'كيلو', 0, 2, 0, 1)}${us > can ? `<p class="hint">الرصيد فيه ${N(can)} كيلو كامل بس.</p>` : ''}</div>` : ''}
<p class="sub" style="margin-top:12px">${frm(m)}، ${day(m.d)}</p><div class="fd" style="margin-top:12px"><span class="lb">المصبغة</span>${chips('dh', db.H, 'مصبغة جديدة')}</div>${F.dh === HF && F.nohf ? `<div class="hf">${fig('hf', 'رقم الحافظة', '', 0, 1, 0, 1)}</div>` : ''}
${F.cs.map((x, i) => `<div class="cc"><div class="r"><b><i class="sw" style="--k:${swatch(x.n)}"></i>${esc(x.n)}</b>${x.r.length || (x.id && db.M.some(d => d.k === 'D' && d.c === x.id)) ? `<small>${x.r.length ? 'وصل منه جاهز' : 'طلع منه خام'}</small>` : `<button class="dl" data-a="dropc" data-v="${x.u}" aria-label="حذف ${esc(x.n)}">حذف</button>`}</div>${fig('k' + x.u, `وزن ${esc(x.n)}`, 'كيلو', 1, 2, S.fill === i ? S.ws[i] : 0)}${x.nc ? ncBox(x) : ''}<div class="g2">${fig('m' + x.u, 'رقم الرسالة', '', 0, 1, 0, 1)}${delta && !x.b.length ? fig('o' + x.u, 'أمر التشغيل', '', 0, 1, 0, 1) : ''}</div>${x.b.length ? sect('bo' + x.u, F.bo?.[x.u], bathB(x.b.length, F.bo?.[x.u], `data-u="${x.u}"`), () => bathR(x.b, [], i => delta ? fig(`o${x.u}_${i}`, `أمر حوض ${i + 1}`, '', 0, 1, 0, 1) : '', delta && 'أمر التشغيل')) : ''}</div>`).join('')}
${F.add === 'c' || !n ? `<div class="fd"><span class="lb">${n ? 'لون جديد' : 'أول لون'}</span><div class="colr">${fig('nc', 'كود اللون', 'كود', 0, 1, 0, 1)}<input class="tx" id="newname" placeholder="${NEW.c}" aria-label="اسم اللون" maxlength="30" autocomplete="off" value="${esc(F.nn || '')}"></div>${(F.nn || F.nc) ? '<button class="btn p" style="width:100%;margin-top:8px" data-a="savenew">ضيف لون جديد</button>' : ''}<div id="found">${colFound()}</div></div>` : '<button class="btn addc" data-a="addnew" data-k="c">+ لون تاني</button>'}
${l >= 1 && !S.empty ? l >= (db.lim || 1) || F.rest ? askBox(l, F.rest) : `<button class="lnk" data-a="rest" data-v="frac">زاد ${KG(l)}. ضيفه لرصيد الكسور بدل فرق الوزن</button>` : ''}${S.left < 0 ? `<p class="hint">الألوان أكتر من الإذن بـ ${KG(Math.max(0, r2(S.sum - S.base - F.use)))}. شوف الأوزان، وفيك تحفظ هيك وبينكتب فرق وزن.</p>` : ''}${ok && F.dh ? `<div class="res">${[sp.left ? `بيضل <b>${KG(sp.left)}</b> بلا لون على هالإذن.` : 'الإذن تشكّل كله.', sp.diff > 0 ? `و${KG(sp.diff)} فرق وزن.` : '', sp.frac ? `${F.rest === 'frac' ? '' : 'الكسر '}${N(sp.frac)} بينزل برصيد ${esc(hn(F.dh))}، وبيصير <b>${KG(r2(bal - F.use + sp.frac))}</b>.` : ''].filter(Boolean).join(' ')}</div>` : ''}${n ? noteField('ملاحظات') : ''}` };
}
function saveShape() {
  for (const x of form.cs) { if (x.nc) { x.n = asC(`${x.n} ${form['c' + x.u]}`); delete x.nc; } if (!x.id) x.n = asC(x.n); } { const S = curS(); form.cs.forEach((x, i) => { if (!form['k' + x.u] && S.ws[i]) form['k' + x.u] = String(S.ws[i]); }); joinB(form); } if (form.ph) window.SLIP?.shaped(form);
  const o = snap(), F = form, S = curS(), m = S.m, l = r2(S.w + F.use - S.sum); if (m.J) return saveJoint(F, S, l, o); let y = db.Y.find(y => y.r === m.id); const was = !!y, oc = y?.c || [];
  if (!y) db.Y.push(y = sign({ id: db.next++, r: m.id, d: ago(0) }));
  Object.assign(y, { dh: F.dh, c: F.cs.map((x, i) => ({ id: x.id || db.next++, n: x.n, kg: S.ws[i], m: F['m' + x.u] || '', o: F['o' + x.u] || '', r: x.r, ...(p => ({ ...asSum('kx', F['k' + x.u], S.ws[i], p?.kx, p?.kg), ...kept(p) }))(oc.find(p => p.id === x.id)) })) }); m.dh = F.dh; if (F.dh === HF && F.hf) m.hf = F.hf; else if (F.dh !== HF) delete m.hf;
  for (const g of (y.tr && F.mg) || []) { for (const t of y.tr.filter(t => t.t === g.from)) { t.t = g.to; if (t.how === 'name') t.how = 'part'; delete t.bw; y.tr = [...y.tr.filter(x => x !== t), t]; } for (const t of y.tr) if (t.f === g.from && t.t !== g.to) { t.f = g.to; t.b?.forEach(b => { b.j += g.na; }); } }
  for (const x of y.c) { if (!db.C.some(n => plain(n) === plain(x.n))) db.C.unshift(x.n); if (!y.c.some(z => z.r.length)) db.CX = db.CX.filter(n => n !== x.n); }
  if (l >= 1) y.rest = F.rest || 'auto'; else delete y.rest; if (F.use) y.use = F.use; else delete y.use; if ((F.note || '').trim()) y.note = F.note.trim(); else delete y.note;
  draw(); closeThen(() => go('p', m.id)); say(was ? 'انحفظ التعديل' : `تشكّل ${m.doc ? `إذن ${esc(m.doc)}` : 'الإذن'}، ${KG(S.sum)}`, o);
}
// تشكيل المدموج: كل لون بيضل بتشكيل إذنه، والجديد بيروح لإذن باقي فيه محل. «فك الدمج» بيرجّعهن متل ما هنن
function saveJoint(F, S, l, o) {
  const P = S.p.P, G = S.m.J, at = place(P, F.cs.map((x, i) => ({ kg: S.ws[i], at: x.at }))), was = P.some(p => p.y); let first = true;
  for (const p of P) {
    const m = p.m, cs = F.cs.map((x, i) => ({ x, i })).filter(({ i }) => at[i] === m.id); let y = p.y; m.dh = F.dh; if (F.dh !== HF) delete m.hf;
    if (!cs.length) { if (y) db.Y = db.Y.filter(z => z !== y); continue; }
    const oc = y?.c || []; if (!y) db.Y.push(y = sign({ id: db.next++, r: m.id, d: ago(0) }));
    Object.assign(y, { dh: F.dh, c: cs.map(({ x, i }) => ({ id: x.id || db.next++, n: x.n, kg: S.ws[i], m: F['m' + x.u] === S.m.doc ? m.doc || '' : F['m' + x.u] || '', o: F['o' + x.u] || '', r: x.r, ...(p => ({ ...asSum('kx', F['k' + x.u], S.ws[i], p?.kx, p?.kg), ...kept(p) }))(oc.find(p => p.id === x.id)) })) });
    for (const x of y.c) { if (!db.C.some(n => plain(n) === plain(x.n))) db.C.unshift(x.n); if (!y.c.some(z => z.r.length)) db.CX = db.CX.filter(n => n !== x.n); }
    if (first && F.use) y.use = F.use; else delete y.use; if (first) { const t = (F.note || '').trim(); if (t) y.note = t; else delete y.note; }
    if (whole(p.base) + (y.use || 0) - add(y.c, 'kg') >= 1) y.rest = l >= 1 && ['left', 'frac'].includes(F.rest) ? F.rest : 'diff'; else delete y.rest; first = false;
  }
  G.j.s = 1; if (l >= 1) G.j.rest = F.rest || 'auto'; else delete G.j.rest;
  draw(); closeThen(() => go('p', S.m.id)); say(was ? 'انحفظ التعديل' : `تشكّل إذن ${esc(S.m.doc)}، ${KG(S.sum)}`, o);
}
// حركة على لون من المدموج بتنكتب على إذن اللون، وبلا لون على اللي باقي فيه أكتر
const homeOf = (p, c) => !p.m.J ? p.m.id : (p.c.find(x => x.x.id === c)?.at || p.P.slice().sort((a, b) => b.left - a.left)[0].m).id;
const mates = m => (m.k === 'R' ? permits(db).filter(p => p.st !== 'done' && !p.m.J?.j.s && p.m.k === 'R' && m.doc && p.m.doc && canJoin(db, m, p.P ? p.P[0].m : p.m)).map(p => p.m) : foldM(db.M.filter(x => canJoin(db, m, x) && (x.b || 0) === (m.b || 0) && !joint(db, m.id)?.l.includes(x)))).sort((a, b) => byTime(b, a));
function jnForm() {
  const F = form, m = db.M.find(m => m.id === F.r), t = JN(m), l = mates(m), s = F.all ? l : l.slice(0, 12);
  return { title: `ادمج ${t} ${esc(m.doc || 'بلا رقم')} مع`, nofoot: 1, body: `<p class="sub" style="margin:6px 0 12px">${m.k === 'S' ? 'نفس المصدر والمصنع والخيط.' : 'نفس المصبغة ونفس الخام.'} ${m.k === 'S' ? 'بيصيروا وصل واحد بالتطبيق، وبالإكسل كل واحد بسطره.' : 'بيصيروا إذن واحد، وبالإكسل سطر واحد.'} وفيك تفك الدمج بعدين.</p>${l.length ? `<div class="grp">${s.map(x => `<button class="mv" data-a="jp" data-id="${x.id}"><span><b>${t} <bdi>${esc(x.doc || 'بلا رقم')}</bdi></b><small>${m.k === 'S' ? esc(pn(x.p)) + ' · ' + esc(fn(x.f)) : frm(x) + ' · ' + esc(hn(dh(PM(x.id))))} · ${near(x.d)}</small></span><span class="q">${N(m.k === 'S' ? x.kg : dyeKg(x))}<small>كيلو</small></span></button>`).join('')}</div>${l.length > s.length ? `<button class="more" data-a="jall">الأقدم (${l.length - s.length})</button>` : ''}` : `<p class="empty">ما في ${t} تاني بينفع يندمج معه.</p>`}` };
}
// المدموج: كل واحد لحاله، لتعديله، وفك الدمج
function jvForm() {
  const F = form, G = joint(db, F.r); if (!G) return { title: 'الدمج انفك', nofoot: 1, body: '' }; const m = joinM(G), t = JN(m);
  return { title: `${t} <bdi>${esc(m.doc)}</bdi>`, nofoot: 1, body: `${BIG(m.k === 'S' ? m.kg : dyeKg(m))}<p class="sub">${JW(m)}. ${F.dw ? 'وزن المصبغة لأنو واحد؟' : 'اختار واحد لتعدّله.'}</p><div class="grp" style="margin-top:12px">${G.l.map(x => `<button class="mv" data-a="${F.dw ? 'dw' : 'medit'}" data-id="${x.id}"><span><b>${t} <bdi>${esc(x.doc || 'بلا رقم')}</bdi></b><small>${esc(m.k === 'S' ? pn(x.p) : x.buy ? 'مشترى من ' + x.buy : fn(x.f))} · ${near(x.d)}</small></span><span class="q">${N(m.k === 'S' ? x.kg : dyeKg(x))}<small>كيلو</small></span></button>`).join('')}</div>${ui.me ? '' : `<button class="lnk" data-a="unj" data-id="${m.id}">فك الدمج</button>`}` };
}
function unjoin(id) {
  const o = snap(), G = joint(db, id), m = joinM(G); db.J = db.J.filter(j => j !== G.j); const L = G.l.map(x => dye(db, x)), off1 = G.j.s && m.k === 'R' && L.map(p => p.st === 'wait' ? `إذن ${esc(p.m.doc)} رجع ناطر تشكيل` : p.diff < 0 ? `ألوان إذن ${esc(p.m.doc)} زايدة ${N(-p.diff)}` : '').filter(Boolean).join('، ');
  if (form) closeTo(0); draw(); say(`انفك الدمج، وكل ${JN(m)} رجع لحاله${off1 ? `. ${off1}` : ''}`, o);
}
function join1(a, b) {
  const o = snap(), A = joint(db, a)?.l.map(x => x.id) || [a], B = joint(db, b)?.l.map(x => x.id) || [b], m = [...A, ...B], k = db.M.find(x => x.id === a).k;
  db.J = db.J.filter(j => !j.m.some(i => m.includes(i))).concat({ k, m }); const G = joint(db, a), x = joinM(G); draw(); closeThen(() => k === 'R' ? go('p', x.id) : draw()); say(`اندمجوا: ${JN(x)} ${esc(x.doc)}، ${KG(k === 'S' ? x.kg : dyeKg(x))}`, o);
}
function fracForm() {
  const D = form.dh, bal = carry(db, D), l = permits(db).filter(p => p.y?.dh === D && (p.frac || p.y?.use)).sort(newest), Z = db.Z.filter(z => z.dh === D).reverse();
  return { title: `رصيد الكسور، ${esc(hn(D))}`, ok: bal > 0, nofoot: !!ui.me, save: 'تصفير الرصيد',
    body: `${BIG(bal)}<p class="sub">بتبيّن لما تشكّل الإذن الجاي، وما بتدخل لحالها. التصفير ما بيغيّر وزن الخام.</p>
${Z.length ? `<div class="sec"><h2>التصفيرات</h2></div><div class="grp">${Z.map(z => `<div class="mv"><span><b>${N(z.kg)}</b><small>تصفّر ${near(z.d)}</small>${BY(z)}</span><button class="lnk" style="margin:0" data-a="unz" data-id="${z.id}">تراجع عنه</button></div>`).join('')}</div>` : ''}
${l.length ? `<div class="sec"><h2>من وين إجا</h2></div><div class="grp">${l.map(p => `<div class="mv"><span><b>${dn(p)}</b><small>${frm(p.m)} · ${near(p.m.d)} · وزنه ${N(dyeKg(p.m))}</small></span><span class="q">${p.frac ? SG(p.frac) : ''}${p.y?.use ? ` <bdi>−${num(p.y?.use)}</bdi>` : ''}</span></div>`).join('')}</div>` : ''}` };
}
function zeroAt(D) { const kg = carry(db, D, form.kind === 'shape' ? form.r : 0), id = db.next++; db.Z.push(sign({ id, dh: D, d: ago(0), kg })); return { id, kg }; }
// الإعدادات (الترس): الشغلات اللي ما بتنلمس كل يوم. إخواته بيشوفوا منها ليلي ونهاري بس
function cfgForm() {
  const F = form, z = F.zs || {}, H = db.H.map(h => ({ h, b: carry(db, h.id) })).filter(x => !x.h.del || x.b || z[x.h.id]), lk = dark() ? 'dark' : 'light';
  return { title: 'الإعدادات', nofoot: 1, body: `<div class="fd" style="margin-top:6px"><span class="lb">شكل الصفحة، على هالموبايل</span><div class="two">${[['light', 'نهاري'], ['dark', 'ليلي']].map(([k, t]) => `<button class="chip" data-a="look" data-v="${k}" aria-pressed="${lk === k}">${t}</button>`).join('')}</div></div>${window.LINK?.row() || ''}${window.SLIP?.rows() || ''}${ui.me ? '' : `
${fig('lim', 'من كم كيلو بسألك عن الفرق بالتشكيل؟', 'كيلو', 0, 2)}<p class="sub" style="margin-top:8px">الأقل منه بينحسب فرق وزن لحاله.</p>
<div class="fd"><span class="lb">رصيد الكسور</span><div class="grp">${H.map(({ h, b }) => `<div class="mv"><span><b>${esc(h.n)}</b><small>${B(b)} كيلو${z[h.id] ? '، تصفّر هلق' : ''}</small></span>${z[h.id] ? `<button class="lnk" style="margin:0" data-a="cz" data-v="${h.id}">رجّع الرصيد</button>` : b > 0 ? `<button class="lnk" style="margin:0" data-a="cz" data-v="${h.id}">تصفير</button>` : ''}</div>`).join('')}</div></div>`}` };
}
function setLim() { const n = Math.max(1, val('lim', 2)); form.lim = String(n); if (n === (db.lim || 1)) return; const o = snap(); db.lim = n; draw(); say(`صار السؤال من ${KG(n)}`, o); }
function zero() { const o = snap(), D = form.dh, { kg } = zeroAt(D); closeTo(0); draw(); say(`تصفّر رصيد ${esc(hn(D))}، كان ${N(kg)}`, o); }

let dir = 'o'; // من وين داخلة الشاشة: f قدّام، b رجوع، o بلا جهة
/* قسم بينفتح وبيتسكّر: كبسة على راسه، والسهم بيلف، وبيضوي وبيهدا. نفس الشي بكل التطبيق.
   g: مجموعة بينفتح منها واحد بس. الجوّا بينرسم لما ينفتح، وبيضل لحد ما تخلص حركة التسكير */
const DNV = '<svg class="fv" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const sect = (k, on, head, body, c = '', g = '') => `<div class="fold ${c}" data-f="${k}" data-g="${g}" data-on="${on ? 1 : 0}">${head}<div class="fdb"${on ? '' : ' inert'}><div>${on ? body() : ''}</div></div></div>`;
const fcard = (k, on, t, sm, body) => sect(k, on, `<button class="fdh" data-a="${k}" aria-expanded="${!!on}"><span><b>${t}</b>${sm}</span>${DNV}</button>`, body, 'fcd');
function flip(k, set, render = draw) {
  const q = k => document.querySelector(`.fold[data-f="${k}"]`), body = e => e.querySelector(':scope>.fdb>div'), put = (e, on) => { e.dataset.on = on ? 1 : 0; e.firstElementChild.setAttribute('aria-expanded', !!on); e.querySelector(':scope>.fdb').inert = !on; };
  let e = q(k); if (!e) { set(); return render(); } const open = e.dataset.on !== '1', foc = e.contains(document.activeElement); set();
  if (open) {
    const was = e.dataset.g ? [...document.querySelectorAll(`.fold[data-g="${e.dataset.g}"][data-on="1"]`)].map(x => [x.dataset.f, body(x).innerHTML]) : [], h = e.querySelector(':scope>.fdb').offsetHeight;
    render(); e = q(k); if (!e) return; if (still.matches) { if (foc) e.firstElementChild.focus({ preventScroll: true }); return; }
    const old = was.map(([f, h]) => { const x = q(f); if (x) { body(x).innerHTML = h; put(x, 1); } return x; }).filter(Boolean);
    const F = [e, ...old].map(x => x.querySelector(':scope>.fdb')); F.forEach(x => x.style.transition = 'none'); put(e, 0); void e.offsetHeight; if (h) { F[0].style.gridTemplateRows = `${h / body(e).scrollHeight}fr`; F[0].style.opacity = 1; } void e.offsetHeight; F.forEach(x => x.removeAttribute('style'));
    put(e, 1); old.forEach(x => put(x, 0)); e.classList.add('lit'); setTimeout(() => e.classList.remove('lit'), 700); if (foc) e.firstElementChild.focus({ preventScroll: true });
  } else { e.classList.remove('lit'); put(e, 0); }
}
function draw(top) { likeSheet();
  if (LN) { LN.rec(db); const m = LN.me(); OWNER = !!m.own; ui.me = OWNER ? 0 : m.n || -1; } else if (!OWNER) ui.me = REAL.me?.id || -1; else if (ui.me && !team().some(u => u.id === ui.me)) ui.me = 0; ui.me ||= 0;
  ui.ro = !!ui.me && !who()?.w; for (const [c, on] of [['ro', ui.ro], ['own', !ui.me], ['asm', OWNER && !!ui.me]]) document.body.classList.toggle(c, on); $('n4').hidden = !!ui.me;
  $('as').hidden = !(OWNER && ui.me); $('as').innerHTML = OWNER && ui.me ? `<span>عم تشوف متل <b>${esc(who().n)}</b>، ${ui.ro ? 'بيشوف بس' : 'بيسجّل'}</span><button data-a="who">ارجع إلي</button>` : '';
  v.innerHTML = { home: chain, yarn, dye: dyeView, p: permit, waste, src: srcs, s: source, f: factory, raw: rawView, bayan, k: kindView }[ui.view](); gate(v); for (const b of v.querySelectorAll('.row1 [aria-pressed=true]')) { const w = b.parentElement, d = b.getBoundingClientRect(), e = w.getBoundingClientRect(); if (d.left < e.left || d.right > e.right) w.scrollLeft += d.left - e.left - e.width / 2 + d.width / 2; }
  { const e = $('eye'); e.hidden = ui.view !== 'home'; e.setAttribute('aria-label', ui.eye ? 'خفّي الأرقام' : 'بيّن الأرقام'); e.classList.toggle('on', !!ui.eye); }
  for (const i of ['n1', 'n2', 'n3']) $(i).removeAttribute('aria-current');
  $(ui.view === 'home' ? 'n1' : ['dye', 'p', 'k'].includes(ui.view) ? 'n3' : 'n2').setAttribute('aria-current', 'page');
  document.body.classList.toggle('in1', !['home', 'yarn', 'dye'].includes(ui.view)); v.classList.add('k'); v.classList.toggle('fab', ['yarn', 'f'].includes(ui.view));
  const d = dir, r = tap; tap = null; dir = ''; if (d && d !== 't') v.dataset.in = d === 'f' && r && ui.view === 'p' ? 'u' : d; else delete v.dataset.in;
  if (top) scrollTo(0, 0);
  if (d && d !== 'b' && !still.matches) alive(d, v.dataset.in === 'u' && r);
}
// حركات بسيطة مرة وحدة لما تنفتح الشاشة: الكروت بتجي ورا بعض، والأرقام الكبيرة بتعدّ، والإذن بينفتح من محل كرته
// ما بتوقّف كبسة ولا كتابة، وبتنطفي إذا الموبايل طالب بلا حركة. صفحة المصانع حركتها متل ما هي
const still = matchMedia('(prefers-reduced-motion:reduce)'); let tap = null, run = 0;
function alive(d, r) {
  const me = ++run; if (ui.view === 'yarn') return;
  const seen = q => [...v.querySelectorAll(q)].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.top < innerHeight && b.bottom > 0; });
  const top = v.getBoundingClientRect(), cards = seen(d === 't' ? '#plist :is(.pm,.kc)' : '.dhs>button,.dp,.pm,.kc,.list>.f,.grp,.bk,.wr,.al').slice(0, 10);
  const nums = d === 't' ? [] : seen('.big>bdi,.ch strong>bdi,.dhs strong>bdi,.pm .kg>bdi,.list>.f .kg>bdi').slice(0, 14).map(e => ({ e, t: e.textContent })).filter(x => /^[\d,]+(\.\d+)?$/.test(x.t)).map(x => ({ ...x, n: +x.t.replace(/,/g, ''), f: { minimumFractionDigits: (x.t.split('.')[1] || '').length, maximumFractionDigits: (x.t.split('.')[1] || '').length } })).filter(x => x.n >= 10);
  if (r) { v.style.setProperty('--t', Math.max(0, r.top - top.top) + 'px'); v.style.setProperty('--b', Math.max(0, top.bottom - r.bottom) + 'px'); }
  cards.forEach((e, i) => { e.style.setProperty('--i', i); e.classList.add('up'); });
  if (!nums.length) return; let t0 = 0;
  const step = t => { t0 ||= t; const k = Math.min(1, (t - t0) / 420), z = me !== run || k === 1; for (const x of nums) x.e.textContent = z ? x.t : (x.n * (.6 + .4 * (1 - (1 - k) ** 3))).toLocaleString('en-US', x.f); if (!z) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const hashOf = () => ui.view === 'p' ? '#p-' + ui.r : ui.view === 'f' ? '#f-' + ui.f : ui.view === 's' ? '#s-' + ui.p : ui.view === 'k' ? '#k-' + ui.k : '#' + ui.view;
function route(x) {
  const h = x ?? location.hash.slice(1), m = h.match(/^f-(\d+)$/);
  if (m && db.F.some(f => f.id === +m[1])) { if (ui.f !== +m[1]) Object.assign(ui, { t: 0, tab: 'mv', all: false }); ui.view = 'f'; ui.f = +m[1]; }
  else if (/^s-\d+$/.test(h) && (h === 's-0' || db.P.some(p => p.id === +h.slice(2)))) { if (ui.p !== +h.slice(2)) ui.pt = ui.kb = 0; ui.view = 's'; ui.p = +h.slice(2); }
  else if (/^p-\d+$/.test(h) && db.M.some(m => m.id === +h.slice(2) && isPermit(m))) { ui.view = 'p'; ui.r = +h.slice(2); }
  else if (/^k-(-?\d+)$/.test(h) && permits(db).some(p => inKind(p, +h.slice(2)))) { ui.view = 'k'; ui.k = +h.slice(2); }
  else ui.view = ['waste', 'src', 'raw', 'yarn', 'dye', 'bayan'].includes(h) ? h : 'home';
}
/* ---------- التنقل. كل شاشة وكل شباك خطوة بالتاريخ، فرجوع الموبايل بيرجع خطوة وحدة ----------
   حالة كل خطوة: v الشاشة، p الشاشة اللي قبلها، n كم شباك مفتوح فوقها */
let layers = [], pushed = 0, ret = null, pend = null, own = 0; const top_ = {};
const HS = () => history.state || {}, step = (m, st, h) => { try { history[m](st, '', h); } catch (e) { try { history[m](st, ''); } catch (e2) {} } };
function show(view, f) { // بيغيّر الشاشة بس، بلا تاريخ
  if (view === 's' && ui.p !== f) { ui.pt = ui.kb = 0; ui.p = f; }
  if (view === 'f' && f !== ui.f) Object.assign(ui, { tab: 'mv', all: false }); if (view === 'f') { ui.f = f; ui.t = ui.ht || 0; }
  if (view === 'p') ui.r = f; if (view === 'k') { ui.k = f; ui.all = false; } ui.view = view;
}
function go(view, f) {
  if (['home', 'yarn', 'dye'].includes(view)) ui.fq = '';
  const p = hashOf(); top_[p] = scrollY; show(view, f); const v = hashOf(); if (v !== p) step('pushState', { v, p }, v); dir = ['home', 'yarn', 'dye'].includes(view) ? 'o' : 'f'; draw(true);
}
// بدل الشاشة نفسها، بلا خطوة جديدة
function swap(view) { show(view); const v = hashOf(); step('replaceState', { v, p: HS().p }, v); dir = 'b'; draw(true); }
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
  if (h !== hashOf()) { route(h.slice(1)); dir = 'b'; draw(); scrollTo(0, top_[hashOf()] || 0); }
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
const wChipsR = ok => db.W.filter(w => !w.d && ok(w) && (!w.del || form.w === w.id)).map(w => `<button class="chip" data-a="wk" data-v="${w.id}" aria-pressed="${form.w === w.id}">${w.t ? `<i class="dot" style="--c:${col(w.t)}"></i>` : ''}${esc(w.n)}</button>`).join('');
const chips = (key, list, add) => `<div class="chips">${list.filter(x => !x.del || form[key] === x.id || (key === 't' && form.multi && form.ts.includes(x.id))).map(x => `<button class="chip" data-a="pick" data-k="${key}" data-v="${x.id}" aria-pressed="${key === 't' && form.multi ? form.ts.includes(x.id) : form[key] === x.id && !(key === 't' && form.w)}">${key === 't' ? `<i class="dot" style="--c:${col(x.id)}"></i>` : ''}${esc(key === 't' && form.k === 'R' ? rn(x.id) : x.n)}</button>`).join('')}${key === 't' && form.k === 'R' && !form.multi ? wChipsR(w => w.t > 0) : ''}<button class="chip" data-a="addnew" data-k="${key}" style="color:var(--ac)">${add}</button></div>${form.add === key ? `<div class="newrow"><input class="tx" id="newname" placeholder="${NEW[key]}" aria-label="${NEW[key]}" maxlength="40" autocomplete="off" value="${esc(form.nn || '')}">${key === 't' ? '' : '<button class="btn p" data-a="savenew">ضيف</button>'}</div>${key === 't' ? `<div class="newrow">${fig('nc', 'النمرة', 'النمرة', 0, 5, 0, 1)}<button class="btn p" data-a="savenew">ضيف</button></div>` : ''}<div id="found">${found()}</div>${form.nh ? `<p class="hint">${form.nh}</p>` : ''}` : ''}`;

const formOf = () => ({ settle: settleForm, move: moveForm, book: bookForm, kclose: closeForm, arr: arrForm, frc: frcForm, turn: turnForm, name: nameForm, xy: yForm, dy: dForm, rare: rareForm, names: namesForm, pickt: picktForm, open: openForm, shape: shapeForm, frac: fracForm, jn: jnForm, jv: jvForm, team: teamForm, cfg: cfgForm, phones: () => LN.phonesForm(form), xl: () => LN.xlForm(db), ph: () => SLIP.form(form) })[form.kind]();
function sheet() {
  if (!form) return; if (form.kind === 'find') { if (pk && ui.fq !== form.q && (form.q || form.on)) { form.on = 1; ui.fq = form.q; draw(); } return; }
  const y = sh.querySelector('.shb')?.scrollTop || 0, S = formOf();
  sh.innerHTML = `<div class="sht"><h2 id="sht">${S.title}</h2><button class="x" data-a="close" aria-label="سكّر">${X}</button></div><div class="shb"${pk ? ` style="padding-bottom:${pad.offsetHeight + 10}px"` : ''}>${S.body}</div>${pk || S.nofoot ? '' : `<div class="shf">${form.id && S.del !== '' ? `<button class="btn d" data-a="del">${S.del || 'حذف'}</button>` : ''}<button class="btn p" data-a="save" ${S.ok ? '' : 'disabled'}>${S.save}</button>${S.more ? `<button class="btn" data-a="save" data-v="more" ${S.ok ? '' : 'disabled'}>${S.more}</button>` : ''}</div>`}`;
  gate(sh); window.SLIP?.put(); sh.querySelector('.shb').scrollTop = y;
}
// تعديل حركة موجودة: وزن الخيط المحسوب بيضل طالما وزن الخام ما تغيّر، و«مو محسوب» بيضل
const keepK = (F, kg) => { const o = F.id && db.M.find(m => m.id === F.id); return o ? { ...(o.yk && o.kg === kg && !(total(F.dw) && F.uw) ? { yk: o.yk } : {}), ...(o.skip ? { skip: 1 } : {}), ...(o.sk ? { sk: 1 } : {}), ...(o.old && !F.d ? { old: 1 } : {}), ...(o.dn && o.d === F.d ? { dn: 1 } : {}), ...(o.tno && o.t === F.t ? { tno: o.tno } : {}) } : {}; };
const isBuy = F => F.k === 'R' && !F.to && !!(F.bt ?? F.buy);
const from2 = F => `<div class="fd"><span class="lb">الخام من وين؟</span><div class="chips">${[[0, 'من مصنع'], [1, 'مشترى']].map(([v, t]) => `<button class="chip${v ? ' gdc' : ''}" data-a="set" data-k="bt" data-v="${v}" aria-pressed="${isBuy(F) === !!v}">${t}</button>`).join('')}</div></div>`;
function buyForm() {
  const F = form, kg = total(F.kg), dw = total(F.dw), L = db.M.filter(m => m.buy).sort(byTime).reverse(), W = [...new Set(L.map(m => m.buy))].slice(0, 6); recall(F);
  return { title: F.id ? 'تعديل خام خارج' : 'تسجيل حركة', ok: has('buy') && F.dh && kg > 0, save: F.id ? 'حفظ التعديل' : 'حفظ', more: F.id ? '' : 'حفظ وتشكيل',
    body: `${F.id ? '' : kinds4('R')}${from2(F)}${txt('buy', 'اشتريته من مين؟')}${W.length ? `<div class="chips" style="margin-top:8px">${W.map(n => `<button class="chip" data-a="set" data-k="buy" data-v="${esc(n)}" aria-pressed="${(F.buy || '').trim() === n}">${esc(n)}</button>`).join('')}</div>` : ''}${(l => l && `<div class="fd"><span class="lb">أي خام؟</span><div class="chips">${l}</div></div>`)(wChipsR(w => !w.t))}
<div class="fd">${lbA(F, 'dh', 'المصبغة')}${chips('dh', db.H, 'مصبغة جديدة')}</div>${fig('kg', F.dw || F.dwo ? 'وزن الخام من البايع' : 'وزن الخام', 'كيلو', 1)}${F.dw || F.dwo ? `${fig('dw', 'وزن الخام بالمصبغة', 'كيلو')}${kg && dw ? `<p class="sub" style="margin-top:8px">${dwT(kg, dw, 'البايع')}.</p>` : ''}` : '<button class="lnk" data-a="dw">المصبغة وزنته غير هيك؟</button>'}
<div class="res">ما بينقص من خيطك عند أي مصنع.</div><div class="g2">${fig('doc', 'رقم الإذن', '', 0, 1)}${F.dh === HF ? hfField(F) : ''}</div>${dateField()}${noteField('ملاحظات')}` };
}
const okNo = n => /^\d+(\/\d+)*$/.test(n || '');
// خيط النمرة فيه على كل وصل (متل الفرو من خيطين): بيختار من اللي استعملهن أو بيكتب وحدة
function slipNo(F) {
  if (F.id && F.tno === undefined) F.tno = xno(tyOf(F.t)); const l = [...new Set(db.M.filter(m => m.k === 'S' && m.t === F.t).sort(byTime).reverse().map(noOf).filter(Boolean))].slice(0, 4);
  return `${l.length ? `<span class="lb" style="margin-top:14px">نمرة هالوصل</span><div class="chips">${l.map(n => `<button class="chip" data-a="tno" data-v="${esc(n)}" aria-pressed="${F.tno === n}"><bdi>${esc(n)}</bdi></button>`).join('')}</div>` : ''}${fig('tno', l.length ? 'أو نمرة تانية' : 'نمرة هالوصل', 'النمرة', 0, 5)}`;
}
function moveForm() {
  if (isBuy(form)) return buyForm();
  const F = form, S = F.k === 'S'; recall(F); const own = F.f ? typesOf(db, F.f).map(t => t.id) : [], T = db.T.filter(t => !t.u || t.id === F.t || F.ts?.includes(t.id)).sort((a, b) => own.includes(b.id) - own.includes(a.id) || a.id - b.id), kg = total(F.kg);
  const dw = !S && !F.to ? total(F.dw) : 0, wt = { ...(dw ? { dw, ...(F.uw ? { uw: 1 } : {}) } : {}), ...keepK(F, kg) }; let res = '', hint = '', SP = null;
  const multi = !S && F.multi, late = w => w.lastSettle && F.d < w.lastSettle.d;
  if (multi) {
    SP = F.SP = split(kg, F.ts.map(t => ({ t, kg: F['p' + t] ? total(F['p' + t]) : null })));
    if (F.ts.length < 2) res = '<p class="sub" style="margin-top:12px">اختار نوعين خيط أو أكتر.</p>';
    else if (SP.ok) {
      const rest = db.M.filter(m => m.id !== F.id), mv = { id: F.id || db.next, k: 'R', f: F.f, d: F.d, kg, parts: SP.parts, ...wt };
      const L = F.f ? SP.parts.map(p => ({ t: p.t, was: account(db, F.f, p.t, rest), now: account(db, F.f, p.t, rest.concat(mv)) })) : [];
      if (L.length) res = `<div class="res">${L.map(l => `<div><b>${esc(tn(l.t))}</b>: ${F.id ? 'الباقي بعد التعديل' : `الباقي عنده ${N(l.was.bal)}، وبيصير`} <b>${KG(l.now.bal)}</b></div>`).join('')}</div>`;
      L.filter(l => l.now.bal < 0).forEach(l => hint += `<p class="hint">خيط ${esc(tn(l.t).replace(/^خيط\s+/, ''))} اللي عنده ناقص ${KG(-l.now.bal)} عن هالخام. شوف الأوزان، وفيك تحفظ هيك.</p>`);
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
  const no = keepK(F, kg).skip ? 'هالحركة مو محسوبة ببرنامج الحسابات، فما بتغيّر الرصيد.' : old({ d: F.d, old: keepK(F, kg).old }) ? `قبل بداية الحساب (${dm(db.from)}). بتنحفظ، وما بتغيّر الرصيد.` : ''; if (no) hint = `<p class="hint">${no}</p>`; if (F.id) hint += (m => m.skip || m.sk ? skipB(m) : '')(db.M.find(m => m.id === F.id));
  if (S && F.p && F.t && kg) { // الباقي عند المصدر بعد هالوصل
    const c = clone(db); c.M = c.M.filter(m => m.id !== F.id).concat({ id: F.id || c.next, k: 'S', f: F.f, t: F.t, p: F.p, d: F.d, kg, ...(F.b ? { b: F.b } : {}), ...(oldX(F) ? { x: 1 } : {}) }); link(c);
    const k = c.K.find(k => k.id === c.M.at(-1).b); if (k && !k.close) { const l = booking(c, k).left; res += `<div class="res" style="margin-top:8px">${l < 0 ? `سحبت زيادة عن التثبيت عند ${esc(pn(F.p))}` : `الباقي إلك عند ${esc(pn(F.p))} بيصير`} <b>${KG(Math.abs(l))}</b></div>`; }
  }
  if (F.f && F.t && !multi && !F.id && own.length && !own.includes(F.t)) hint = `<p class="hint">${esc(fn(F.f))} ما عنده ${esc(tn(F.t))} من قبل. عنده ${own.filter(t => !unk(t)).map(t => esc(tn(t))).join('، ') || 'خام لسا بلا نوع خيط بس'}.</p>` + hint;
  const tw = S && F.doc ? twins(db, { id: F.id || 0, doc: F.doc, p: F.p }) : null;
  const rep = tw ? `<p class="hint">${tw.sure ? `رقم الوصل ${esc(F.doc)} مسجّل من قبل${F.p ? ' من نفس المصدر' : ''}` : `في وصل بنفس الرقم ${esc(F.doc)} ${tw.m.p ? `من ${esc(pn(tw.m.p))}` : 'بلا مصدر'}`}: ${esc(fn(tw.m.f))}، ${KG(tw.m.kg)}، ${near(tw.m.d)}. ${tw.sure ? 'فيك تحفظ هيك.' : 'تأكد إنو مو نفسه.'}</p>` : '';
  return { title: F.id ? (S ? 'تعديل خيط داخل' : 'تعديل خام خارج') : F.to ? 'خام خارج، مو للمصبغة' : 'تسجيل حركة', ok: F.f && (multi ? SP.ok : F.t && kg > 0) && !(S && tyOf(F.t)?.mu && !okNo(F.tno)) && (!F.to || toOk(F)), save: F.id ? 'حفظ التعديل' : 'حفظ', more: !F.id && !S && !F.to ? 'حفظ وتشكيل' : '',
    body: `${F.id || F.to ? '' : kinds4(F.k)}${S || F.to ? '' : from2(F)}
${S ? `<div class="fd"><span class="lb">المصدر</span>${chips('p', db.P, 'مصدر جديد')}</div>` : ''}<div class="fd">${lbA(F, 'f', 'المصنع')}${chips('f', db.F, 'مصنع جديد')}</div><div class="fd">${lbA(F, multi ? '' : 't', S || multi ? 'نوع الخيط' : 'أي خام؟')}${chips('t', T, S || multi ? 'نوع جديد' : 'خيط جديد')}${S && tyOf(F.t)?.mu ? slipNo(F) : S ? keepK(F, kg).tno && keepK(F, kg).tno !== tyOf(F.t)?.no ? `<p class="sub" style="margin-top:8px">نمرته <bdi>${esc(F.tno)}</bdi>، ومحسوب على رصيد ${esc(tn(F.t))}.</p>` : '' : `<button class="lnk" data-a="multi">${multi ? 'رجّعه نوع خيط واحد' : 'الخام من كذا نوع خيط؟'}</button>`}</div>${S ? '' : F.to ? pickTo([...(db.Y.some(y => y.r === F.id) ? [] : [['', 'للمصبغة']]), ['sale', TO.sale], ['me', TO.me], ['oth', TO.oth]], F.to) : `<div class="fd">${lbA(F, 'dh', 'المصبغة')}${chips('dh', db.H, 'مصبغة جديدة')}</div>`}
${fig('kg', S ? 'وزن الخيط' : !F.to && (F.dw || F.dwo) ? 'وزن الخام من المصنع' : multi ? 'وزن الخام كله' : 'وزن الخام', 'كيلو', 1)}${multi && F.ts.length > 1 ? `<div class="g2">${F.ts.map(t => fig('p' + t, `<i class="dot" style="--c:${col(t)}"></i>منه ${esc(tn(t))}`, 'كيلو', 0, 0, SP.fill === t ? SP.parts.find(p => p.t === t).kg : 0)).join('')}</div>` : ''}${S || F.to ? '' : F.dw || F.dwo ? `${fig('dw', 'وزن الخام بالمصبغة', 'كيلو')}${kg && dw ? `<div class="fd"><span class="lb">${dwT(kg, dw)}. حساب المصنع على أنو وزن؟</span>${wChips(kg, dw, F.uw)}</div>` : ''}` : '<button class="lnk" data-a="dw">المصبغة وزنته غير هيك؟</button>'}${res}${hint}
${S ? `<div class="g2">${fig('doc', 'رقم الوصل', '', 0, 1)}${fig('n', 'عدد العلب', '', 0, 3)}</div>${rep}${F.id && !ui.me && !oldX(F) ? (x => joint(db, x.id) ? `<button class="lnk" data-a="unj" data-id="${x.id}">فك الدمج</button>` : mates(x).length ? `<button class="lnk" data-a="jn" data-id="${x.id}">ادمج مع وصل تاني</button>` : '')(db.M.find(m => m.id === F.id)) : ''}` : `<div class="g2">${fig('doc', 'رقم الإذن', '', 0, 1)}${fig('fd', 'رقم وصل المصنع', F.fd ? '' : 'اختياري', 0, 1)}${fig('mc', 'الماكينة', '', 0, 1)}${F.dh === HF ? hfField(F) : ''}</div>`}${dateField()}${noteField('ملاحظات')}` };
}
function settleForm() {
  const F = form, own = typesOf(db, F.f), id = F.id || Infinity, use = own.filter(t => !F.t || t.id === F.t);
  const L = use.map(t => { const b = before(db, F.f, t.id, F.d, id), w = F['w' + t.id], has = w !== undefined && w !== '', now = F.mode === 'zero' ? 0 : F.mode === 'fix' && has ? total(w) : b.bal; return { t, b, has, now, diff: r2(b.bal - now) }; });
  const act = F.mode === 'fix' ? L.filter(l => l.has) : L, down = act.filter(l => l.diff > 0), up = act.filter(l => l.diff < 0), sumd = r2(down.reduce((s, l) => s + l.diff, 0)), many = L.length > 1;
  F.L = act.map(l => ({ t: l.t.id, was: l.b.bal, ...(F.mode === 'fix' ? { w: l.now } : {}), ...(F.mode === 'mark' ? {} : { waste: l.diff > 0 && F.waste === 1 }) }));
  const opt = (m, b, s) => `<button class="opt" role="radio" data-a="mode" data-v="${m}" aria-checked="${F.mode === m}"><i></i><span><b>${b}</b><small>${s}</small></span></button>`;
  let q = '';
  if (F.mode === 'fix') q += L.map(l => fig('w' + l.t.id, `الوزن المتفق عليه${many ? '، ' + esc(l.t.n) : ''}`, 'كيلو', !many)).join('') + (many ? '<p class="sub" style="margin-top:8px">النوع اللي ما تغيّر اتركه فاضي.</p>' : '');
  if (F.mode !== 'mark' && sumd > 0) q += `<div class="fd qs"><span class="lb">في ${KG(sumd)} ${F.mode === 'zero' ? 'باقيين' : 'ناقصين'}. شو هنن؟</span><div class="two"><button class="chip" data-a="waste" data-v="1" aria-pressed="${F.waste === 1}">هالك</button><button class="chip" data-a="waste" data-v="0" aria-pressed="${F.waste === 0}">مو هالك</button></div>${F.waste === 0 ? '<p class="sub" style="margin-top:8px">متل غلط بالحساب، أو خيط رجّعه، أو انحسب عليه. ما بيدخل بنسبة الهالك.</p>' : ''}</div>`;
  const same = F.mode === 'fix' && act.length && act.every(l => !l.diff), ok = act.length && !same && (F.mode === 'mark' || !sumd || F.waste !== undefined);
  let res = '';
  if (same) res = '<p class="hint">هاد نفس الرصيد الموجود. بتكفيك علامة.</p>';
  else if (ok) res = `<div class="res">${act.map(l => { const o = [many ? `<b>${esc(l.t.n)}</b>: ` : ''], pc = l.b.raw > 0 ? l.diff / (l.b.raw + l.diff) * 100 : null;
    o.push(F.mode === 'mark' ? `الرصيد بيضل <b>${KG(l.now)}</b>` : `الرصيد بيصير <b>${KG(l.now)}</b>`);
    if (F.mode !== 'mark' && l.diff > 0 && F.waste === 1) o.push(`، <span class="lx">والهالك <b>${KG(l.diff)}</b>${pc != null ? ` (${P(pc)})` : ''}</span>`);
    if (l.diff < 0) o.push(`، <span class="gx">زاد ${KG(-l.diff)}</span>`); return `<div>${o.join('')}</div>`; }).join('')}</div>`;
  return { title: `${F.id ? 'تعديل ترصيد' : 'ترصيد مع'} ${esc(fn(F.f))}`, ok, save: F.id ? 'حفظ التعديل' : 'حفظ الترصيد',
    body: `${own.length > 1 && !F.id ? `<div class="chips" style="margin-top:6px"><button class="chip" data-a="st" data-v="0" aria-pressed="${!F.t}">الكل</button>${own.map(t => `<button class="chip" data-a="st" data-v="${t.id}" aria-pressed="${F.t === t.id}"><i class="dot" style="--c:${col(t.id)}"></i>${esc(t.n)}</button>`).join('')}</div>` : ''}
<div class="fd" style="margin-top:12px"><span class="lb" style="margin:0">الباقي بالحساب</span>${L.map(l => `<div class="ln" style="margin:0">${many ? `<span><i class="dot" style="--c:${col(l.t.id)}"></i>${esc(l.t.n)}</span>` : ''}<strong style="font-size:${many ? 20 : 30}px">${N(l.b.bal)}</strong> كيلو</div>`).join('')}</div>
<div role="radiogroup" aria-label="طريقة الترصيد" style="margin:12px -8px 0">${opt('mark', 'علامة بس', 'الرصيد مظبوط، ومنسجّل إنو ترصّدنا هون.')}${opt('fix', 'تظبيط الوزن', 'بتكتب الوزن اللي اتفقتو عليه، ومنكمّل منه.')}${opt('zero', 'تصفير', 'منسكّر الحساب ومنبلش موسم جديد من الصفر.')}</div>
${q}${res}${dateField()}<div class="fd"><label for="fnote">ملاحظة</label><input class="tx" id="fnote" maxlength="120" autocomplete="off" value="${esc(F.note || '')}"></div>` };
}

const noteField = (t = 'ملاحظة') => `<div class="fd"><label for="fnote">${t}</label><input class="tx" id="fnote" maxlength="120" autocomplete="off" value="${esc(form.note || '')}"></div>`;
function bookForm() {
  recall(form); const F = form, kg = total(F.kg), T = db.T.filter(t => !t.u), was = F.id && booking(db, db.K.find(k => k.id === F.id)), oth = F.p && F.t && !F.id && openOf(db, F.p, F.t);
  const wait = F.p && F.t && !F.id && !oth ? r2(db.M.filter(m => m.k === 'S' && m.p === F.p && m.t === F.t && !m.b && !m.x).reduce((s, m) => s + m.kg, 0)) : 0;
  const same = was && was.k.t === F.t, dr = same ? r2(was.drawn - was.back) : wait;
  let res = kg && F.p && F.t ? was?.k.close && same ? `<div class="res">فرق التصفية بيصير <b>${diffTxt(r2(dr - kg))}</b></div>` : dr ? `<div class="res">${was ? 'سحبت منه' : 'في وصولات ناطرة بلا تثبيت، بتنزل منه:'} ${KG(dr)}، و${dr > kg ? 'الزيادة' : 'الباقي'} <b>${KG(Math.abs(r2(kg - dr)))}</b></div>` : '' : '';
  if (oth) res += `<p class="hint">في تثبيت مفتوح لنفس الخيط، باقي منه ${KG(booking(db, oth).left)}. السحب بيضل عليه لحد ما تصفّيه، وبعدها على هاد.</p>`;
  return { title: F.id ? 'تعديل تثبيت' : 'تثبيت جديد', ok: F.p && F.t && kg > 0, save: F.id ? 'حفظ التعديل' : 'حفظ التثبيت',
    body: `${F.id ? `<p class="lead" style="margin-top:6px">${esc(pn(F.p))}</p>` : `<div class="fd" style="margin-top:6px"><span class="lb">المصدر</span>${chips('p', db.P, 'مصدر جديد')}</div>`}<div class="fd">${lbA(F, 't', 'نوع الخيط')}${chips('t', T, 'نوع جديد')}</div>${fig('kg', 'الكمية اللي ثبّتها', 'كيلو', 1)}${res}${dateField()}${noteField('ملاحظات')}` };
}
function closeForm() {
  const F = form, b = booking(db, db.K.find(k => k.id === F.id)), d = b.diff;
  return { title: `${b.k.close ? 'تعديل تصفية' : 'تصفية'} مع ${esc(pn(b.k.p))}`, ok: true, save: b.k.close ? 'حفظ التعديل' : 'صفّي التثبيت', del: b.k.close ? 'رجّعه مفتوح' : '',
    body: `<div class="eq" style="margin-top:8px"><dl><div><dt>التثبيت، ${esc(tn(b.k.t))}</dt><dd>${N(b.k.kg)}</dd></div><div><dt>سحبت، ${cnt(b.slips.length)}</dt><dd>${N(b.drawn)}</dd></div>${b.back ? `<div><dt>خيط رجع له</dt><dd><bdi>−${num(b.back)}</bdi></dd></div>` : ''}<div class="tot"><dt>فرق التصفية</dt><dd>${diffTxt(d)}</dd></div></dl></div>
<div class="res">الباقي بيصير <b>0</b>، والتثبيت بيتسكّر.</div><p class="sub" style="margin-top:10px">الفرق بينكتب عند المصدر بس، وما بيغيّر رصيد أي مصنع.</p>${dateField()}${noteField('ملاحظات')}` };
}
function openForm() {
  const m = db.M.find(m => m.id === form.id);
  return { title: `رصيد البداية، ${esc(fn(m.f))}`, ok: total(form.kg) > 0, save: 'حفظ التعديل', body: `<p class="sub" style="margin-top:6px">${esc(tn(m.t))}${m.st ? `، من ${esc(m.st)}` : ''}. ${m.kg < 0 ? 'رصيده كان ناقص' : 'خيط كان عنده'} قبل أول حركة محسوبة هون.</p>${fig('kg', m.kg < 0 ? 'ناقص بـ' : 'الوزن', 'كيلو', 1)}${noteField('ملاحظات')}` };
}

/* ---------- لوحة الأرقام ---------- */
function openPad(k, code) {
  const was = pk; edOff(); if (!was) layer(() => { edOff(); pk = null; pad.hidden = true; if (form?.kind === 'find') { form = null; veil.hidden = true; veil.className = ''; return; } if (form?.kind === 'cfg') setLim(); sheet(); });
  pk = { k, code }; toast.hidden = true; pad.hidden = false; drawPad(); sheet();
  const b = sh.querySelector(`[data-a=fig][data-k="${k}"]`), box = sh.querySelector('.shb');
  if (b) { const r = b.getBoundingClientRect(), lim = innerHeight - pad.offsetHeight; if (r.bottom > lim - 12) box.scrollTop += r.bottom - lim + 16; else if (r.top < box.getBoundingClientRect().top + 24) box.scrollTop -= box.getBoundingClientRect().top + 30 - r.top; }
}
const figs = () => [...sh.querySelectorAll('[data-a=fig]:not([data-skip])')].map(b => ({ k: b.dataset.k, code: +b.dataset.code || 0 }));
function drawPad() {
  const s = form[pk.k] || '', c = pk.code, w = isW(c), l = figs(), at = l.findIndex(x => x.k === pk.k), last = at < 0 || at >= l.length - 1, lb = $('l_' + pk.k)?.textContent || (form.kind === 'find' ? 'لون أو رقم إذن أو حافظة' : '');
  const NM = { del: 'امسح', '+': 'زائد', '-': 'ناقص', '*': 'ضرب', '/': w ? 'تقسيم' : 'خط مايل' }, B = (x, c = '', t = x) => `<button class="${c}" data-a="key" data-v="${x}" aria-label="${NM[x] || t}">${t}</button>`;
  /* نفس ترتيب حاسبة السكنر بالزبط: مسكة، وسطر الأوزان (كل رقم بينكبس وبيتعدّل)، وسطر المجموع ومعه لصق والسهم، وسطر العمليات وأوله C. الارتفاع ثابت بجمع أو بلا جمع */
  const sm = pk.nt ? `<span class="pnt" role="status">${pk.nt}</span>` : pk.un ? `<button class="pun" data-a="unclr">رجّع <bdi>${pk.un.t}</bdi></button>` : w && /[+\-*/]/.test(s) ? s.split(/([+\-*/])/).map((x, i, a) => i % 2 ? `<span><i>${OPS[x]}</i>${a[i + 1] ? '' : '</span>'}` : x ? `<button data-a="edf" data-i="${i}" class="${pk.ed === i ? 'on' : ''}" aria-pressed="${pk.ed === i}" aria-label="عدّل ${num(+x)}"><bdi>${pk.ed === i && /\.$|\.\d*0$/.test(x) ? x : num(+x)}</bdi></button>${i ? '</span>' : ''}` : '').join('') : '', ln = `<strong${s ? '' : ' class="z"'}><bdi>${!w ? esc(s) || '0' : !s ? '0' : /[+\-*/]/.test(s) || !/\.0*$|\.\d*0$/.test(s) ? num(total(s)) : s}</bdi></strong>${w ? '<small>كيلو</small>' : ''}${c === 2 && total(s) !== whole(total(s)) ? `<small class="cn">بينحسب <bdi>${num(whole(total(s)))}</bdi></small>` : ''}`;
  const ps = !pk.abc && window.SLIP?.pasteOn(), hit = pk.k === 'nc' && !pk.abc ? colFound(1) : '', sg = [pk.k, c, last, !!pk.abc, !!ps, pad.hidden].join();
  // نفس الأزرار بتضل مكانها بين كبسة وكبسة، وبيتغيّر السطر بس: هيك ما بتضيع كبسة على زر انرسم من جديد
  if (pad.sg === sg && pad.firstChild) { if (!pk.abc) { $('pln').innerHTML = ln; figRow(sm); $('phits').innerHTML = hit; } return; }
  pad.sg = sg; pad.setAttribute('aria-label', `لوحة الأرقام، ${lb}`);
  const head = `<div class="ph"><i class="grab" aria-hidden="true"></i><div id="pfs"></div><div class="prw"><div id="pln">${pk.abc ? '' : ln}</div>${ps ? '<button class="pst" data-a="paste">لصق</button>' : ''}<button class="pdn" data-a="padx" aria-label="سكّر لوحة الأرقام"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg></button></div><i class="pfl" aria-hidden="true"></i></div>`;
  if (pk.abc) { pad.innerHTML = head + `<div class="newrow" style="margin:4px 4px 8px"><input class="tx" id="abc" maxlength="20" autocomplete="off" aria-label="${lb}" value="${esc(s)}"><button class="btn p" data-a="next">تم</button></div><button class="lnk" style="margin:0 8px" data-a="abc">رجوع للأرقام</button>`; return; }
  const del = k => B('del', 'o ' + k, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/></svg>'), C = '<button class="c" data-a="key" data-v="clr" aria-label="امسح الرقم كله">C</button>', go = `<button class="go" data-a="next">${last ? 'تم' : 'التالي'}</button>`, d = a => a.map(x => B(x)).join(''), z = B(0, 'z');
  pad.innerHTML = head + `<div class="chips ph2" id="phits">${hit}</div><div class="pk ${w ? '' : 'n' + (c === 1 || c === 5 ? ' n3' : '')}">${w ? `${C}${B('/', 'o s', '÷')}${B('*', 'o s', '×')}${B('-', 'o s', '−')}${del('s')}${d([7, 8, 9])}${B('+', 'o t')}${d([4, 5, 6])}${d([1, 2, 3])}${go}${B('.')}${z}`
    : `${C}${c === 1 ? '<button class="ab" data-a="abc">أ ب ت</button>' : c === 5 ? B('/', 'o s') : ''}${del('s')}${d([7, 8, 9])}${go}${d([4, 5, 6])}${d([1, 2, 3])}${z}`}</div>`; figRow(sm);
}
const figRow = h => { const f = $('pfs'); if (f.h !== h) { f.h = f.innerHTML = h; const o = f.querySelector('.on'); f.scrollLeft = o ? o.offsetLeft - f.clientWidth / 2 : 1e5; f.classList.toggle('ov', f.scrollWidth > f.clientWidth + 1); } };
// خلص تعديل رقم من أرقام الجمع: الرقم اللي انمسح (0) بينحذف هو وإشارته
function edOff() { if (!form || pk?.ed == null) return 0; const a = (form[pk.k] || '').split(/([+\-*/])/), i = pk.ed; delete pk.ed; delete pk.fr; if (!+a[i]) { if (i) a.splice(i - 1, 2); else if (a[1] === '+') a.splice(0, 2); } else a[i] = a[i].replace(/\.$/, ''); const m = form[pk.k].split(/[+\-*/]/).length * 2 - 1; form[pk.k] = a.join(''); return m - a.length; }
/* الكبسة بتنحسب أول ما ينزل الإصبع، فالكبس السريع بإصبعين ما بيضيّع ولا بيكرر. والفراغ بين زرّين بيروح لأقرب زر.
   click بعدها بينترك، إلا من الكيبورد وقارئ الشاشة (detail 0) */
let pgo = null, psw = null;
const padKey = e => { const b = e.target.closest('button'); if (b) return b; const g = e.target.closest('.pk'); if (!g) return null; let h = null, m = 15; for (const x of g.children) { const r = x.getBoundingClientRect(), D = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (D < m) { m = D; h = x; } } return h; };
pad.addEventListener('pointerdown', e => {
  pad.sk = 0; if (!pk || (e.pointerType === 'mouse' && e.button)) return; const b = padKey(e);
  if (e.target.closest('.ph') && !pk.abc) { psw = { id: e.pointerId, x: e.clientX, y: e.clientY, b }; return; }
  if (b?.dataset.a === 'key') { key(b.dataset.v); b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 90); } else if (b?.classList.contains('go')) pgo = { id: e.pointerId, b };
});
/* الراس: سحب لليمين بيمسح الرقم كله، وسحب لتحت بيسكّر. الاتجاه بيتحدد بأول السحب وما بيتغيّر لآخره، فالواحد ما بيعمل شغل التاني. والكبسة ما بتعمل لا هاد ولا هاد */
addEventListener('pointermove', e => {
  if (psw?.id !== e.pointerId) return; const q = psw, x = e.clientX - q.x, y = e.clientY - q.y, f = pad.querySelector('.pfl');
  if (!q.ax && Math.hypot(x, y) > 10) q.ax = x > 0 && x > Math.abs(y) * 1.4 ? 'x' : y > 0 && y > Math.abs(x) ? 'y' : 'no';
  if (q.ax === 'x' && f) { const on = x > 8 && x > Math.abs(y); f.style.opacity = on ? Math.min(.5, x / 160) : 0; f.style.width = on ? `${Math.min(100, x / 1.2)}%` : 0; } else if (q.ax === 'y') { pad.style.transition = 'none'; pad.style.translate = `0 ${Math.max(0, y)}px`; }
});
// وبلا هالسطر المتصفح بيحسب السحبة السريعة «قذفة»، وأول كبسة بعدها بتضيع
pad.addEventListener('touchmove', e => { if (psw && psw.ax !== 'no' && e.cancelable && !(e.target.closest('.ov') && psw.ax !== 'y')) e.preventDefault(); }, { passive: false });
const pup = e => {
  if (psw?.id === e.pointerId) {
    const q = psw, x = e.clientX - q.x, y = e.clientY - q.y, f = pad.querySelector('.pfl'), up = e.type === 'pointerup' && pk; psw = null; if (f) f.style.opacity = f.style.width = ''; if (q.ax) pad.sk = 1;
    if (q.ax === 'y') { pad.style.transition = ''; void pad.offsetHeight; pad.style.translate = ''; if (up && y >= 48 && y > Math.abs(x)) shutPad(); }
    else if (up && q.ax === 'x' && x >= 56 && x > Math.abs(y) * 1.6) clr();
    else if (up && !q.ax) { let h = null, m = 12; for (const b of pad.querySelectorAll('#pfs button')) { const r = b.getBoundingClientRect(), D = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (D < m && !(D && q.b)) { m = D; h = b; } } if (h) { pad.sk = 1; act[h.dataset.a](h); } } // الأرقام صغيرة بالعين، ومساحة كبستها أوسع
  }
  if (pgo?.id === e.pointerId) { const q = pgo; pgo = null; if (e.type === 'pointerup' && pk && q.b.isConnected) { const r = q.b.getBoundingClientRect(); if (e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14) next(); } }
};
addEventListener('pointerup', pup); addEventListener('pointercancel', pup);
// مسح الرقم كله: وميض أحمر على الراس وعلى الخانة، و«رجّع» كم ثانية
let unT = 0; function clr() {
  const s = form[pk.k] || '', c = pk.code; if (s) { pk.un = { s, t: isW(c) ? num(val(pk.k, c)) : esc(s) }; clearTimeout(unT); const me = pk; unT = setTimeout(() => { if (pk === me && pk.un) { delete pk.un; drawPad(); } }, 4000); } pk.nt = ''; delete pk.ed; form[pk.k] = ''; drawPad(); sheet();
  for (const e of [pad.querySelector('.ph'), sh.querySelector(`[data-a=fig][data-k="${pk.k}"]`), form.kind === 'find' && $('fbox')]) if (e) { e.classList.remove('rfl'); void e.offsetWidth; e.classList.add('rfl'); setTimeout(() => e.classList.remove('rfl'), 450); }
}
function key(x) {
  if (x === 'clr') return clr(); delete pk.un; pk.nt = '';
  if (pk.ed != null && '+-*/'.includes(x)) edOff();
  if (pk.ed != null) { // الرقم المختار بس: أول كبسة بتكتب بداله، والمسح بياكل آخر خانة منه
    const a = form[pk.k].split(/([+\-*/])/); let c = pk.fr && x !== 'del' ? '' : a[pk.ed]; pk.fr = 0;
    if (x === 'del') c = c.slice(0, -1); else if (x === '.') { if (!c.includes('.')) c = (c || '0') + '.'; } else if (c.replace('.', '').length < 7 && !/\.\d\d$/.test(c)) c = c === '0' ? x : c + x;
    a[pk.ed] = c || '0'; form[pk.k] = a.join(''); drawPad(); sheet(); return;
  }
  let s = form[pk.k] || ''; const w = isW(pk.code), c = s.split(/[+\-*/]/).pop(), op = /[+\-*/]$/;
  if (x === 'del') s = s.slice(0, -1);
  else if ('+-*/'.includes(x)) { if (!w) { if (pk.code === 5 && x === '/' && s && !s.includes('/')) s += '/'; } else if (op.test(s)) s = s.slice(0, -1) + x; else if (c && +c && s.length < 160) s += x; }
  else if (x === '.') { if (w && !c.includes('.')) s += c ? '.' : '0.'; }
  else if (w ? c.replace('.', '').length < 7 && !/\.\d\d$/.test(c) : s.length < 10) s = w && c === '0' ? s.slice(0, -1) + x : s + x;
  form[pk.k] = s; drawPad(); sheet();
}
// رقم منسوخ: اللي مو رقم بيتقال عنه، وما بيغيّر شي. بعد + بينضاف
function paste(t) {
  if (!pk || pk.abc) return; delete pk.un; const x = SLIP.clean(t, pk.code), s = form[pk.k] || ''; if (x === null) pk.nt = String(t).trim() ? 'المنسوخ مو رقم واحد، وما تغيّر شي' : 'ما في شي منسوخ'; else { pk.nt = ''; if (pk.ed != null) { const a = s.split(/([+\-*/])/); a[pk.ed] = x; form[pk.k] = a.join(''); pk.fr = 1; } else form[pk.k] = isW(pk.code) && /[+\-*/]$/.test(s) ? s + x : x; }
  drawPad(); sheet();
}
const clip = () => { const p = pk; navigator.clipboard.readText().then(t => { if (pk === p) paste(t); }, () => { if (pk !== p) return; pk.nt = 'المتصفح مانع اللصق. اسمحله من إعدادات الصفحة'; drawPad(); }); };
const shutPad = () => closeTo(form?.kind === 'find' ? 0 : 1); // لوحة البحث لحالها، والباقي فوق شباك
function next() { const l = figs(), n = l[l.findIndex(x => x.k === pk.k) + 1]; if (n) openPad(n.k, n.code); else shutPad(); }

const oldX = F => { const o = F.id && F.k === 'S' && db.M.find(m => m.id === F.id); return !!(o && o.x && o.p === F.p && o.t === F.t); };
/* ---------- الحفظ (بالصفحة المفتوحة بس) ---------- */
const snap = () => JSON.stringify(db);
// النمرة اللي بتنكتب بالإكسل لهالوصل. tno بتنحفظ بس إذا غير نمرة الخيط الأصلية، والوصل القديم بيضل بنمرته
function setNo(F, prv) { const t = tyOf(F.t), o = xno(t), n = t.mu ? F.tno : prv?.t === F.t ? prv.tno : t.no; return { tno: n && (n !== o || (prv?.t === F.t && prv.tno === n)) ? n : undefined }; }
// الحسبة متل ما انكتبت (104.4+89.3): بتنحفظ جنب الوزن، لأنه بالإكسل بيكتبها حسبة. والتعديل اللي ما غيّر الوزن بيخليها
const asSum = (k, s, v, ok, ov) => { s = String(s || '').replace(/[-+*/]$/, ''); return /[-+*/]/.test(s) ? { [k]: s } : ok && ov === v ? { [k]: ok } : {}; };
function say(t, old) { undo = old || null; if (old) LN?.rec(db); toast.innerHTML = `<span>${t}</span>${old ? '<button data-a="undo">تراجع</button>' : ''}`; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => toast.hidden = true, 6000); }
function save(b) {
  const more = b?.dataset?.v === 'more';
  if (form.kind === 'shape') return saveShape();
  if (form.kind === 'frac') return zero(); if (form.kind === 'team') return saveTeam(); if (['xy', 'dy'].includes(form.kind)) return saveRare();
  if (form.kind === 'name') return saveName(); if (form.kind === 'arr') return saveArr(); if (form.kind === 'frc') return saveFrc(); if (form.kind === 'turn') return saveTurn();
  if (form.kind === 'open') { const o = snap(); { const m = db.M.find(m => m.id === form.id); m.kg = m.kg < 0 ? -total(form.kg) : total(form.kg); if ((form.note || '').trim()) m.note = form.note.trim(); else delete m.note; } closeTo(0); draw(); return say('انحفظ التعديل', o); }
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
  else if (isBuy(F)) { m = { id, k: 'R', f: 0, t: 0, buy: F.buy.trim().replace(/\s+/g, ' '), dh: F.dh, d: F.d, kg: total(F.kg), doc: F.doc || '', n: 0, ...(total(F.dw) ? { dw: total(F.dw) } : {}), ...(F.hf && F.dh === HF ? { hf: F.hf } : {}), ...(F.z ? { z: 1 } : {}), ...((F.note || '').trim() ? { note: F.note.trim() } : {}) }; t = F.id ? 'انحفظ التعديل' : `انحفظ: ${KG(m.kg)} خام مشترى من ${esc(m.buy)}`; }
  else { const mp = F.k === 'R' && F.multi; m = { id, k: F.k, f: F.f, ...(mp ? { parts: F.SP.parts } : { t: F.t }), d: F.d, kg: total(F.kg), doc: F.doc || '', n: +F.n || 0, ...keepK(F, total(F.kg)), ...(F.k === 'S' && F.b ? { b: F.b } : {}), ...(oldX(F) ? { x: 1 } : {}), ...(F.k === 'R' && F.fb && (unk(F.t) || F.g === F.t) ? { fb: F.fb } : {}), ...(F.k === 'R' && F.g && F.g === F.t ? { g: F.g } : {}), ...((F.note || '').trim() ? { note: F.note.trim() } : {}), ...(F.st ? { st: F.st } : {}), ...(F.k === 'R' && F.to ? { to: F.to, ...(F.to === 'sale' ? { who: F.who.trim() } : F.to === 'oth' ? { why: F.why.trim() } : {}) } : {}), ...(F.k === 'R' ? { ...(F.dh && !F.to ? { dh: F.dh } : {}), ...(!F.to && total(F.dw) ? { dw: total(F.dw), ...(F.uw ? { uw: 1 } : {}) } : {}), ...(F.z ? { z: 1 } : {}), ...(F.mc ? { mc: F.mc } : {}), ...(F.hf && F.dh === HF ? { hf: F.hf } : {}) } : {}), ...(F.k === 'S' && F.p ? { p: F.p } : {}) }; t = F.id ? 'انحفظ التعديل' : F.k === 'S' ? `انحفظ: ${KG(m.kg)} خيط لـ ${esc(fn(m.f))}` : `انحفظ: ${KG(m.kg)} خام من ${esc(fn(m.f))}`; }
  const prv = F.id && db.M.find(x => x.id === id); if (F.kind !== 'settle') Object.assign(m, m.k === 'S' ? setNo(F, prv) : {}, asSum('kx', F.kg, m.kg, prv?.kx, prv?.kg), m.dw ? asSum('dx', F.dw, m.dw, prv?.dx, prv?.dw) : {}); if (m.tno === undefined) delete m.tno; if (m.k === 'R' && !m.buy && F.fd) m.fd = F.fd; if (m.k === 'R' && F.w && !m.parts && db.W.some(w => w.id === F.w)) m.w = F.w; sign(m, prv);
  db.M = db.M.filter(x => x.id !== id).concat(m); if (F.k !== 'S' && F.kind !== 'settle') { m.n = 0; }
  link(db); if (m.k === 'R') { const y = db.Y.find(y => y.r === m.id); if (y && prv?.doc && prv.doc !== m.doc) for (const c of y.c) if (c.m === prv.doc) c.m = m.doc; if (y && m.dh) y.dh = m.dh; if (['diff', 'auto'].includes(y?.rest) && prv && dyeKg(prv) !== dyeKg(m)) { delete y.rest; const G = joint(db, m.id); if (G?.j.s) delete G.j.rest; } } // الوزن تغيّر: منرجع نسأل عن الفرق
  if (F.ph) window.SLIP?.drop();
  if (more) { form = shapeOf(m.id); sheet(); draw(); return say(t, old); }
  closeTo(0); draw(); say(t, old);
}
function edit(id) {
  const m = db.M.find(m => m.id === id), dw = m.dw ? { dw: String(m.dw) } : {};
  if (m.parts) { const f = { ...m, ...dw, kind: 'move', id, k: 'R', f: m.f, t: 0, d: m.d, kg: String(m.kg), doc: m.doc, n: '', multi: true, ts: m.parts.map(p => p.t) }; m.parts.forEach(p => f['p' + p.t] = String(p.kg)); return openSheet(f); }
  if (m.k === 'Y' || m.k === 'D') return openSheet({ ...m, kind: m.k === 'Y' ? 'xy' : 'dy', kg: String(m.kg), n: m.n ? String(m.n) : '' });
  if (m.k === 'O') return openSheet({ kind: 'open', id, kg: String(Math.abs(m.kg)), note: m.note || '' });
  if (m.k !== 'T') return openSheet({ ...m, ...dw, kind: 'move', kg: m.kg ? String(m.kg) : '', n: m.n ? String(m.n) : '' });
  const f = { kind: 'settle', id, f: m.f, d: m.d, mode: m.mode, note: m.note, t: m.lines.length === 1 ? m.lines[0].t : 0 };
  m.lines.forEach(l => { if (l.w !== undefined) f['w' + l.t] = String(l.w); });
  if (m.mode !== 'mark') { const d = m.lines.filter(l => acc(m.f, l.t).settle[id].diff > 0); if (d.length) f.waste = d.some(l => l.waste) ? 1 : 0; }
  openSheet(f);
}
function saveNew() {
  const key = form.add || 'c', n = ($('newname').value + (key === 't' || key === 'c' ? ' ' + (form.nc || '') : '')).trim().replace(/\s+/g, ' '), l = key === 'f' ? db.F : key === 'p' ? db.P : key === 'dh' ? db.H : db.T; if (key === 'c') return act.pickc({ dataset: { v: n } }); if (!n) return ['t', 'c'].includes(key) ? 0 : $('newname').focus(); if (key === 't' && /^\/|\/$/.test(form.nc || '')) return;
  const same = exact(l, n);
  const use = i => { if (key === 't' && form.multi) { if (!form.ts.includes(i)) form.ts.push(i); } else { form[key] = i; (form.h ||= {})[key] = 1; remember(key, i); } };
  if (same) { if (same.del) { delete same.del; use(same.id); form.add = form.nn = ''; sheet(); draw(); return say(`${esc(same.n)} رجع للقائمة`); } use(same.id); form.add = form.nn = ''; sheet(); return say(`${esc(same.n)} موجود من قبل، واخترته إلك`); }
  const x = { id: LN ? db.next++ : Math.max(0, ...l.map(x => x.id)) + 1, ...mk(key, n) }; l.push(x); if (names[key]) { mem[names[key]].push(n); keep(); } use(x.id); form.add = form.nn = ''; sheet(); draw();
}

// اختيار الفترة: k محلّها، وd حرف خاناتها
const pickR = (k, d, b) => { ui[k] = b.dataset.v; if (ui[k] === 'r' && !ui[d + 2]) { ui[d + 2] = ago(0); ui[d + 1] = ago(30); } draw(); };
const act = {
  go: b => go(b.dataset.v), back: b => back(b.dataset.v), fac: b => go('f', +b.dataset.f), ht: b => { ui.ht = ui.ht === +b.dataset.t ? 0 : +b.dataset.t; draw(); }, ft: b => { ui.t = +b.dataset.t; draw(); }, wt: b => { ui.wt = +b.dataset.t; draw(); },
  tab: b => { ui.tab = b.dataset.v; draw(); }, all: () => { ui.all = true; draw(); }, old: () => flip('old', () => ui.old = !ui.old), edit: b => edit(+b.dataset.id),
  new: b => openSheet(b.dataset.k === 'Y' ? newRare('Y') : newMove(b.dataset.k || (ui.view === 'dye' || ui.view === 'p' ? 'shape' : 'S'))),
perm: b => { tap = b.getBoundingClientRect(); go('p', +b.dataset.id); }, tb: b => { ui.dt = b.dataset.v; if (ui.view !== 'dye') { ui.dh = 0; go('dye'); } else { dir = 't'; draw(); } }, hd: b => { ui.dh = ui.dh === +b.dataset.v ? 0 : +b.dataset.v; dir = 't'; draw(); }, who: () => { ui.me = 0; undo = null; toast.hidden = true; draw(); }, as: b => { const id = form.u[+b.dataset.i].id; putTeam(); closeTo(0); ui.me = id; undo = null; toast.hidden = true; draw(true); }, look: b => { setLook(b.dataset.v); sheet(); }, cfg: () => openSheet({ kind: 'cfg', lim: String(db.lim || 1) }),
  cz: b => { const h = +b.dataset.v, z = form.zs ||= {}; if (z[h]) { db.Z = db.Z.filter(x => x.id !== z[h]); delete z[h]; } else z[h] = zeroAt(h).id; sheet(); draw(); },
  rare: b => { if (b.dataset.id) return openSheet({ kind: 'rare', r: +b.dataset.id }); form = { kind: 'rare', r: 0 }; sheet(); sh.querySelector('.shb').scrollTop = 0; }, rk: b => { form = newRare(b.dataset.v, form.r); sheet(); sh.querySelector('.shb').scrollTop = 0; },
  set: b => { const v = b.dataset.v; form[b.dataset.k] = /^-?\d+$/.test(v) ? +v : v; if (b.dataset.k === 'f') form.t = 0; if (b.dataset.k === 'bt') { delete form.w; if (form.h) form.h.t = 0; if (form.au) form.t = form.au.t || 0; } sheet(); }, fixb: b => { const o = snap(); db.M.find(m => m.id === +b.dataset.id).back = ago(0); draw(); say('وصل من التصليح، ورجع للجاهز', o); },
  names: () => openSheet({ kind: 'names', k: 't', ask: null }), nk: b => { Object.assign(form, { k: b.dataset.v, q: '', ask: null }); sheet(); }, nask: b => { const v = b.dataset.v; form = { ...(form.kind === 'names' ? form : { kind: 'names', k: 't' }), ...(b.dataset.k ? { k: b.dataset.k } : {}) }; form.ask = v === undefined ? null : form.k === 'c' ? v : +v; sheet(); sh.querySelector('.shb').scrollTop = 0; }, ndel: nameDel,
  nres: b => { const o = snap(), v = b.dataset.v; if (form.k === 'c') db.CX = db.CX.filter(n => n !== v); else delete NK[form.k][1]().find(x => x.id === +v).del; sheet(); draw(); say('رجع الاسم', o); },
  stmt: b => { const f = +b.dataset.f || 0, t = +b.dataset.t || 0, g = () => { ui.bf = f; ui.bt = t; ui.all = false; if (ui.view === 'bayan') draw(true); else go('bayan'); }; form ? closeThen(g) : g(); }, bsel: b => { ui[b.dataset.k] = +b.dataset.v; ui.all = false; draw(); }, sg: b => { ui.sa = false; pickR('sg', 's', b); }, sa: () => { ui.sa = true; draw(); }, rg: b => { ui.rg = b.dataset.v; ui.all = false; if (ui.rg === 'r' && !ui.d2) { ui.d2 = ago(0); ui.d1 = ago(30); } draw(); },
  team: () => LN ? (openSheet({ kind: 'phones' }), LN.phones(form, sheet)) : openSheet({ kind: 'team', u: clone(db.U.filter(u => !u.x)) }), uw: b => { form.u[+b.dataset.i].w = +b.dataset.v; sheet(); }, udel: b => { form.u.splice(+b.dataset.v, 1); sheet(); }, uadd: () => { const id = Math.max(...db.U.concat(form.u).map(u => u.id)) + 1; form.u.push({ id, n: `أخ ${id}`, w: 0 }); sheet(); },
  xl: () => { if (form) { form = { kind: 'xl' }; sheet(); } else openSheet({ kind: 'xl' }); }, link: () => closeThen(() => window.LINK.setup()), phs: b => LN.phones(form, sheet, b.dataset),
  shape: b => openSheet(shapeOf(+b.dataset.id)), medit: b => { const id = +b.dataset.id; form ? closeThen(() => edit(id)) : edit(id); }, dw: b => { if (form?.kind === 'jv') { const id = +b.dataset.id; return closeThen(() => { edit(id); form.dwo = 1; sheet(); openPad('dw', 0); }); } if (b.dataset.id) edit(+b.dataset.id); form.dwo = 1; sheet(); openPad('dw', 0); },
  twow: b => {
    const v = +b.dataset.v; if (!b.dataset.id) { form.uw = v; return sheet(); }
    const m = db.M.find(m => m.id === +b.dataset.id); if (+!!m.uw === v) return; const o = snap(); delete m.yk; if (v) m.uw = 1; else delete m.uw; draw();
    say(`حساب ${esc(fn(m.f))} صار على وزن ${v ? 'المصبغة' : 'المصنع'}: ${KG(accKg(m))}${m.parts || unk(m.t) ? '' : `. الباقي عنده ${KG(acc(m.f, m.t).bal)}`}`, o);
  }, frac: b => openSheet({ kind: 'frac', dh: +b.dataset.v }),
  rkv: b => go('k', +b.dataset.v), ha: () => flip('ha', () => ui.ha = !ui.ha), xgo: b => { const m = db.M.find(m => m.id === +b.dataset.id); if (m?.k === 'R' && isPermit(m)) go('p', m.id); else if (m) edit(m.id); },
  arr: b => { const { c } = colOf(+b.dataset.c), x = c.r.find(r => String(r.id) === b.dataset.id); openSheet({ kind: 'arr', c: c.id, id: x.id, a: String((x.off ? x.o.a : x.a) || ''), k: String((x.off ? x.o.k : x.k) || ''), n: String((x.off ? x.o.n : x.n) || ''), d: x.d || ago(0), note: x.note || '' }); },
  arrn: b => openSheet({ kind: 'arr', c: +b.dataset.c, id: 0, a: '', k: '', n: '', d: ago(0), note: '' }),
  cnt: b => { const o = snap(), { c } = colOf(+b.dataset.c); if (c.cl) delete c.cl; else c.cl = 1; draw(); say(c.cl ? `${esc(c.n)} صار محسوب بالهالك` : `${esc(c.n)} رجع مو محسوب`, o); },
  turn: b => { const { c } = colOf(+b.dataset.c); openSheet({ kind: 'turn', c: c.id, how: 'all', kg: '', n: blacks(c.n)[0] || '', b: [] }); }, tbth: b => { const F = form, i = +b.dataset.v, l = F.b.includes(i) ? F.b.filter(x => x !== i) : [...F.b, i].sort((a, b) => a - b); F.b = l; const { c, max, L } = turnS(); F.kg = l.length === 1 ? String(Math.min(max, movK(c, L, l))) : ''; if (pk && l.length === 1) return openPad('kg', 2); if (pk) return closeTo(1); sheet(); }, thow: b => { form.how = b.dataset.v; form.kg = ''; form.b = []; if (form.how === 'part' && !turnS().J) openPad('kg', 2); else sheet(); }, tcol: b => { form.n = b.dataset.v; sheet(); }, unturn: b => unturn(+b.dataset.v),
  frc: b => { const o = snap(), { c } = colOf(+b.dataset.c), was = c.fr; if (!was) return openSheet({ kind: 'frc', c: c.id, max: +b.dataset.v, kg: String(+b.dataset.v) }); delete c.fr; draw(); say(`رجع ${KG(was)} للون`, o); },
  skp: b => { const o = snap(), m = db.M.find(m => m.id === +b.dataset.id); if (m.skip) { delete m.skip; m.sk = 1; } else { m.skip = 1; delete m.sk; } const g = () => { draw(); say(`${m.skip ? 'رجعت مو محسوبة' : 'صارت محسوبة'}. الباقي عند ${esc(fn(m.f))} ${KG(sum(accs(m.f)).bal)}`, o); }; form ? closeThen(g) : g(); }, codes: () => { LN.codesNow(sheet); },
  pr: b => { form = form.kind === 'dy' ? { ...form, r: +b.dataset.id, c: dc1(form.v, +b.dataset.id) } : shapeOf(+b.dataset.id); sheet(); sh.querySelector('.shb').scrollTop = 0; },
  pickc: b => { const n = b.dataset.v.trim().replace(/\s+/g, ' '), F = form, k = (m => db.C.find(x => plain(x) === plain(m)) || m)(asC(n)), X = !PM(F.r).m.J && F.cs.find(x => !x.nc && sameC(x.n, k)); if (X) { const q = 'k' + X.u; if (F[q] && !/[-+*/]$/.test(F[q])) F[q] += '+'; F.add = F.nn = F.nc = ''; (F.bo ||= {})[X.u] = 1; sheet(); return openPad(q, 2); } const u = ++F.u; F.cs.push({ u, id: 0, n: k, r: [] }); F['m' + u] = (m => m.J ? jdoc(m) : m.doc || '')(PM(F.r).m); F.add = F.nn = F.nc = ''; sheet(); openPad('k' + u, 2); },
  bth: b => { if (b.dataset.u) { const o = form.bo ||= {}; return flip('bo' + b.dataset.u, () => o[b.dataset.u] = o[b.dataset.u] ? 0 : 1, sheet); } flip('bt' + b.dataset.id, () => ui.bt = ui.bt === +b.dataset.id ? 0 : +b.dataset.id); }, allf: () => { form.of = 0; sheet(); }, dropc: b => { form.cs = form.cs.filter(x => x.u !== +b.dataset.v); sheet(); },
  rest: b => { if (!b.dataset.id) { form.rest = b.dataset.v; return sheet(); } const o = snap(), id = +b.dataset.id, G = joint(db, id); if (G?.j.s) G.j.rest = b.dataset.v; else db.Y.find(y => y.r === id).rest = b.dataset.v; draw(); say(b.dataset.v === 'left' ? 'ضل باقي بلا لون على الإذن' : b.dataset.v === 'frac' ? 'نزل برصيد الكسور' : 'انحسب فرق وزن', o); },
  zero: () => { form.zd = zeroAt(form.dh).id; sheet(); draw(); }, unzero: () => { db.Z = db.Z.filter(z => z.id !== form.zd); form.zd = 0; sheet(); draw(); }, unz: b => { const o = snap(); db.Z = db.Z.filter(z => z.id !== +b.dataset.id); sheet(); draw(); say('رجع الرصيد', o); },
  settle: () => { if (!typesOf(db, ui.f).length) return say('سجّل خيط داخل أول، وبعدها رصّد'); openSheet({ kind: 'settle', f: ui.f, t: ui.t || (typesOf(db, ui.f).length === 1 ? typesOf(db, ui.f)[0].id : 0), mode: 'mark', d: ago(0), note: '' }); },
  jn: b => { const f = { kind: 'jn', r: +b.dataset.id }; if (!form) return openSheet(f); form = f; sheet(); sh.querySelector('.shb').scrollTop = 0; }, jall: () => { form.all = 1; sheet(); }, jp: b => join1(form.r, +b.dataset.id), jv: b => openSheet({ kind: 'jv', r: +b.dataset.id, dw: b.dataset.v === 'dw' }), unj: b => unjoin(+b.dataset.id),
  eye: () => { ui.eye = !ui.eye; draw(); },
  close: () => closeTo(0), kind: b => { const k = b.dataset.v; if (form.kind !== 'move' || k.length > 1) { form = newMove(k); return sheet(); } form.k = k; if (form.multi && form.k === 'S') act.multi(); else sheet(); }, multi: () => { const F = form; F.multi = !F.multi; (F.h ||= {}).t = 1; delete F.w; if (F.multi) F.ts = F.t ? [F.t] : []; else { F.t = F.ts[0] || 0; F.ts.forEach(t => delete F['p' + t]); } sheet(); },
  pick: b => { const k = b.dataset.k; if (k === 't' && form.multi) { const t = +b.dataset.v; form.ts = form.ts.includes(t) ? form.ts.filter(x => x !== t) : form.ts.concat(t); delete form['p' + t]; form.add = ''; return sheet(); } form[k] = k === 'p' && form.p === +b.dataset.v ? 0 : +b.dataset.v; form.add = ''; (form.h ||= {})[k] = 1; if (k === 't') { delete form.tno; delete form.w; } remember(k, form[k]); sheet(); }, wk: b => { const w = db.W.find(w => w.id === +b.dataset.v); form.w = form.w === w.id && !w.t ? 0 : w.id; if (w.t) form.t = w.t; (form.h ||= {}).t = 1; sheet(); }, tno: b => { form.tno = b.dataset.v; sheet(); },
  addnew: b => { form.add = form.add === b.dataset.k ? '' : b.dataset.k; form.nn = ''; form.nc = ''; sheet(); if (!['c', 't'].includes(form.add)) $('newname')?.focus(); }, savenew: saveNew,
  dt: b => { form.d = b.dataset.v; sheet(); }, mode: b => { form.mode = b.dataset.v; sheet(); }, waste: b => { form.waste = +b.dataset.v; sheet(); }, st: b => { form.t = +b.dataset.v; sheet(); },
  fig: b => openPad(b.dataset.k, +b.dataset.code || 0), key: b => key(b.dataset.v), paste: clip, ph: b => SLIP.act(b.dataset.v), ncp: b => { const x = form.cs.find(x => x.u === +b.dataset.u); x.n = b.dataset.v; delete x.nc; delete form['c' + x.u]; sheet(); }, phsw: b => { SLIP.flip(b.dataset.v); sheet(); }, next, edf: b => { let i = +b.dataset.i; const on = pk.ed === i, was = pk.ed, gone = edOff(); if (!on) { if (was < i) i -= gone; pk.ed = i; pk.fr = 1; } drawPad(); sheet(); }, unclr: () => { if (!pk?.un) return; form[pk.k] = pk.un.s; delete pk.un; drawPad(); sheet(); }, padx: shutPad, save,
  del: () => { if (form.kind === 'arr') return saveArr(1); const old = snap(), id = form.id, kd = form.kind; if (kd === 'kclose') delete db.K.find(k => k.id === id).close; else if (kd === 'book') db.K = db.K.filter(k => k.id !== id); else if (kd === 'shape') { const G = joint(db, form.r), l = G ? G.l.map(m => m.id) : [form.r]; db.Y = db.Y.filter(y => !l.includes(y.r)); if (G) { delete G.j.s; delete G.j.rest; } } else if (kd === 'name') return act.nask({ dataset: { v: form.id, k: form.k } }); else kill(id); link(db); closeThen(() => { if (ui.view === 'p' && !db.M.some(m => m.id === ui.r && isPermit(m))) swap('dye'); else draw(); }); say(kd === 'shape' ? 'انحذف التشكيل، والإذن صار ناطر' : kd === 'kclose' ? 'رجع التثبيت مفتوح' : kd === 'book' ? 'انحذف التثبيت، والوصولات ضلّت' : 'انحذفت', old); },
  pickt: b => openSheet({ kind: 'pickt', id: +b.dataset.id, t: (m => unkPart(db, m) === null ? m.g : 0)(db.M.find(m => m.id === +b.dataset.id)), every: 0 }), every: b => { form.every = +b.dataset.v; sheet(); }, raw: () => { const f = ui.f; go('raw'); ($('g' + f) || $('q' + f))?.scrollIntoView(); },
  lk: b => { const k = +b.dataset.v; flip('lk' + k, () => ui.lk = ui.lk === k ? -1 : k); },
  ho: () => flip('ho', () => ui.ho = !ui.ho), hg: b => pickR('hg', 'h', b), lg: b => pickR('lg', 'l', b), lo: b => { ui.lo = !!b.dataset.v; draw(); },
  sr: b => go('s', +b.dataset.p), pt: b => { ui.pt = +b.dataset.t; draw(); }, kb: b => { const k = +b.dataset.id; flip('kb' + k, () => ui.kb = ui.kb === k ? 0 : k); },
  book: () => openSheet({ kind: 'book', p: ui.view === 's' ? ui.p : byName('p', mem.p || CFG.src), t: (ui.view === 's' && ui.pt) || 0, kg: '', d: ago(0), note: '' }),
  kedit: b => { const k = db.K.find(k => k.id === +b.dataset.id); openSheet({ kind: 'book', id: k.id, p: k.p, t: k.t, kg: String(k.kg), d: k.d, note: k.note }); },
  kclose: b => { const k = db.K.find(k => k.id === +b.dataset.id); openSheet({ kind: 'kclose', id: k.id, d: k.close?.d || ago(0), note: k.close?.note || '' }); },
  rename: () => openSheet({ ...nameNew('t', ui.ht), from: '' }), nedit: b => { toast.hidden = true; const v = b.dataset.v, k = form.k; form = nameNew(k, v === undefined ? 0 : k === 'c' || /^t/.test(v) ? v : +v); sheet(); sh.querySelector('.shb').scrollTop = 0; }, nback: () => { form = { kind: 'names', k: form.k, q: '', ask: null }; sheet(); },
  abc: () => { pk.abc = !pk.abc; drawPad(); if (pk.abc) $('abc').focus(); sheet(); },
  find: () => { scrollBy(0, $('fbox').getBoundingClientRect().top - 10); form = { kind: 'find', q: '' }; veil.className = 'cl'; veil.hidden = false; openPad('q', 1); }, fx: () => { ui.fq = ''; dir = 't'; draw(); }, 
  undo: () => { if (undo) { const n = db.next; db = JSON.parse(undo); db.next = Math.max(n, db.next); undo = null; draw(); say('رجعت متل ما كانت'); } }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (pk && !pad.contains(e.target) && !e.target.closest('.php') && !(b && (b.dataset.a === 'fig' || (form?.kind === 'shape' && ['pickc', 'savenew'].includes(b.dataset.a))))) { shutPad(); if (!b || b.dataset.a === 'close') return; }
  if (b && pad.contains(b) && ((e.detail && (b.dataset.a === 'key' || b.classList.contains('go'))) || pad.sk)) return; // انحسبت مع نزول الإصبع
  if (b && !b.disabled && !deny(b)) act[b.dataset.a](b);
});
document.addEventListener('input', e => { if (!form) return; if (e.target.id === 'abc') { form[pk.k] = e.target.value.trim(); sheet(); return; } if (e.target.dataset.x) { form[e.target.dataset.x] = e.target.value; for (const b of sh.querySelectorAll('[data-a=save]')) b.disabled = !formOf().ok; } if (e.target.dataset.u) form.u[+e.target.dataset.u].n = e.target.value; if (e.target.id === 'fnote') form.note = e.target.value; if (e.target.id === 'fname') form.nm = e.target.value; if (e.target.id === 'newname') { form.nn = e.target.value; $('found').innerHTML = found(); } });
document.addEventListener('change', e => { if (/^[shl][12]$/.test(e.target.id)) { const d = e.target.id[0]; ui[e.target.id] = e.target.value; if (ui[d + 1] && ui[d + 2] && ui[d + 1] > ui[d + 2]) [ui[d + 1], ui[d + 2]] = [ui[d + 2], ui[d + 1]]; ui.sa = false; return draw(); } if (['d1', 'd2'].includes(e.target.id)) { ui[e.target.id] = e.target.value; if (ui.d1 && ui.d2 && ui.d1 > ui.d2) [ui.d1, ui.d2] = [ui.d2, ui.d1]; ui.all = false; return draw(); } if (form && e.target.id === 'fdate' && e.target.value) { form.d = e.target.value > ago(0) ? ago(0) : e.target.value; sheet(); } });
document.addEventListener('paste', e => { if (!pk || pk.abc || !window.SLIP?.pasteOn() || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; e.preventDefault(); paste(e.clipboardData?.getData('text') || ''); });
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
document.addEventListener('visibilitychange', () => { if (document.hidden && ui.eye) { ui.eye = false; if (ui.view === 'home') draw(); } });
const setLook = l => { try { localStorage.setItem('fy-look', l); } catch (e) {} window.look(l); };

window.claude?.hot?.snapshot(() => ({ v: V, db, ui }));
const start = d => { if (d?.v === V && d.db?.M) { db = d.db; if (d.ui) ui = d.ui; } db.CX ||= []; db.W ||= []; db.J ||= []; db.U ||= [{ id: 0, n: 'أنا', w: 1 }, { id: 1, n: 'أخ 1', w: 0 }, { id: 2, n: 'أخ 2', w: 0 }]; if (LN) LN.prep(db, REAL); layAll(db); known(); route(HS().v?.slice(1)); step('replaceState', { v: hashOf(), p: HS().p }, hashOf()); draw(); };
start(window.claude?.hot?.data); window.claude?.hot?.ready?.(d => { if (d?.v === V) start(d); });
// نسخة أجدد من اللابتوب: بتجي كاملة ومعها اللي سجّله هالموبايل. اسم انضاف هلق بالشاشة المفتوحة بيضل
LN?.run({ busy: () => !!form, draw: () => form ? form.kind === 'xl' && sheet() : draw(), adopt: f => {
  const o = db; db = f.db; for (const k of 'FTPH') for (const x of o[k]) if (LN.mine(x.id) && !db[k].some(y => y.id === x.id)) db[k].push(x);
  db.Z ||= []; db.CX ||= []; db.W ||= []; db.J ||= []; db.U ||= o.U; LN.prep(link(db), f.src, o.next); layAll(db); ds0 = ''; if (undo) { undo = null; toast.hidden = true; } if (!form) draw();
} });
// صورة الوصل (photo.js): بتعبّي خانات شباك التسجيل بس، والحفظ من save() متل دايماً
window.SLIP?.boot({ joinB, HF, get form() { return form; }, set form(x) { form = x; }, get db() { return db; }, sh, pad: () => pk?.k, padH: () => pad.offsetHeight, openSheet, sheet, drawPad, closeTo, closeThen, newMove, ago, near, esc, fn, tn, pn, hn, rn, N, dn, frm, shapeOf, sheetC, waits: no => permits(db).filter(p => !no || String(p.m.doc || '').split('+').includes(no)), msg: r => (m => m.J ? jdoc(m) : m.doc || '')(PM(r).m), dh, go, can: () => !deny({ dataset: { a: 'new' } }) });
}

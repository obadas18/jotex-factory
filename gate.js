/* القفل: كلمة المرور مرة وحدة على كل موبايل، وبعدها البصمة بكل فتحة.
   ENDPOINT فاضي = نسخة تجربة: أرقام مخترعة من sample.js وكلمة مرور للتجربة. كلمة مرور جوّا صفحة عامة ما بتحمي شي، فلا تحط هون أي رقم حقيقي.
   لما يخلص الربط: حط رابط السيرفر بـ ENDPOINT. الصفحة بتبعتله {pin}، وهو بيفحص كلمة المرور وبيرجّع {ok: true, data}. وقتها sample.js ما بينقرا. */
const ENDPOINT = '';
const VER = document.currentScript.src.replace(/^[^?]*/, ''); // نفس رقم النسخة على كل الملفات، لحتى ما يختلط قديم بجديد
{
  const TRIAL = '1234', MIN = 4, MAX = 8, KEY = 'jotex-factory-lock', AWAY = 5 * 60e3; // AWAY: إذا غابت الصفحة أكتر من 5 دقايق بتنقفل
  const $ = id => document.getElementById(id), lock = $('lock'), msg = t => $('lkm').textContent = t || '';
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const store = o => { try { o ? localStorage.setItem(KEY, JSON.stringify(o)) : localStorage.removeItem(KEY); } catch (e) {} };
  let code = '', busy = false, started = false, left = 0, asking = 0;

  /* ---------- البيانات ---------- */
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src + VER; s.onload = ok; s.onerror = no; document.body.append(s); });
  // بيرجّع true إذا كلمة المرور صح، وبيجهّز البيانات. أول مرة بس
  async function check(pin) {
    if (!ENDPOINT) { if (pin !== TRIAL) return 'bad'; if (!started) await script('sample.js'); return true; }
    const r = await (await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ pin }) })).json();
    if (!r?.ok) return r?.error === 'locked' ? 'locked' : 'bad'; if (!started) window.REAL = r.data; return true;
  }
  async function open() { if (!started) { await script('app.js'); started = true; } lock.hidden = true; document.body.classList.remove('locked'); left = 0; }

  /* ---------- البصمة ---------- */
  const rand = n => crypto.getRandomValues(new Uint8Array(n)), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const canBio = async () => { try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (e) { return false; } };
  const uv = a => !!a && !!(new Uint8Array(a)[32] & 4); // الموبايل تأكد من صاحبه
  async function bioNew() { const c = await navigator.credentials.create({ publicKey: { challenge: rand(32), rp: { name: 'JO TEX' }, user: { id: rand(16), name: 'JO TEX', displayName: 'التصنيع والتصبيغ' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } }); return c && b64(c.rawId); }
  async function bioAsk(id) { const c = await navigator.credentials.get({ publicKey: { challenge: rand(32), allowCredentials: [{ type: 'public-key', id: un(id), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } }); return uv(c?.response?.authenticatorData); }

  /* ---------- الشاشة ---------- */
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'];
  $('lkp').innerHTML = KEYS.map(k => `<button data-k="${k}" class="${k === 'go' ? 't go' : k === 'del' ? 't' : ''}">${k === 'go' ? 'دخول' : k === 'del' ? 'امسح' : k}</button>`).join('');
  const paint = () => { $('lkd').innerHTML = Array.from({ length: Math.max(MIN, code.length) }, (_, i) => `<i class="${i < code.length ? 'fl' : ''}"></i>`).join(''); $('lkd').setAttribute('aria-label', `انكتب ${code.length}`); $('lkp').querySelector('.go').disabled = busy || code.length < MIN; };
  function face(kind) { // pin: لوحة الأرقام · bio: ناطر البصمة · offer: تفعيل البصمة أول مرة
    $('lkpin').hidden = kind !== 'pin'; $('lkb').hidden = $('lkx').hidden = kind === 'pin' && !saved().id; if (kind === 'pin') $('lkb').hidden = true;
    $('lks').textContent = kind === 'pin' ? 'اكتب كلمة المرور' : kind === 'bio' ? 'افتحها ببصمتك' : 'كلمة المرور صح. من المرة الجاية بتفتحها ببصمتك.';
    $('lkb').textContent = kind === 'offer' ? 'فعّل البصمة' : 'افتح بالبصمة'; $('lkx').textContent = kind === 'pin' ? 'افتح بالبصمة' : kind === 'offer' ? 'مو هلق' : 'اكتب كلمة المرور';
    $('lkb').dataset.k = $('lkx').dataset.k = kind; code = ''; paint();
  }
  const ERR = { bad: 'كلمة المرور غلط', locked: 'محاولات كتير. جرّب بعد ربع ساعة', net: 'ما في اتصال. جرّب كمان مرة' };
  async function run(f) { if (busy) return; busy = true; paint(); try { await f(); } catch (e) { msg(ERR.net); code = ''; } busy = false; paint(); }
  const enter = () => run(async () => {
    const pin = code; msg('لحظة...'); const r = await check(pin); if (r !== true) { msg(ERR[r]); code = ''; if (r === 'bad') { store(); face('pin'); await new Promise(f => setTimeout(f, 700)); } return; }
    msg(''); if (!saved().id && await canBio()) { offer = pin; return face('offer'); } if (saved().id) store({ ...saved(), pin }); await open();
  });
  let offer = '';
  const enroll = () => run(async () => { try { const id = await bioNew(); if (id) store({ id, pin: offer }); } catch (e) { return msg('ما تفعّلت البصمة. جرّب كمان مرة، أو اضغط «مو هلق»'); } offer = ''; msg(''); await open(); });
  const finger = () => run(async () => {
    const s = saved(), n = ++asking; msg(''); let ok = false; try { ok = await bioAsk(s.id); } catch (e) {}
    if (n !== asking) return; if (!ok) return msg('ما انفتحت بالبصمة. اضغط «افتح بالبصمة» أو اكتب كلمة المرور');
    msg('لحظة...'); const r = await check(s.pin); if (r === true) { msg(''); return open(); } if (r === 'bad') { store(); face('pin'); return msg('كلمة المرور تغيّرت. اكتب الجديدة'); } msg(ERR[r]);
  });
  const press = k => { if (busy) return; if (k === 'go') { if (code.length >= MIN) enter(); return; } if (k === 'del') code = code.slice(0, -1); else if (code.length < MAX) code += k; msg(''); paint(); };
  $('lkp').onclick = e => { const b = e.target.closest('button'); if (b) press(b.dataset.k); };
  $('lkb').onclick = () => $('lkb').dataset.k === 'offer' ? enroll() : finger();
  $('lkx').onclick = () => { const k = $('lkx').dataset.k; if (k === 'offer') { offer = ''; return run(open); } msg(''); if (k === 'pin') { face('bio'); finger(); } else { asking++; busy = false; face('pin'); } };
  addEventListener('keydown', e => { if (lock.hidden || $('lkpin').hidden) return; if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') press('go'); });

  function shut() { lock.hidden = false; document.body.classList.add('locked'); msg(''); const bio = !!saved().id && !!window.PublicKeyCredential; face(bio ? 'bio' : 'pin'); if (bio) finger(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (started && lock.hidden && left && Date.now() - left > AWAY) shut(); });
  shut();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

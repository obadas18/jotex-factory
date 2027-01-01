// بيفتح النسخة الجديدة أول، والمحفوظة إذا ما في نت. الردود من السيرفر ما بتنحفظ
const P = 'jotex-factory-', C = P + 'v29', FILES = ['./', 'index.html', 'logic.js', 'figures.js', 'outbox.js', 'link.js', 'gate.js', 'sample.js', 'photo.js', 'app.js', 'logo.png', 'font-ar.woff2', 'font-lat.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// صورة مشاركة من الواتس: بتضل على الموبايل، والصفحة بتفتح عليها بعد القفل. وملفات القارئ كبيرة، فبتنزل مرة وحدة وبتضل مع النسخ الجديدة
const SLIP = 'jotex-slip', READ = 'jotex-slip-read-1';
async function share(r) { let n = 0; try { const d = await r.formData(), f = d.getAll('photo').filter(x => x && x.size), t = [d.get('title'), d.get('text')].filter(x => typeof x === 'string' && x).join('\n'); n = f.length; if (n) await (await caches.open(SLIP)).put('photo', new Response(f[0], { headers: { 'Content-Type': f[0].type || 'image/jpeg', 'x-at': String(Date.now()) } })); else if (t.trim()) { const c = await caches.open(SLIP); await c.delete('photo'); await c.put('text', new Response(t.slice(0, 20000), { headers: { 'x-at': String(Date.now()) } })); return Response.redirect('./?text=1', 303); } } catch (x) { n = 0; } return Response.redirect('./?photo=' + n, 303); }
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin === location.origin && e.request.method === 'POST' && /\/share$/.test(u.pathname)) return e.respondWith(share(e.request));
  if (e.request.method === 'GET' && u.origin === location.origin && /\/read\/\d+\//.test(u.pathname)) return e.respondWith(caches.open(READ).then(c => c.match(e.request).then(r => r || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }))));
});

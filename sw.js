/* Kleiderschrank: legt das Programm auf dem Gerät ab, damit es ohne Internet startet. Fotos und Teile kommen hier nicht vor. */
const VERSION = '0.26', FACH = 'kleiderschrank-' + VERSION;
const DATEIEN = ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const geholt = await Promise.all(DATEIEN.map((d) => fetch(d, { cache: 'reload' })));
  if (geholt.some((a) => !a.ok)) throw new Error('Datei fehlt');
  /* Erst übernehmen, wenn Programm und Version zusammenpassen, sonst beim nächsten Mal neu versuchen */
  if (!(await geholt[0].clone().text()).includes('id="version">' + VERSION + '<')) throw new Error('Version passt nicht');
  const c = await caches.open(FACH); await Promise.all(DATEIEN.map((d, i) => c.put(d, geholt[i])));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('kleiderschrank-') && n !== FACH) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(FACH), a = await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true });
    return a || fetch(e.request);
  })());
});

/* Guarda os arquivos do app no aparelho para abrir rápido e sem internet.
   Só mexe nos caches com prefixo "registros-" (não interfere nos outros apps do site). */
const CACHE = 'registros-shell-v2';
const SHELL = ['./', './index.html', './icon-192.png', './icon-512.png', './manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('registros-') === 0 && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || u.pathname.indexOf('/registros/') !== 0) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const rede = fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => null);
      return hit || rede.then(r => r || caches.match('./index.html'));
    })
  );
});

// Two months, offline shell. Built by build.py (version a8d3d1798d).
// The page: network first, the stored copy when there is no connection. Data on GitHub is never stored here.
const SHELL = 'two-a8d3d1798d';
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(['./', 'manifest.json', 'icon-192.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('two-') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(s => { if (s.ok) { const c = s.clone(); caches.open(SHELL).then(h => h.put(r.mode === 'navigate' ? './' : r, c)); } return s; }).catch(() => caches.match(r.mode === 'navigate' ? './' : r)));
});

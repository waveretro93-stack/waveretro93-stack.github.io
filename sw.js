const CACHE = 'dayzero-v5';
const FILES = ['./','index.html','manifest.json','icon.svg','icon-192.png','icon-512.png','themes.css','style.css',
  ...['storage','journal','habits','calendar','profile','app'].map(n => `${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Network first so your edits show up; cache when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request,copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});

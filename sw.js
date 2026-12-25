const CACHE = 'dayzero-v4';
const FILES = ['./','index.html','manifest.json','icon.svg','icon-192.png','icon-512.png','css/themes.css','css/style.css',
  ...['storage','journal','habits','calendar','profile','app'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Network first so your edits show up; cache when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request,copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});

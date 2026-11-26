// Guarda la página y las fotos en el teléfono para que ande sin señal en el gimnasio.
// La página se pide primero a internet (así llegan las actualizaciones) y si no hay señal sale del teléfono.
const CACHE = 'gimnasio-v1';
const BASE = ["./", "index.html", "manifest.webmanifest", "icono-180.png", "icono-192.png", "foto/d1-01.jpg", "foto/d1-02.jpg", "foto/d1-03.jpg", "foto/d1-04.jpg", "foto/d1-05.jpg", "foto/d1-06.jpg", "foto/d1-07.jpg", "foto/d2-01.jpg", "foto/d2-02.jpg", "foto/d2-03.jpg", "foto/d2-04.jpg", "foto/d2-05.jpg", "foto/d2-06.jpg", "foto/d2-07.jpg", "foto/d3-01.jpg", "foto/d3-02.jpg", "foto/d3-03.jpg", "foto/d3-04.jpg", "foto/d3-05.jpg", "foto/d3-06.jpg"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return; // el script de Drive va siempre directo
  const esPagina = e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/');
  if (esPagina) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return res; })));
});

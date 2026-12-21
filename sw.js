/* GaByFiT · Service Worker: la app y el catálogo funcionan sin conexión.
   Las imágenes de ejercicios (GitHub) se guardan al verlas por primera vez. */
const CACHE = 'gabyfit-v3';
const IMG_CACHE = 'gabyfit-img-v1';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './catalog.js', './manifest.json',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png', './avatar.png'
];

self.addEventListener('install', (e) => {
  // Recurso a recurso: si falta alguno (p. ej. avatar.png) no se rompe toda la instalación
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((a) => c.add(a).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('gabyfit-') && k !== CACHE && k !== IMG_CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Imágenes de ejercicios: caché primero; se piden en modo CORS para no guardar respuestas opacas
  if (url.hostname === 'raw.githubusercontent.com' && url.pathname.includes('/free-exercise-db/') && /\.(jpg|jpeg|png|gif)$/i.test(url.pathname)) {
    e.respondWith(
      caches.open(IMG_CACHE).then((c) =>
        c.match(url.href).then((hit) => hit || fetch(url.href, { mode: 'cors' }).then((res) => {
          if (res && res.ok) c.put(url.href, res.clone());
          return res;
        }))
      )
    );
    return;
  }

  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit || caches.match('./index.html'));
      return hit || net;
    })
  );
});

/* Permet d'ouvrir l'application sans connexion : réseau d'abord, copie locale sinon. */
const CACHE = 'cia-blanc-3';
const FICHIERS = ['./', 'index.html', 'css/style.css', 'js/moteur.js', 'js/cours.js', 'js/app.js', 'cours/partie1.js', 'cours/partie2.js', 'cours/partie3.js', 'banque/partie1.js', 'banque/partie2.js', 'banque/partie3.js', 'banque/calculs.js', 'banque/en/partie1.js', 'banque/en/partie2.js', 'banque/en/partie3.js', 'cours/en/partie1.js', 'cours/en/partie2.js', 'cours/en/partie3.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((cles) => Promise.all(cles.filter((k) => k.startsWith('cia-blanc-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // « no-cache » : le navigateur vérifie toujours s'il existe une version plus récente.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) {
      const copie = r.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copie)));
    }
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || Response.error())));
});

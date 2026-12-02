// Service worker du Parcours Systèmes & Réseaux — FICHIER GÉNÉRÉ par tools/build-sw.js, ne pas modifier sw.js à la main.
// Stratégie : tout le site est mis en cache dès l'installation, puis servi depuis le cache (100 % hors ligne).
// Les chemins sont relatifs à l'emplacement de sw.js : le site fonctionne aussi dans un sous-dossier (GitHub Pages).
'use strict';

const CACHE_PREFIX = 'ssr-';
const CACHE_NAME = CACHE_PREFIX + 'b90db91988d1';
const FILES = [
  "./",
  "index.html",
  "manifest.json",
  "assets/css/style.css",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon.svg",
  "assets/js/app.js",
  "assets/js/chapter.js",
  "assets/js/core.js",
  "assets/js/quiz.js",
  "assets/js/search.js",
  "assets/js/views.js",
  "content/examen/examen-final.js",
  "content/m01/m01-c01.cours.js",
  "content/m01/m01-c01.exos.js",
  "content/m01/m01-c02.cours.js",
  "content/m01/m01-c02.exos.js",
  "content/m01/m01-c03.cours.js",
  "content/m01/m01-c03.exos.js",
  "content/m01/m01-c04.cours.js",
  "content/m01/m01-c04.exos.js",
  "content/m01/m01-c05.cours.js",
  "content/m01/m01-c05.exos.js",
  "content/m01/m01-projet.js",
  "content/m02/m02-c01.cours.js",
  "content/m02/m02-c01.exos.js",
  "content/m02/m02-c02.cours.js",
  "content/m02/m02-c02.exos.js",
  "content/m02/m02-c03.cours.js",
  "content/m02/m02-c03.exos.js",
  "content/m02/m02-c04.cours.js",
  "content/m02/m02-c04.exos.js",
  "content/m02/m02-c05.cours.js",
  "content/m02/m02-c05.exos.js",
  "content/m02/m02-projet.js",
  "content/m03/m03-c01.cours.js",
  "content/m03/m03-c01.exos.js",
  "content/m03/m03-c02.cours.js",
  "content/m03/m03-c02.exos.js",
  "content/m03/m03-c03.cours.js",
  "content/m03/m03-c03.exos.js",
  "content/m03/m03-c04.cours.js",
  "content/m03/m03-c04.exos.js",
  "content/m03/m03-c05.cours.js",
  "content/m03/m03-c05.exos.js",
  "content/m03/m03-c06.cours.js",
  "content/m03/m03-c06.exos.js",
  "content/m03/m03-projet.js",
  "content/m04/m04-c01.cours.js",
  "content/m04/m04-c01.exos.js",
  "content/m04/m04-c02.cours.js",
  "content/m04/m04-c02.exos.js",
  "content/m04/m04-c03.cours.js",
  "content/m04/m04-c03.exos.js",
  "content/m04/m04-c04.cours.js",
  "content/m04/m04-c04.exos.js",
  "content/m04/m04-c05.cours.js",
  "content/m04/m04-c05.exos.js",
  "content/m04/m04-projet.js",
  "content/m05/m05-c01.cours.js",
  "content/m05/m05-c01.exos.js",
  "content/m05/m05-c02.cours.js",
  "content/m05/m05-c02.exos.js",
  "content/m05/m05-c03.cours.js",
  "content/m05/m05-c03.exos.js",
  "content/m05/m05-c04.cours.js",
  "content/m05/m05-c04.exos.js",
  "content/m05/m05-c05.cours.js",
  "content/m05/m05-c05.exos.js",
  "content/m05/m05-c06.cours.js",
  "content/m05/m05-c06.exos.js",
  "content/m05/m05-projet.js",
  "content/m06/m06-c01.cours.js",
  "content/m06/m06-c01.exos.js",
  "content/m06/m06-c02.cours.js",
  "content/m06/m06-c02.exos.js",
  "content/m06/m06-c03.cours.js",
  "content/m06/m06-c03.exos.js",
  "content/m06/m06-c04.cours.js",
  "content/m06/m06-c04.exos.js",
  "content/m06/m06-c05.cours.js",
  "content/m06/m06-c05.exos.js",
  "content/m06/m06-c06.cours.js",
  "content/m06/m06-c06.exos.js",
  "content/m06/m06-projet.js",
  "content/m07/m07-c01.cours.js",
  "content/m07/m07-c01.exos.js",
  "content/m07/m07-c02.cours.js",
  "content/m07/m07-c02.exos.js",
  "content/m07/m07-c03.cours.js",
  "content/m07/m07-c03.exos.js",
  "content/m07/m07-c04.cours.js",
  "content/m07/m07-c04.exos.js",
  "content/m07/m07-c05.cours.js",
  "content/m07/m07-c05.exos.js",
  "content/m07/m07-projet.js",
  "content/m08/m08-c01.cours.js",
  "content/m08/m08-c01.exos.js",
  "content/m08/m08-c02.cours.js",
  "content/m08/m08-c02.exos.js",
  "content/m08/m08-c03.cours.js",
  "content/m08/m08-c03.exos.js",
  "content/m08/m08-c04.cours.js",
  "content/m08/m08-c04.exos.js",
  "content/m08/m08-c05.cours.js",
  "content/m08/m08-c05.exos.js",
  "content/m08/m08-projet.js",
  "content/m09/m09-c01.cours.js",
  "content/m09/m09-c01.exos.js",
  "content/m09/m09-c02.cours.js",
  "content/m09/m09-c02.exos.js",
  "content/m09/m09-c03.cours.js",
  "content/m09/m09-c03.exos.js",
  "content/m09/m09-c04.cours.js",
  "content/m09/m09-c04.exos.js",
  "content/m09/m09-c05.cours.js",
  "content/m09/m09-c05.exos.js",
  "content/m09/m09-c06.cours.js",
  "content/m09/m09-c06.exos.js",
  "content/m09/m09-projet.js",
  "content/m10/m10-c01.cours.js",
  "content/m10/m10-c01.exos.js",
  "content/m10/m10-c02.cours.js",
  "content/m10/m10-c02.exos.js",
  "content/m10/m10-c03.cours.js",
  "content/m10/m10-c03.exos.js",
  "content/m10/m10-c04.cours.js",
  "content/m10/m10-c04.exos.js",
  "content/m10/m10-c05.cours.js",
  "content/m10/m10-c05.exos.js",
  "content/m10/m10-c06.cours.js",
  "content/m10/m10-c06.exos.js",
  "content/m10/m10-c07.cours.js",
  "content/m10/m10-c07.exos.js",
  "content/m10/m10-projet.js",
  "content/m11/m11-c01.cours.js",
  "content/m11/m11-c01.exos.js",
  "content/m11/m11-c02.cours.js",
  "content/m11/m11-c02.exos.js",
  "content/m11/m11-c03.cours.js",
  "content/m11/m11-c03.exos.js",
  "content/m11/m11-c04.cours.js",
  "content/m11/m11-c04.exos.js",
  "content/m11/m11-c05.cours.js",
  "content/m11/m11-c05.exos.js",
  "content/m11/m11-c06.cours.js",
  "content/m11/m11-c06.exos.js",
  "content/m11/m11-projet.js",
  "content/m12/m12-c01.cours.js",
  "content/m12/m12-c01.exos.js",
  "content/m12/m12-c02.cours.js",
  "content/m12/m12-c02.exos.js",
  "content/m12/m12-c03.cours.js",
  "content/m12/m12-c03.exos.js",
  "content/m12/m12-c04.cours.js",
  "content/m12/m12-c04.exos.js",
  "content/m12/m12-projet.js",
  "content/m13/m13-c01.cours.js",
  "content/m13/m13-c01.exos.js",
  "content/m13/m13-c02.cours.js",
  "content/m13/m13-c02.exos.js",
  "content/m13/m13-c03.cours.js",
  "content/m13/m13-c03.exos.js",
  "content/m13/m13-c04.cours.js",
  "content/m13/m13-c04.exos.js",
  "content/m13/m13-c05.cours.js",
  "content/m13/m13-c05.exos.js",
  "content/m13/m13-c06.cours.js",
  "content/m13/m13-c06.exos.js",
  "content/m13/m13-projet.js",
  "content/m14/m14-c01.cours.js",
  "content/m14/m14-c01.exos.js",
  "content/m14/m14-c02.cours.js",
  "content/m14/m14-c02.exos.js",
  "content/m14/m14-c03.cours.js",
  "content/m14/m14-c03.exos.js",
  "content/m14/m14-c04.cours.js",
  "content/m14/m14-c04.exos.js",
  "content/m14/m14-projet.js",
  "content/m15/m15-c01.cours.js",
  "content/m15/m15-c01.exos.js",
  "content/m15/m15-c02.cours.js",
  "content/m15/m15-c02.exos.js",
  "content/m15/m15-c03.cours.js",
  "content/m15/m15-c03.exos.js",
  "content/m15/m15-c04.cours.js",
  "content/m15/m15-c04.exos.js",
  "content/m15/m15-c05.cours.js",
  "content/m15/m15-c05.exos.js",
  "content/m15/m15-projet.js",
  "content/manifest.js"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // cache: 'reload' contourne le cache HTTP du navigateur pour récupérer la version publiée.
    await cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // liens externes (onglet Vidéos) : laissés au navigateur

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Les pages (navigation) renvoient toujours l'application : le routage se fait par l'ancre #/…
    const key = request.mode === 'navigate' ? './' : request;
    const cached = await cache.match(key, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') cache.put(request, response.clone());
      return response;
    } catch (error) {
      const fallback = request.mode === 'navigate' ? await cache.match('./') : undefined;
      if (fallback) return fallback;
      return new Response('Ressource indisponible hors ligne.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});

// Service worker du Parcours Systèmes & Réseaux — FICHIER GÉNÉRÉ par tools/build-sw.js, ne pas modifier sw.js à la main.
// Stratégie : tout le site est mis en cache dès l'installation, puis servi depuis le cache (100 % hors ligne).
// Les chemins sont relatifs à l'emplacement de sw.js : le site fonctionne aussi dans un sous-dossier (GitHub Pages).
'use strict';

const CACHE_PREFIX = 'ssr-';
const CACHE_NAME = CACHE_PREFIX + '__VERSION__';
const FILES = __FILES__;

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

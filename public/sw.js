'use strict';
/*
 * HumanChat service worker: caches the static app shell only, so the
 * site opens fast / installable as a PWA. It NEVER caches API, admin or
 * chat data — every /api/* and /admin request goes straight to the
 * network, so realtime chat (SSE/polling) is completely unaffected.
 *
 * Freshness rules (a tab/PWA must never stay stuck on an old shell
 * with an outdated menu after a deploy):
 * - HTML navigations are network-first with cache:'no-store', so the
 *   HTML (and its versioned asset URLs) is always the deployed one;
 *   the cached shell is only an offline fallback.
 * - Versioned JS/CSS (?v=<hash>) is immutable: cache-first.
 * - Unversioned assets are network-first (cache only as fallback),
 *   never cache-first, so they cannot pin an old script.
 * The cache name is bumped whenever this file changes; activate
 * deletes every older cache and claims open tabs immediately.
 */
const CACHE = 'humanchat-shell-v3';
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg',
  '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(SHELL.map((path) =>
        fetch(path, { cache: 'no-store', credentials: 'same-origin' })
          .then((res) => { if (res.ok) return cache.put(path, res); })
          .catch(() => { /* offline install: shell fills in later */ }))))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Never touch API/admin/chat traffic or non-GET / cross-origin calls.
  if (event.request.method !== 'GET' || url.origin !== self.location.origin ||
      url.pathname.startsWith('/api/') || url.pathname === '/admin' ||
      url.pathname.startsWith('/admin/')) {
    return; // straight to network, nothing cached
  }
  if (event.request.mode === 'navigate') {
    // Network-first, bypassing HTTP cache, for pages: fresh HTML
    // (with fresh versioned asset URLs) whenever online; the cached
    // shell is only an offline fallback.
    event.respondWith(
      fetch(event.request.url, { cache: 'no-store', credentials: 'same-origin' })
        .then((res) => {
          if (url.pathname === '/') {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put('/', copy));
          }
          return res;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }
  const isStaticAsset = /\.(js|css|svg|png|ico|webmanifest)$/.test(url.pathname);
  if (!isStaticAsset) return;
  if (url.searchParams.has('v')) {
    // Versioned shell assets: immutable, cache-first.
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }
  // Unversioned assets: network-first so an old script/style can
  // never be pinned by the cache; cached copy only when offline.
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

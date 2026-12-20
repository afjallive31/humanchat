'use strict';
/*
 * HumanChat service worker: caches the static app shell only, so the
 * site opens fast / installable as a PWA. It NEVER caches API, admin or
 * chat data — every /api/* and /admin request goes straight to the
 * network, so realtime chat (SSE/polling) is completely unaffected.
 * HTML is network-first (deploys show up immediately, cached shell is
 * only an offline fallback); versioned JS/CSS (?v=<hash>) is immutable
 * and cache-first, matching the server's cache headers.
 */
const CACHE = 'humanchat-shell-v1';
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg',
  '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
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
    // Network-first for pages: fresh HTML (with fresh versioned asset
    // URLs) whenever online; cached shell only when offline.
    event.respondWith(
      fetch(event.request)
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
  // Static shell assets: cache-first (versioned URLs are immutable),
  // falling back to network and filling the cache.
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
});

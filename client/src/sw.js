/* eslint-disable no-restricted-globals */
/**
 * Custom service worker (vite-plugin-pwa `injectManifest` strategy).
 * Handles: precaching static assets, runtime caching for API GETs,
 * and an offline fallback page for navigations when the network is down.
 */
import { clientsClaim } from 'workbox-core';
import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, setCatchHandler, NavigationRoute } from 'workbox-routing';
import { NetworkFirst, StaleWhileRevalidate, CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

// Activate the updated SW immediately and take control of open clients.
self.skipWaiting();
clientsClaim();

// Precache everything vite-plugin-pwa injects (the built app shell + assets).
precacheAndRoute(self.__WB_MANIFEST || []);

const OFFLINE_URL = '/offline.html';

// --- Navigations: serve the SPA shell (NetworkFirst), fall back to offline. ---
// The precached index.html lets the React app boot offline; if even that fails
// (and for the very first uncached visit), the catch handler returns offline.html.
const navigationHandler = createHandlerBoundToURL('/index.html');
registerRoute(
  new NavigationRoute(navigationHandler, {
    // Don't hijack API requests with the SPA shell.
    denylist: [/^\/api\//],
  })
);

// --- API GET requests: NetworkFirst so data is fresh online, available offline. ---
// Matches both the same-origin dev proxy (/api/...) and the cross-origin
// production backend (https://api.example.com/api/...).
registerRoute(
  ({ url, request }) => request.method === 'GET' && url.pathname.includes('/api/'),
  new NetworkFirst({
    cacheName: 'api-cache',
    networkTimeoutSeconds: 8,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      // Keep API responses brief — auth-scoped data shouldn't linger.
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 30 }),
    ],
  })
);

// --- Static assets (scripts/styles/workers): stale-while-revalidate. ---
registerRoute(
  ({ request }) => ['script', 'style', 'worker'].includes(request.destination),
  new StaleWhileRevalidate({ cacheName: 'static-resources' })
);

// --- Images & icons: cache-first. ---
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 }),
    ],
  })
);

// --- Google Fonts: cache-first with a long expiry. ---
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }),
    ],
  })
);

// --- Offline fallback for failed navigations. ---
setCatchHandler(async ({ request }) => {
  if (request.mode === 'navigate') {
    const cached = await caches.match(OFFLINE_URL, { ignoreSearch: true });
    if (cached) return cached;
  }
  return Response.error();
});

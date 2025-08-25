import { BackgroundSyncPlugin } from "workbox-background-sync";
import { ExpirationPlugin } from "workbox-expiration";
import { precacheAndRoute, cleanupOutdatedCaches } from "workbox-precaching";
import {
  registerRoute,
  setCatchHandler,
  setDefaultHandler,
} from "workbox-routing";
import {
  CacheFirst,
  // NetworkFirst,
  NetworkOnly,
  StaleWhileRevalidate,
} from "workbox-strategies";

const STATIC_CACHE_NAME = "static-assets-cache-v1";
const API_CACHE_NAME = "api-cache-v1";
const API_REQUESTS_QUEUE_NAME = "api-requests-queue";

cleanupOutdatedCaches();

precacheAndRoute([
  { url: "/", revision: "1" },
  { url: "/about", revision: "1" },
  { url: "/products", revision: "1" },
  { url: "/contact", revision: "1" },
  { url: "/manifest.json", revision: "1" },
  { url: "/icon-192.png", revision: "1" },
  { url: "/icon-512.png", revision: "1" },
  { url: "/offline.html", revision: "1" },
]);

registerRoute(
  ({ request }) =>
    request.destination === "style" ||
    request.destination === "script" ||
    request.destination === "image",
  new CacheFirst({
    cacheName: STATIC_CACHE_NAME,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 30 * 24 * 60 * 60,
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.pathname.startsWith("/api/"),
  new StaleWhileRevalidate({
    cacheName: API_CACHE_NAME,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 5 * 60,
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.pathname.startsWith("/api/"),
  new NetworkOnly({
    plugins: [
      new BackgroundSyncPlugin(API_REQUESTS_QUEUE_NAME, {
        maxRetentionTime: 24 * 60,
      }),
    ],
  }),
  "POST"
);

setDefaultHandler(new NetworkOnly());

setCatchHandler(async (options) => {
  if (options.request.destination === "document") {
    return (
      (await caches.match("/offline.html", { ignoreSearch: true })) ||
      Response.error()
    );
  }
  return Response.error();
});

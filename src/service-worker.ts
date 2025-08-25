import { precacheAndRoute, cleanupOutdatedCaches } from "workbox-precaching";
import { setCatchHandler, setDefaultHandler } from "workbox-routing";
import { NetworkOnly } from "workbox-strategies";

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

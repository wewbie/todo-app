const CACHE = "todo-assets/index-Crk5abXN.js|assets/index-ncoB9JyR.css|assets/web-5YT0rSbQ.js|assets/web-DEBFQPGD.js|favicon.svg|icons/apple-touch-icon.png|icons/icon-192.png|icons/icon-512.png|index.html|manifest.webmanifest";
const PRECACHE = ["assets/index-Crk5abXN.js","assets/index-ncoB9JyR.css","assets/web-5YT0rSbQ.js","assets/web-DEBFQPGD.js","favicon.svg","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","index.html","manifest.webmanifest"];
const INDEX = new Request("./index.html");
// Hashed names never change content; everything else is refreshed in the background.
const immutable = (path) => path.includes("/assets/");

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function save(request, response) {
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request) {
  try {
    return await save(request, await fetch(request));
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw error;
  }
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  const network = fetch(request).then((response) => save(request, response));
  return cached ?? network;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(INDEX));
  } else if (immutable(new URL(request.url).pathname)) {
    event.respondWith(caches.match(request, { ignoreSearch: true }).then((cached) => cached ?? fetch(request)));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});

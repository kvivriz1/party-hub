const CACHE_NAME = "party-hub-v0.12.2";
const PRECACHE = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./game-core.js",
  "./sound.js",
  "./pwa.js",
  "./service-worker.js",
  "./impostor.js",
  "./sync.js",
  "./detective.js",
  "./mime.js",
  "./stop.js",
  "./whoami.js",
  "./battleship.js",
  "./ito.js",
  "./spyfall.js",
  "./justone.js",
  "./wavelength.js",
  "./fivesecond.js",
  "./twotruths.js",
  "./mostlikely.js",
  "./roulette.js",
  "./dice-race.js",
  "./resistance.js",
  "./werewolf.js",
  "./manifest.webmanifest",
  "./assets/party-hub-icon.svg",
  "./assets/detective/characters.webp",
  "./assets/detective/rooms.svg",
  "./assets/detective/weapons.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("party-hub-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          const pageKey = new Request(new URL("./index.html", self.registration.scope).href);
          caches.open(CACHE_NAME).then((cache) => cache.put(pageKey, copy));
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => (await caches.match(request)) || Response.error())
  );
});
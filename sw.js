/* 혜정의 비서실 본부 — service worker
   network-first, cache fallback. offline에서도 마지막 화면이 열려요. */
const CACHE = "hyejeong-hq-v3-28";
const CORE = [
  "./",
  "./index.html",
  "./house-bg.webp?v=3-28",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./sprites/bear.webp",
  "./sprites/fox.webp",
  "./sprites/shiba.webp",
  "./sprites/penguin.webp",
  "./sprites/rabbit.webp",
  "./sprites/cat.webp",
  "./sprites/koala.webp",
  "./sprites/redpanda.webp",
  "./sprites/owl.webp",
  "./sprites/desk-muse.webp"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(CORE))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || caches.match("./index.html"))
      )
  );
});

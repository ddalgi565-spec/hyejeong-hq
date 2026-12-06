/* 혜정의 비서실 본부 v5.7 — service worker
   network-first, cache fallback. offline에서도 마지막 화면이 열려요. */
const CACHE = "hyejeong-hq-v5-7";
const CORE = [
  "./",
  "./index.html",
  "./house-bg.webp?v=5-0",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./sprites/bear.webp?v=5-6", "./sprites/bear-back.webp?v=5-6", "./sprites/bear-side.webp?v=5-6",
  "./sprites/fox.webp?v=5-6", "./sprites/fox-back.webp?v=5-6", "./sprites/fox-side.webp?v=5-6",
  "./sprites/shiba.webp?v=5-6", "./sprites/shiba-back.webp?v=5-6", "./sprites/shiba-side.webp?v=5-6",
  "./sprites/penguin.webp?v=5-6", "./sprites/penguin-back.webp?v=5-6", "./sprites/penguin-side.webp?v=5-6",
  "./sprites/rabbit.webp?v=5-6", "./sprites/rabbit-back.webp?v=5-6", "./sprites/rabbit-side.webp?v=5-6",
  "./sprites/cat.webp?v=5-6", "./sprites/cat-back.webp?v=5-6", "./sprites/cat-side.webp?v=5-6",
  "./sprites/koala.webp?v=5-6", "./sprites/koala-back.webp?v=5-6", "./sprites/koala-side.webp?v=5-6",
  "./sprites/redpanda.webp?v=5-6", "./sprites/redpanda-back.webp?v=5-6", "./sprites/redpanda-side.webp?v=5-6",
  "./sprites/owl.webp?v=5-6", "./sprites/owl-back.webp?v=5-6", "./sprites/owl-side.webp?v=5-6",
  "./sprites/booey.webp?v=5-6", "./sprites/booey-back.webp?v=5-6", "./sprites/booey-side.webp?v=5-6",
  "./sprites/desk-pc.webp?v=5-3",
  "./sprites/bear-sit-front.webp?v=5-6", "./sprites/fox-sit-back.webp?v=5-6", "./sprites/fox-sit-front.webp?v=5-6",
  "./sprites/cat-sit-back.webp?v=5-6", "./sprites/cat-sit-front.webp?v=5-6", "./sprites/koala-sit-side.webp?v=5-6",
  "./sprites/owl-sit-front.webp?v=5-6", "./sprites/booey-sit-side.webp?v=5-6", "./sprites/rabbit-sit-front.webp?v=5-6",
  "./sprites/penguin-sit-back.webp?v=5-6", "./sprites/redpanda-sit-back.webp?v=5-6",
  "./sprites/shiba-squat.webp?v=5-6", "./sprites/shiba-stretch.webp?v=5-6"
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

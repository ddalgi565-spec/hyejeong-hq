/* 혜정의 비서실 본부 v5.4 — service worker
   network-first, cache fallback. offline에서도 마지막 화면이 열려요. */
const CACHE = "hyejeong-hq-v5-5";
const CORE = [
  "./",
  "./index.html",
  "./house-bg.webp?v=5-0",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./sprites/bear.webp","./sprites/bear-back.webp","./sprites/bear-side.webp",
  "./sprites/fox.webp","./sprites/fox-back.webp","./sprites/fox-side.webp",
  "./sprites/shiba.webp","./sprites/shiba-back.webp","./sprites/shiba-side.webp",
  "./sprites/penguin.webp","./sprites/penguin-back.webp","./sprites/penguin-side.webp",
  "./sprites/rabbit.webp","./sprites/rabbit-back.webp","./sprites/rabbit-side.webp",
  "./sprites/cat.webp","./sprites/cat-back.webp","./sprites/cat-side.webp",
  "./sprites/koala.webp","./sprites/koala-back.webp","./sprites/koala-side.webp",
  "./sprites/redpanda.webp","./sprites/redpanda-back.webp","./sprites/redpanda-side.webp",
  "./sprites/owl.webp","./sprites/owl-back.webp","./sprites/owl-side.webp",
  "./sprites/booey.webp","./sprites/booey-back.webp","./sprites/booey-side.webp",
  "./sprites/desk-pc.webp?v=5-3",
  "./sprites/bear-sit-front.webp?v=5-4","./sprites/fox-sit-back.webp?v=5-4","./sprites/fox-sit-front.webp?v=5-4",
  "./sprites/cat-sit-back.webp?v=5-4","./sprites/cat-sit-front.webp?v=5-4","./sprites/koala-sit-side.webp?v=5-4",
  "./sprites/owl-sit-front.webp?v=5-4","./sprites/booey-sit-side.webp?v=5-4","./sprites/rabbit-sit-front.webp?v=5-4",
  "./sprites/penguin-sit-back.webp?v=5-4","./sprites/redpanda-sit-back.webp?v=5-4",
  "./sprites/shiba-squat.webp?v=5-4","./sprites/shiba-stretch.webp?v=5-4"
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

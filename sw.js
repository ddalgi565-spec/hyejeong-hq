/* 혜정의 비서실 본부 v6.2 — 피클 완료 현황판 12/06 최신화 · 제이(@jei497) 분담 · 매트 3D 클레이·빈 마루 A* 동선
   network-first, cache fallback. offline에서도 마지막 화면이 열려요. */
const CACHE = "hyejeong-hq-v6-2";
const CORE = [
  "./",
  "./index.html",
  "./house-bg.webp?v=6-0",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./sprites/bear.webp?v=6-0",
  "./sprites/bear-a.webp?v=6-0",
  "./sprites/bear-b.webp?v=6-0",
  "./sprites/bear-side.webp?v=6-0",
  "./sprites/bear-side-a.webp?v=6-0",
  "./sprites/bear-side-b.webp?v=6-0",
  "./sprites/bear-back.webp?v=6-0",
  "./sprites/bear-back-a.webp?v=6-0",
  "./sprites/bear-back-b.webp?v=6-0",
  "./sprites/bear-sit.webp?v=6-0",
  "./sprites/fox.webp?v=6-0",
  "./sprites/fox-a.webp?v=6-0",
  "./sprites/fox-b.webp?v=6-0",
  "./sprites/fox-side.webp?v=6-0",
  "./sprites/fox-side-a.webp?v=6-0",
  "./sprites/fox-side-b.webp?v=6-0",
  "./sprites/fox-back.webp?v=6-0",
  "./sprites/fox-back-a.webp?v=6-0",
  "./sprites/fox-back-b.webp?v=6-0",
  "./sprites/fox-sit.webp?v=6-0",
  "./sprites/shiba.webp?v=6-0",
  "./sprites/shiba-a.webp?v=6-0",
  "./sprites/shiba-b.webp?v=6-0",
  "./sprites/shiba-side.webp?v=6-0",
  "./sprites/shiba-side-a.webp?v=6-0",
  "./sprites/shiba-side-b.webp?v=6-0",
  "./sprites/shiba-back.webp?v=6-0",
  "./sprites/shiba-back-a.webp?v=6-0",
  "./sprites/shiba-back-b.webp?v=6-0",
  "./sprites/shiba-sit.webp?v=6-0",
  "./sprites/penguin.webp?v=6-0",
  "./sprites/penguin-a.webp?v=6-0",
  "./sprites/penguin-b.webp?v=6-0",
  "./sprites/penguin-side.webp?v=6-0",
  "./sprites/penguin-side-a.webp?v=6-0",
  "./sprites/penguin-side-b.webp?v=6-0",
  "./sprites/penguin-back.webp?v=6-0",
  "./sprites/penguin-back-a.webp?v=6-0",
  "./sprites/penguin-back-b.webp?v=6-0",
  "./sprites/penguin-sit.webp?v=6-0",
  "./sprites/rabbit.webp?v=6-0",
  "./sprites/rabbit-a.webp?v=6-0",
  "./sprites/rabbit-b.webp?v=6-0",
  "./sprites/rabbit-side.webp?v=6-0",
  "./sprites/rabbit-side-a.webp?v=6-0",
  "./sprites/rabbit-side-b.webp?v=6-0",
  "./sprites/rabbit-back.webp?v=6-0",
  "./sprites/rabbit-back-a.webp?v=6-0",
  "./sprites/rabbit-back-b.webp?v=6-0",
  "./sprites/rabbit-sit.webp?v=6-0",
  "./sprites/cat.webp?v=6-0",
  "./sprites/cat-a.webp?v=6-0",
  "./sprites/cat-b.webp?v=6-0",
  "./sprites/cat-side.webp?v=6-0",
  "./sprites/cat-side-a.webp?v=6-0",
  "./sprites/cat-side-b.webp?v=6-0",
  "./sprites/cat-back.webp?v=6-0",
  "./sprites/cat-back-a.webp?v=6-0",
  "./sprites/cat-back-b.webp?v=6-0",
  "./sprites/cat-sit.webp?v=6-0",
  "./sprites/koala.webp?v=6-0",
  "./sprites/koala-a.webp?v=6-0",
  "./sprites/koala-b.webp?v=6-0",
  "./sprites/koala-side.webp?v=6-0",
  "./sprites/koala-side-a.webp?v=6-0",
  "./sprites/koala-side-b.webp?v=6-0",
  "./sprites/koala-back.webp?v=6-0",
  "./sprites/koala-back-a.webp?v=6-0",
  "./sprites/koala-back-b.webp?v=6-0",
  "./sprites/koala-sit.webp?v=6-0",
  "./sprites/redpanda.webp?v=6-0",
  "./sprites/redpanda-a.webp?v=6-0",
  "./sprites/redpanda-b.webp?v=6-0",
  "./sprites/redpanda-side.webp?v=6-0",
  "./sprites/redpanda-side-a.webp?v=6-0",
  "./sprites/redpanda-side-b.webp?v=6-0",
  "./sprites/redpanda-back.webp?v=6-0",
  "./sprites/redpanda-back-a.webp?v=6-0",
  "./sprites/redpanda-back-b.webp?v=6-0",
  "./sprites/redpanda-sit.webp?v=6-0",
  "./sprites/owl.webp?v=6-0",
  "./sprites/owl-a.webp?v=6-0",
  "./sprites/owl-b.webp?v=6-0",
  "./sprites/owl-side.webp?v=6-0",
  "./sprites/owl-side-a.webp?v=6-0",
  "./sprites/owl-side-b.webp?v=6-0",
  "./sprites/owl-back.webp?v=6-0",
  "./sprites/owl-back-a.webp?v=6-0",
  "./sprites/owl-back-b.webp?v=6-0",
  "./sprites/owl-sit.webp?v=6-0",
  "./sprites/booey.webp?v=6-0",
  "./sprites/booey-a.webp?v=6-0",
  "./sprites/booey-b.webp?v=6-0",
  "./sprites/booey-side.webp?v=6-0",
  "./sprites/booey-side-a.webp?v=6-0",
  "./sprites/booey-side-b.webp?v=6-0",
  "./sprites/booey-back.webp?v=6-0",
  "./sprites/booey-back-a.webp?v=6-0",
  "./sprites/booey-back-b.webp?v=6-0",
  "./sprites/booey-sit.webp?v=6-0",
  "./sprites/shiba-squat.webp?v=6-0",
  "./sprites/shiba-stretch.webp?v=6-0",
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

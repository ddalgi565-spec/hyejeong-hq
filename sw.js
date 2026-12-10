/* 혜정의 비서실 본부 v7.9 — /quiz 를 새 저장소(ddalgi565-spec/bodycheck)로 이전, 옛 주소는 리다이렉트
   모드별 일체형 3D 씬(일할 때·쉴 때·노는 중) · 씬 위 HTML 배지·말풍선 · 머리 위 아이콘은 떴다 사라짐
   network-first, cache fallback. offline에서도 마지막 화면이 열려요. */
const CACHE = "hyejeong-hq-v7-11";
const CORE = [
  "./",
  "./index.html",
  "./scenes/working.webp?v=74",
  "./scenes/resting.webp?v=74",
  "./scenes/playing.webp?v=74",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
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

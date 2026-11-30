# 혜정의 비서실 본부 (v2)

휴대폰 홈 화면에 추가해 쓰는 미니 비서실 PWA — https://ddalgi565-spec.github.io/hyejeong-hq/

## v2에서 달라진 것
- 3D 하우스가 넓어지고(`house-bg.webp`), 그 위 캔버스에 7마리 캐릭터가 살아 움직입니다.
- 캐릭터 모드: `⏰ 자동(시간대별)` / `💼 일할 때` / `☕ 쉴 때` / `🎈 노는 중`
- 전체 지도에 `📊 방별 진행률` 카드 — 방마다 완료/전체, % 를 한눈에.
- 7개 방: 🎯 지휘실 · 🤖 클로드 · 💪 건강·운동 · 🛍️ 쇼핑·살림 · ☕ 라운지 · 🏋️ 회원관리 · 🎬 Conor Harris
- `🏋️ 회원관리`: PT 회원별 카드(체중·운동 비율·PT 회차·메모) + 함께 쓰기 좋은 PT 앱 링크
- `🎬 Conor Harris`: 유튜브 채널 + 번역 대본/영상 아카이브
- PWA: `manifest.webmanifest`, `sw.js`(network-first 캐시), 아이콘 192/512 → 홈 화면 추가 시 전체 화면

## 파일
- `index.html` — 앱 본체 (단일 파일)
- `house-bg.webp` — 3D 하우스 배경 (1402×1122)
- `manifest.webmanifest`, `sw.js`
- `icon-192.png`, `icon-512.png`

체크·메모·회원 카드는 브라우저 `localStorage`에만 저장되고 외부로 전송되지 않습니다.

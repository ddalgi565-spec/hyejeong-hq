/* 내 몸 사용설명서 — 1분 체크
   문항·채점·결과·공유 카드. 서버 없음, 응답은 브라우저 메모리에만. */
(function () {
  "use strict";

  var Q = window.QUIZ;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var TRACK_ACCENT = { diet: "#7E9B6E", fitness: "#C08A4E", muscle: "#A65D4E" };
  var QUIZ_LEN = 8;
  var LOAD_MS = 2400;

  var S = { track: null, variant: null, answers: {}, qi: 0, result: null, shared: false, cards: {}, kind: "feed" };

  /* ---------------- utils ---------------- */
  function trackById(id) { for (var i = 0; i < Q.tracks.length; i++) if (Q.tracks[i].id === id) return Q.tracks[i]; return null; }
  function typeBase(code) { return Q.types[code]; }
  function contentFor(code, variant) {
    var t = Q.types[code];
    var base = { code: t.code, track: t.track, name: t.name, badge: t.badge, definition: t.definition, oneLine: t.oneLine };
    if (t.variants) {
      var v = t.variants[variant] || t.variants.female;
      for (var k in v) base[k] = v[k];
      base.variant = t.variants[variant] ? variant : "female";
    } else {
      for (var k2 in t) if (k2 !== "variants") base[k2] = t[k2];
    }
    return base;
  }
  function questionsFor(trackId) {
    return Q.trackQuestions[trackId].concat(Q.commonQuestions);
  }
  function hexA(hex, a) {
    var h = hex.replace("#", "");
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; }
  function won(n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function setAccent(hex) {
    document.documentElement.style.setProperty("--accent", hex);
  }

  /* ---------------- views ---------------- */
  function showView(id) {
    $$(".view").forEach(function (v) { v.hidden = v.id !== id; });
    var v = document.getElementById(id);
    v.classList.remove("fadein");
    void v.offsetWidth;
    v.classList.add("fadein");
    document.body.classList.toggle("flow", id === "v-quiz" || id === "v-loading");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }
  function hideSticky() { $("#sticky").classList.remove("show"); document.body.classList.remove("with-sticky"); }

  /* ---------------- intro ---------------- */
  function renderIntroList() {
    var wrap = $("#tl");
    wrap.innerHTML = Q.tracks.map(function (t, i) {
      return '<div class="tl"><span class="no">0' + (i + 1) + '</span><div><div class="tt">' + t.title +
        '</div><div class="ss">' + t.subtitle + '</div></div><span class="dot"></span></div>';
    }).join("");
  }

  /* ---------------- tracks ---------------- */
  function renderTracks() {
    var wrap = $("#tracks");
    wrap.innerHTML = Q.tracks.map(function (t, i) {
      var ac = TRACK_ACCENT[t.id];
      var types = t.typeCodes.map(function (c) { return Q.types[c].name; }).join(" · ");
      return '<button class="tcard" data-track="' + t.id + '" style="--ac:' + ac + '">' +
        '<div class="tc-top"><span class="tc-no">0' + (i + 1) + '</span><span class="tc-types">' + types + '</span></div>' +
        '<div class="tc-title">' + t.title + '</div>' +
        '<div class="tc-sub">' + t.subtitle + '</div>' +
        '<p class="tc-desc">' + t.description + '</p>' +
        '<p class="tc-for"><b>이런 사람</b> ' + t.forWhom + '</p>' +
        '<span class="tc-go">›</span>' +
        '</button>';
    }).join("");
    $$(".tcard", wrap).forEach(function (b) {
      b.addEventListener("click", function () { pickTrack(b.getAttribute("data-track")); });
    });
  }

  /* ---------------- variant ---------------- */
  function renderVariant() {
    var vp = Q.variantPrompt;
    $("#vp-title").textContent = vp.title;
    $("#vp-desc").textContent = vp.description;
    $("#vp-note").textContent = vp.note;
    var wrap = $("#variants");
    wrap.innerHTML = vp.options.map(function (o) {
      var ac = o.id === "female" ? TRACK_ACCENT.diet : TRACK_ACCENT.muscle;
      return '<button class="vcard" data-v="' + o.id + '" style="--ac:' + ac + '">' +
        '<div class="vc-label">' + o.label + '</div>' +
        '<div class="vc-sub">' + o.sub + '</div>' +
        '<p class="vc-desc">' + o.description + '</p>' +
        '</button>';
    }).join("");
    $$(".vcard", wrap).forEach(function (b) {
      b.addEventListener("click", function () { pickVariant(b.getAttribute("data-v")); });
    });
  }

  /* ---------------- flow ---------------- */
  function pickTrack(id) {
    S.track = id;
    S.answers = {};
    S.qi = 0;
    var t = trackById(id);
    setAccent(TRACK_ACCENT[id]);
    if (t.needsVariant && !S.variant) { showView("v-variant"); return; }
    startQuiz();
  }

  function pickVariant(v) {
    S.variant = v;
    startQuiz();
  }

  function startQuiz() {
    var t = trackById(S.track);
    $("#q-track").textContent = t.title + (S.variant && S.track === "muscle" ? " · " + (S.variant === "female" ? "여자편" : "남자편") : "");
    S.qi = 0;
    renderQuestion();
    showView("v-quiz");
    hideSticky();
    syncUrl({ replace: true, keepAnswers: false });
  }

  function renderQuestion() {
    var t = trackById(S.track);
    var qs = questionsFor(S.track);
    var q = qs[S.qi];
    var area = q.area === "diet" ? "식사 패턴" : q.area === "body" ? "몸 상태" : "생활 리듬";
    $("#q-area").textContent = area;
    $("#q-title").textContent = q.title;
    $("#q-hint").textContent = q.hint || "";
    $("#q-now").textContent = S.qi + 1;
    $("#q-bar").style.width = Math.round(((S.qi + 1) / QUIZ_LEN) * 100) + "%";
    var body = $("#q-body");
    body.classList.remove("fadein"); void body.offsetWidth; body.classList.add("fadein");

    var wrap = $("#q-opts");
    wrap.innerHTML = q.options.map(function (o, i) {
      var sel = S.answers[q.id] === o.id ? " sel" : "";
      return '<button class="opt' + sel + '" data-opt="' + o.id + '">' +
        '<span class="ix">' + (i + 1) + '</span><span class="lb">' + o.label + '</span></button>';
    }).join("");
    $$(".opt", wrap).forEach(function (b) {
      b.addEventListener("click", function () { answer(q.id, b.getAttribute("data-opt"), b); });
    });
    setAccent(TRACK_ACCENT[S.track]);
  }

  var lock = false;
  function answer(qid, oid, btn) {
    if (lock) return;
    lock = true;
    S.answers[qid] = oid;
    $$("#q-opts .opt").forEach(function (b) { b.classList.remove("sel"); });
    btn.classList.add("sel");
    saveAnswers();
    setTimeout(function () {
      lock = false;
      if (S.qi < QUIZ_LEN - 1) { S.qi++; renderQuestion(); }
      else finish();
    }, 165);
  }

  function back() {
    if (S.qi > 0) { S.qi--; renderQuestion(); return; }
    var t = trackById(S.track);
    if (t && t.needsVariant) showView("v-variant"); else showView("v-tracks");
  }

  function saveAnswers() {
    try { sessionStorage.setItem("bodymap.answers", JSON.stringify({ track: S.track, variant: S.variant, answers: S.answers })); } catch (e) {}
  }
  function loadAnswers() {
    try {
      var raw = sessionStorage.getItem("bodymap.answers");
      if (!raw) return;
      var d = JSON.parse(raw);
      if (d && d.track && Q.trackQuestions[d.track]) { S.track = d.track; S.variant = d.variant || null; S.answers = d.answers || {}; }
    } catch (e) {}
  }

  function score() {
    var t = trackById(S.track);
    var codes = t.typeCodes;
    var pts = {}; pts[codes[0]] = 0; pts[codes[1]] = 0;
    Q.trackQuestions[S.track].forEach(function (q) {
      var o = null;
      for (var i = 0; i < q.options.length; i++) if (q.options[i].id === S.answers[q.id]) o = q.options[i];
      if (!o) return;
      for (var c in o.points) pts[c] += o.points[c];
    });
    var type = pts[codes[0]] > pts[codes[1]] ? codes[0] : codes[1];
    var total = 0; for (var k in pts) total += pts[k];
    var share = Math.round((pts[type] / (total || 15)) * 100);
    var lvRaw = 0;
    Q.commonQuestions.forEach(function (q) {
      for (var i = 0; i < q.options.length; i++) if (q.options[i].id === S.answers[q.id]) lvRaw += (q.options[i].level || 0);
    });
    var level = lvRaw <= 2 ? 1 : lvRaw <= 5 ? 2 : 3;
    return { type: type, share: share, level: level, points: pts };
  }

  function finish() {
    var r = score();
    S.result = r;
    showView("v-loading");
    var phrases = ["체형 문항 정리하는 중", "식사 패턴 맞춰보는 중", "4주 루틴 고르는 중"];
    var i = 0;
    $("#load-txt").textContent = phrases[0];
    var iv = setInterval(function () {
      i++;
      if (i > 2) return;
      $("#load-txt").style.opacity = 0;
      setTimeout(function () { $("#load-txt").textContent = phrases[i]; $("#load-txt").style.opacity = 1; }, 180);
    }, 780);
    setTimeout(function () { clearInterval(iv); renderResult(); }, LOAD_MS);
  }

  /* ---------------- result ---------------- */
  function levelLabel(n) {
    for (var i = 0; i < Q.levelLabels.length; i++) if (Q.levelLabels[i].level === n) return Q.levelLabels[i];
    return Q.levelLabels[1];
  }

  function renderResult() {
    var r = S.result || (function () { var x = score(); S.result = x; return x; })();
    var c = contentFor(r.type, S.variant || "female");
    var tr = trackById(c.track);
    var ac = TRACK_ACCENT[c.track];
    setAccent(ac);
    var lv = levelLabel(r.level);

    var html = '';
    html += '<div class="r-top">' +
      '<button class="back" id="r-back">← ' + (S.shared ? "체크 시작하기" : "처음으로") + '</button>' +
      (S.shared ? '<span class="chip">공유받은 결과</span>' : '<span class="chip">' + tr.title + ' · 8문항</span>') +
      '</div>';

    html += '<div class="r-head">' +
      '<span class="r-badge" style="background:' + hexA(ac, .13) + ';color:' + ac + '">' + c.badge + '</span>' +
      '<h1 class="r-name">' + c.name + '</h1>' +
      '<div class="r-meta">' +
        '<div class="r-idxwrap"><span class="lb">지수</span><div class="r-idx" style="color:' + ac + '"><b>' + r.share + '</b><span>%</span></div></div>' +
        '<div class="r-lv"><div class="lv-name">' + lv.label + '</div><div class="lv-bar">' +
          [1, 2, 3].map(function (n) { return '<i class="' + (n <= r.level ? "on" : "") + '"></i>'; }).join("") +
        '</div></div>' +
      '</div>' +
      '<p class="r-quote">' + (r.share < 60 ? "두 성향이 반반이라, 4주는 둘 다 조금씩 넣었습니다. " : "") + c.oneLine + '</p>' +
      '</div>';

    // 01 지금 내 몸
    html += sec("01", "지금 내 몸", '<div class="body-note">' + c.bodyNote + '</div>' +
      (c.targets ? '<div class="tg">' +
        '<div class="tg-row"><span>단백질</span><b>' + c.targets.protein + '</b></div>' +
        '<div class="tg-row"><span>열량</span><b>' + c.targets.kcal + '</b></div>' +
        '<div class="tg-row"><span>볼륨</span><b>' + c.targets.volume + '</b></div>' +
        '</div>' : ""));

    // 02 1분 처방
    html += sec("02", "1분 처방", '<div class="card rx">' + c.prescription.map(function (p) {
      return '<div class="rx-row"><div class="rx-k' + (p.title.indexOf("하지 말") === 0 ? " warn" : "") + '">' + p.title + '</div><div class="rx-v">' + p.text + '</div></div>';
    }).join("") + '</div>');

    // 03 현직 트레이너
    html += sec("03", "현직 트레이너", '<div class="coach"><div class="who"><i></i>현직 트레이너</div>' +
      c.coach.map(function (p) { return '<p>' + p + '</p>'; }).join("") + '</div>');

    // 04 4주 루틴 (전체 공개)
    html += sec("04", "4주 루틴", '<div class="routine">' + c.routine.map(function (w) {
      return '<div class="wk"><span class="w">' + w.week + '</span>' +
        '<div><div class="wt">' + w.title + '</div><div class="wx">' + w.text + '</div></div></div>';
    }).join("") + '</div>' +
      '<div class="routine-foot"><span>1주차부터 4주차까지 <b>전부 열어 뒀습니다</b></span><button class="mini-link" id="peek-pdf">PDF로 보기 ›</button></div>');

    // 05 식단 포인트
    html += sec("05", "식단 포인트", '<ul class="diet">' + c.diet.map(function (d) { return '<li>' + d + '</li>'; }).join("") + '</ul>');

    // 06 30초 셀프 체크
    html += sec("06", "30초 셀프 체크", '<div class="checks" id="checks">' + c.selfCheck.map(function (s, i) {
      return '<button class="check" data-i="' + i + '"><span class="bx">✓</span><span>' + s + '</span></button>';
    }).join("") + '</div>');

    // 07 가이드 PDF (무료)
    html += sec("07", "가이드 PDF", '<div class="pdfcard">' +
      '<div class="pc-eye">무료 · 14쪽</div>' +
      '<div class="pc-title">' + c.pdf.title + '</div>' +
      '<div class="pc-meta">4주 루틴표 · 아침 단백질 메뉴 · 체크리스트</div>' +
      '<div class="thumbs" id="thumbs">' +
        [1, 2, 3].map(function (n) { return '<button data-page="' + n + '"><img src="guides/preview/p' + n + '.jpg" alt="가이드 ' + n + '쪽 미리보기"></button>'; }).join("") +
      '</div>' +
      '<div class="pc-buy"><button class="btn btn-cream" id="pdf-open">가이드 PDF 열기</button></div>' +
      '<div class="pc-note">위에 정리한 4주 루틴을 한 장씩 넘겨 보게 묶어 둔 PDF입니다. ‘일자등 3년차’ 편으로 만든 예시라 다른 유형은 화면의 4주 루틴을 그대로 보시면 됩니다.</div>' +
      '</div>');

    // 08 슬롯
    html += sec("08", "이 루틴에 쓰는 것들",
      '<p class="disclaimer">가격 확인은 검색으로 연결됩니다. 지금은 브랜드 계약 전이라 제품 이미지는 쓰지 않았습니다.</p>' +
      '<div class="slots">' + c.affiliates.map(function (a) {
        var q = encodeURIComponent(a.examples.split(",")[0].split("(")[0].trim());
        return '<a class="slot" href="https://search.shopping.naver.com/search/all?query=' + q + '" target="_blank" rel="noopener nofollow sponsored">' +
          '<div class="si"><div class="sc">' + a.slot + ' · ' + a.category + '</div><div class="sn">' + a.examples + '</div><div class="sh">' + a.hook + '</div></div>' +
          '<span class="sr">가격 확인</span></a>';
      }).join("") + '</div>');

    // actions
    html += '<div class="r-actions"><button class="btn btn-primary" id="r-save">결과 카드 저장</button>' +
      '<button class="btn btn-ghost" id="r-copy" style="flex:.75">링크 복사</button></div>' +
      '<button class="retake" id="r-retake">다른 트랙으로 다시 해보기 ›</button>';

    // 09 더 보기 (블로그·인스타)
    html += sec("09", "더 보기", '<div class="follow">' +
      '<a class="fl" href="https://blog.naver.com/ddalgi565" target="_blank" rel="noopener">' +
      '<span class="fi">B</span><div><div class="ft">블로그 · 슬로우아카이브</div>' +
      '<div class="fd">체형·운동 루틴과 식단 기록을 모아 둔 곳</div></div><span class="fa">›</span></a>' +
      '<a class="fl" href="https://www.instagram.com/exjung_i/" target="_blank" rel="noopener">' +
      '<span class="fi">IG</span><div><div class="ft">인스타그램 @exjung_i</div>' +
      '<div class="fd">짧은 운동 팁과 매일의 기록</div></div><span class="fa">›</span></a>' +
      '</div>');

    $("#result").innerHTML = html;

    // wire
    $("#r-back").addEventListener("click", function () { S.shared = false; syncUrl({ clear: true }); showView("v-intro"); hideSticky(); });
    $("#r-retake").addEventListener("click", function () { S.shared = false; syncUrl({ clear: true }); renderTracks(); showView("v-tracks"); hideSticky(); });
    $("#r-save").addEventListener("click", openSheet);
    $("#r-copy").addEventListener("click", copyLink);
    $("#peek-pdf").addEventListener("click", openPdf);
    $("#pdf-open").addEventListener("click", openPdf);
    $$("#thumbs button").forEach(function (b) { b.addEventListener("click", openPdf); });
    $$("#checks .check").forEach(function (b) {
      b.addEventListener("click", function () { b.classList.toggle("on"); });
    });

    $$(".sec .mdots").forEach(function () {});

    showView("v-result");
    syncUrl({ replace: true });
    setTimeout(function () { $("#sticky").classList.add("show"); document.body.classList.add("with-sticky"); }, 600);
  }

  function sec(no, title, body) {
    return '<div class="sec"><div class="sec-h"><span class="no">' + no + '</span><span class="tt">' + title + '</span><span class="rule"></span></div>' + body + '</div>';
  }

  function openPdf() { window.open(Q.guide.file, "_blank", "noopener"); }

  function copyLink() {
    var url = location.href;
    var done = function () { toastBar("링크를 복사했습니다"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback);
    else fallback();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = url; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function toastBar(msg) {
    var t = el('<div class="toast">' + msg + "</div>");
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("on"); }, 10);
    setTimeout(function () { t.classList.remove("on"); setTimeout(function () { t.remove(); }, 250); }, 1900);
  }

  /* ---------------- url ---------------- */
  function syncUrl(opts) {
    opts = opts || {};
    var p = new URLSearchParams(location.search);
    if (opts.clear) {
      ["track", "type", "s", "lv", "v"].forEach(function (k) { p.delete(k); });
    } else if (S.result) {
      p.set("track", S.track);
      p.set("type", S.result.type);
      p.set("s", S.result.share);
      p.set("lv", S.result.level);
      if (S.track === "muscle" && S.variant) p.set("v", S.variant); else p.delete("v");
    } else if (S.track) {
      p.set("track", S.track);
      if (S.track === "muscle" && S.variant) p.set("v", S.variant);
      ["type", "s", "lv"].forEach(function (k) { p.delete(k); });
    }
    var qs = p.toString();
    var url = location.pathname + (qs ? "?" + qs : "");
    if (opts.replace !== false) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
  }

  /* ---------------- share card ---------------- */
  var imgCache = {};
  function loadImg(src) {
    return new Promise(function (res, rej) {
      if (imgCache[src]) return res(imgCache[src]);
      var im = new Image();
      im.onload = function () { imgCache[src] = im; res(im); };
      im.onerror = rej;
      im.src = src;
    });
  }

  function wrapLines(ctx, text, maxW, maxLines) {
    var words = text.split(" ");
    var lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(test).width <= maxW || !cur) cur = test;
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
    }
    return lines;
  }

  function drawCard(kind, c, share) {
    var W = 1080, H = kind === "story" ? 1920 : 1350;
    var s = H / 1920;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    var src = kind === "story" ? "img/card-wood-1080x1920.jpg" : "img/card-wood-1080x1350.jpg";
    return loadImg(src).then(function (im) {
      g.drawImage(im, 0, 0, W, H);
      var grd = g.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, "rgba(255,252,246,.46)");
      grd.addColorStop(.5, "rgba(255,251,244,.30)");
      grd.addColorStop(1, "rgba(255,249,240,.14)");
      g.fillStyle = grd; g.fillRect(0, 0, W, H);

      var M = 96;
      var INK = "#241E19", SUB = "#6B6157", WOOD = "#7A5740";
      g.textBaseline = "alphabetic";

      // wordmark
      g.fillStyle = INK;
      g.font = "600 " + Math.round(34 * s) + "px Pretendard, sans-serif";
      g.fillText("내 몸 사용설명서", M, 0.104 * H);
      g.textAlign = "right";
      g.fillStyle = SUB;
      g.font = "400 " + Math.round(30 * s) + "px Pretendard, sans-serif";
      g.fillText("현직 트레이너", W - M, 0.104 * H);
      g.textAlign = "left";

      g.fillStyle = "rgba(36,30,25,.30)";
      g.fillRect(M, 0.122 * H, W - M * 2, Math.max(2, 2 * s));

      // track line
      g.fillStyle = WOOD;
      g.font = "600 " + Math.round(32 * s) + "px Pretendard, sans-serif";
      var trTitle = trackById(c.track).title;
      g.fillText(trTitle, M, 0.165 * H);
      var tw = g.measureText(trTitle).width;
      g.fillStyle = "rgba(36,30,25,.30)";
      g.fillRect(M + tw + 22 * s, 0.1525 * H, Math.max(1, s), 24 * s);
      g.fillStyle = SUB;
      g.font = "400 " + Math.round(30 * s) + "px Pretendard, sans-serif";
      g.fillText(c.badge, M + tw + 44 * s, 0.165 * H);

      // name
      var nameLen = c.name.replace(/\s/g, "").length;
      var ns = nameLen <= 6 ? 150 : nameLen <= 8 ? 132 : 116;
      g.fillStyle = INK;
      g.font = "700 " + Math.round(ns * s) + "px Pretendard, sans-serif";
      if ("letterSpacing" in g) g.letterSpacing = Math.round(-5 * s) + "px";
      var nameLines = wrapLines(g, c.name, W - M * 2, 2);
      var lh = ns * 1.12 * s;
      var y = 0.245 * H + ns * 0.78 * s;
      nameLines.forEach(function (ln) { g.fillText(ln, M, y); y += lh; });
      if ("letterSpacing" in g) g.letterSpacing = "0px";

      var ruleY = 0.385 * H;
      g.fillStyle = "rgba(36,30,25,.30)";
      g.fillRect(M, ruleY, W - M * 2, Math.max(2, 2 * s));

      // index
      g.fillStyle = SUB;
      g.font = "400 " + Math.round(30 * s) + "px Pretendard, sans-serif";
      g.fillText("지수", M, ruleY + 0.042 * H);
      g.fillStyle = WOOD;
      g.font = "800 " + Math.round(196 * s) + "px Pretendard, sans-serif";
      if ("letterSpacing" in g) g.letterSpacing = Math.round(-8 * s) + "px";
      var numTxt = String(share);
      var numY = ruleY + 0.183 * H;
      g.fillText(numTxt, M, numY);
      if ("letterSpacing" in g) g.letterSpacing = "0px";
      var nw = g.measureText(numTxt).width;
      g.font = "600 " + Math.round(60 * s) + "px Pretendard, sans-serif";
      g.fillText("%", M + nw + 4 * s, numY);

      // one line
      g.fillStyle = "#332B25";
      g.font = "500 " + Math.round(47 * s) + "px Pretendard, sans-serif";
      if ("letterSpacing" in g) g.letterSpacing = Math.round(-2 * s) + "px";
      var qLines = wrapLines(g, c.oneLine, W - M * 2 - 10, 3);
      var qy = ruleY + 0.315 * H;
      qLines.forEach(function (ln) { g.fillText(ln, M, qy); qy += 0.0375 * H; });
      if ("letterSpacing" in g) g.letterSpacing = "0px";

      // footer
      var fy = 0.945 * H;
      g.fillStyle = "rgba(36,30,25,.26)";
      g.fillRect(M, fy - 0.032 * H, W - M * 2, Math.max(2, 2 * s));
      g.fillStyle = INK;
      g.font = "500 " + Math.round(29 * s) + "px Pretendard, sans-serif";
      g.fillText((c.shareCopy && c.shareCopy[0]) || ("나는 '" + c.name + "'"), M, fy);
      g.textAlign = "right";
      g.fillStyle = SUB;
      g.font = "400 " + Math.round(25 * s) + "px Pretendard, sans-serif";
      g.fillText("1분 체크 · 내 몸 사용설명서", W - M, fy);
      g.textAlign = "left";

      return cv.toDataURL("image/jpeg", 0.92);
    });
  }

  function openSheet() {
    var r = S.result; if (!r) return;
    var c = contentFor(r.type, S.variant || "female");
    $("#sheet").classList.add("open");
    renderPrev(c, r);
  }
  function closeSheet() { $("#sheet").classList.remove("open"); }

  function renderPrev(c, r) {
    var kind = S.kind;
    var key = c.code + "_" + (c.variant || "") + "_" + kind + "_" + r.share;
    $("#prev-img").src = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    var set = function (url) {
      S.cards[kind] = url;
      $("#prev-img").src = url;
    };
    if (S.cards[key]) return set(S.cards[key]);
    document.fonts.ready.then(function () {
      drawCard(kind, c, r.share).then(function (url) { S.cards[key] = url; if (S.kind === kind) set(url); });
    });
  }

  function download() {
    var url = S.cards[S.kind];
    if (!url) return;
    var a = document.createElement("a");
    a.href = url;
    a.download = "내몸사용설명서_" + S.result.type + "_" + S.kind + ".jpg";
    document.body.appendChild(a); a.click(); a.remove();
    toastBar("이미지를 저장했습니다");
  }

  function shareCard() {
    var url = S.cards[S.kind];
    var text = "나는 '" + contentFor(S.result.type, S.variant || "female").name + "' — " + contentFor(S.result.type, S.variant || "female").definition;
    if (url && navigator.canShare) {
      fetch(url).then(function (r) { return r.blob(); }).then(function (blob) {
        var f = new File([blob], "bodymap.jpg", { type: "image/jpeg" });
        if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f], text: text });
        return navigator.share({ text: text, url: location.href });
      }).catch(function () { copyLink(); });
    } else if (navigator.share) {
      navigator.share({ text: text, url: location.href }).catch(function () {});
    } else copyLink();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    renderIntroList();
    renderTracks();
    renderVariant();

    $("#start").addEventListener("click", function () { renderTracks(); showView("v-tracks"); });
    $("#back-intro").addEventListener("click", function () { showView("v-intro"); });
    $("#back-tracks").addEventListener("click", function () { S.variant = null; showView("v-tracks"); });
    $("#q-back").addEventListener("click", back);
    $("#st-save").addEventListener("click", openSheet);
    $("#st-retake").addEventListener("click", function () { S.shared = false; syncUrl({ clear: true }); renderTracks(); showView("v-tracks"); hideSticky(); });
    $$("[data-close]").forEach(function (b) { b.addEventListener("click", closeSheet); });
    $$("#sheet .tabs button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("#sheet .tabs button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        S.kind = b.getAttribute("data-kind");
        if (S.result) renderPrev(contentFor(S.result.type, S.variant || "female"), S.result);
      });
    });
    $("#dl").addEventListener("click", download);
    $("#sh").addEventListener("click", shareCard);

    // deep link / shared result
    var p = new URLSearchParams(location.search);
    var track = p.get("track"), v = p.get("v"), type = p.get("type"), sh = p.get("s"), lv = p.get("lv");
    if (type && Q.types[type] && sh) {
      S.track = Q.types[type].track;
      S.variant = v || null;
      S.shared = true;
      S.result = { type: type, share: parseInt(sh, 10) || 50, level: parseInt(lv, 10) || 2 };
      setAccent(TRACK_ACCENT[S.track]);
      renderResult();
      return;
    }
    if (track && Q.trackQuestions[track]) {
      S.track = track;
      S.variant = v || null;
      if (track === "muscle" && !v) { setAccent(TRACK_ACCENT.muscle); showView("v-variant"); return; }
      startQuiz();
      return;
    }
    showView("v-intro");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

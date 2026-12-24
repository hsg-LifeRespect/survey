/* 공통 스크립트: 통계(GoatCounter), 글자 크기, 머리글의 도움받기 창, 연락처 상자, 사이트 간 이동 집계
   통계에 보이는 한글 이름은 shared/config.js 의 STAT_NAMES 에서 고칩니다. */
(function () {
  var CFG = window.SITE_CONFIG;
  var C = window.Common = {};
  var NAMES = CFG.STAT_NAMES || {}, PAGES = NAMES.PAGES || {}, FROM = NAMES.FROM || {}, REFS = NAMES.REF || {};

  C.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---- 지금 화면: home(처음 화면) · maeum · shim · chat · apply ---- */
  C.page = (function () {
    var p = location.pathname, m = p.match(/\/(maeum|shim|chat|apply)\/(?:index\.html)?$/);
    return m ? m[1] : (/\/(?:index\.html)?$/.test(p) ? "home" : "");
  })();
  C.pageName = function (k) { return PAGES[k] || k || location.pathname; };

  /* ---- 어디서 왔는지: 사이트 안 링크는 ?from=, 홍보물·QR 코드 링크는 ?ref= ---- */
  var qs = null; try { qs = new URLSearchParams(location.search); } catch (e) {}
  function q(k) { return (qs && qs.get(k)) || ""; }
  C.from = q("from").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30);
  C.ref = q("ref").replace(/[^0-9A-Za-z가-힣ㄱ-ㅣ ._()-]/g, "").trim().slice(0, 30);
  /* 예전 주소(?ref=maeum-result 처럼 사이트 안 이름)로 들어와도 사이트 안 이동으로 봅니다. */
  if (!C.from && FROM[C.ref.toLowerCase()]) { C.from = C.ref.toLowerCase(); C.ref = ""; }
  C.fromName = function (k) { return FROM[k] || k || "알 수 없음"; };

  /* ---- 바로 이전 화면으로 ----
     화면이 바뀔 때마다 브라우저 기록에 한 칸씩 쌓습니다. 그래서 화면의 ← · ✕ · '이전'과 휴대폰의 뒤로가기가 모두 똑같이 바로 이전 화면으로 갑니다.
     기록에는 몇 번째 칸인지(d)와 문항 번호 같은 '자리'만 적습니다. 고른 답, 점수, 적은 내용은 적지 않습니다.
       C.back(up)    바로 이전 화면으로
       C.leave(up)   이 페이지에 들어오기 전 화면으로 한 번에 (구름이의 ✕ 처럼)
       N.push(o)     새 화면으로 넘어갈 때 한 칸 쌓기      N.set(o)  쌓지 않고 지금 칸의 자리만 고쳐 적기
       N.to(n, up)   n칸 앞의 화면으로 한 번에 (검진 결과 → 검진 목록)
       N.on(s, dir)  칸이 바뀌면 불리는 함수. 페이지마다 정합니다. s 는 지금 칸, dir 은 "back" 또는 "next"
     up 은 돌아갈 화면이 사이트 안에 없을 때(QR 코드로 바로 열었거나 새 창) 대신 갈 곳입니다. "../" 는 다른 페이지, "#" 은 그 페이지의 첫 화면 */
  var H = window.history, N = C.nav = { on: null, y: 0 }, ys = {}, seq = 0, moving = 0, since = 0, goal = "";
  var SHEET = { open: false, under: "", show: null, hide: null }; /* 도움받기 창(mountTop 이 채웁니다) */
  function cell(o, d) { var s = {}, k; for (k in o) s[k] = o[k]; s.d = d; s.k = Date.now().toString(36) + (++seq); return s; }
  function write(s, how) { try { H[how](s, ""); } catch (e) {} }
  var cur = H.state && H.state.k ? H.state : null;
  if (!cur) { cur = cell({}, 0); write(cur, "replaceState"); }
  /* 바로 앞 칸이 이 사이트의 화면인지: 사이트 안 링크로 들어왔을 때만 참. 파일로 연 시안에는 referrer 가 없어 ?from= 으로 봅니다 */
  var ROOT = location.href.split(/[?#]/)[0].replace(/(?:(?:maeum|shim|chat|apply)\/)?(?:index\.html)?$/, "");
  var inSite = H.length > 1 && (location.protocol === "file:" ? !!C.from : document.referrer.indexOf(ROOT) === 0);
  var UPS = { maeum: ["../maeum/", "마음 검진"], shim: ["../shim/", "숨쉼 첫 화면"], chat: ["../chat/", "구름이"] }, up0 = UPS[C.from.replace(/^box-/, "").split("-")[0]];
  if (!up0 || C.from.replace(/^box-/, "").split("-")[0] === C.page) up0 = ["../", "처음 화면"];
  C.up = up0[0];

  function arrive() { clearTimeout(moving); moving = 0; }
  function instead(up) {
    up = up || C.up;
    if (typeof up === "function") { up(); return; }
    if (up.charAt(0) === "#") {
      cur = cell({}, cur.d); try { H.replaceState(cur, "", up === "#" ? location.pathname + location.search : up); } catch (e) {}
      N.y = 0; if (N.on) N.on(cur, "back"); return;
    }
    var a = document.createElement("a"); a.href = up; if (a.protocol === "file:" && /\/$/.test(a.pathname)) a.pathname += "index.html";
    location.replace(a.href);
  }
  function run(n, up) {
    /* 빠르게 두 번 눌러도 한 번만 움직입니다. 눌렀는데 그대로인 브라우저라면, 다시 누르거나 3초가 지났을 때 up 으로 갑니다 */
    if (moving) { if (Date.now() - since < 700) return; arrive(); instead(up); return; }
    since = Date.now(); moving = setTimeout(function () { arrive(); instead(up); }, 3000); H.go(n);
  }
  window.addEventListener("pagehide", arrive);
  N.state = function () { return cur; };
  N.push = function (o) {
    if (SHEET.open) { SHEET.hide(); cur = cell(o || {}, cur.d); write(cur, "replaceState"); return; }
    ys[cur.k] = window.scrollY; cur = cell(o || {}, cur.d + 1); write(cur, "pushState");
  };
  N.set = function (o) { var k = cur.k; cur = cell(o || {}, cur.d); cur.k = k; write(cur, "replaceState"); };
  N.to = function (n, up) {
    if (n <= cur.d) { if (n > 0) run(-n, up); }
    else if (cur.d > 0) { goal = up || C.up; run(-cur.d, up); }
    else instead(up);
  };
  C.canBack = function () { return cur.d > 0 || inSite; };
  C.back = function (up) { if (C.canBack()) run(-1, up); else instead(up); };
  C.leave = function (up) { if (inSite) run(-(cur.d + 1), up); else N.to(cur.d + 1, up); };
  function moved() {
    var s = H.state, was = cur;
    if (!s || !s.k) { ys[cur.k] = window.scrollY; s = cell({}, cur.d + 1); write(s, "replaceState"); } /* #링크를 눌러 새로 쌓인 칸 */
    if (s.k === cur.k) return; /* 한 번 움직일 때 popstate 와 hashchange 가 함께 오므로 한 번만 받습니다 */
    arrive(); cur = s;
    if (goal) { var g = goal; goal = ""; instead(g); return; }
    if (SHEET.open && !s.sheet) { SHEET.hide(); if (s.k === SHEET.under) return; }
    if (s.sheet && SHEET.show) { SHEET.show(); return; }
    var back = s.d < was.d; N.y = back ? ys[s.k] || 0 : 0;
    if (N.on) N.on(s, back ? "back" : "next");
  }
  window.addEventListener("popstate", moved); window.addEventListener("hashchange", moved);
  /* 화면 맨 위의 '← 이전 화면'. 이전 화면이 없는 사람에게는 실제로 가는 곳의 이름을 보여 줍니다 */
  C.backHtml = function (up, name) { return '<a class="back" data-up="1" href="' + C.esc(up || C.up) + '"><span aria-hidden="true">←</span> ' + C.esc(C.canBack() ? "이전 화면" : name || up0[1]) + "</a>"; };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-up]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); C.back(a.getAttribute("href"));
  });

  /* ---- 상담 신청: 받는 곳 읽기 ----
     config.js 의 APPLY 에 적은 값을 링크에 쓸 수 있는 모양으로 바꿉니다. 하이픈, 띄어쓰기, 주소를 통째로 적은 것도 알아듣습니다.
     알아볼 수 없는 값(숫자가 빠진 번호 등)은 쓰지 않고, 시안을 여는 담당자에게만 신청 화면에서 알려 줍니다(applyBad). */
  var AP = CFG.APPLY || {};
  C.applyBad = [];
  C.applyTo = (function () {
    function text(v) { return String(v == null ? "" : v).trim(); }
    function bad(name, v, tip) { C.applyBad.push({ name: name, value: v, tip: tip }); return ""; }
    var sms = text(AP.SMS_NUMBER), n = sms.replace(/[^0-9+]/g, ""), local = n.replace(/^\+82/, "0");
    if (sms && !/^(010\d{8}|01[16789]\d{7,8}|0[2-7]\d{7,9}|1[5-8]\d{6})$/.test(local)) n = bad("문자 번호", sms, "예: 010-1234-5678");
    var kakao = text(AP.KAKAO_CHANNEL_ID), k = kakao.replace(/^(https?:\/\/)?pf\.kakao\.com\//i, "").replace(/[/?#].*$/, "");
    if (kakao && !/^_[A-Za-z0-9]+$/.test(k)) k = bad("카카오톡 채널", kakao, "채널 주소 https://pf.kakao.com/_AbCdE 를 그대로 적어 주세요");
    var insta = text(AP.INSTAGRAM_ID), i = insta.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");
    if (insta && !/^[A-Za-z0-9._]{1,30}$/.test(i)) i = bad("인스타그램 계정", insta, "예: hs_maum");
    return { sms: n, kakao: k, instagram: i };
  })();
  /* ---- 상담 신청: 지금 어디까지 되는지(applyMode) ----
     send   받는 곳이 있음. 센터로 보낼 수 있습니다
     draft  받는 곳이 비어 있음. 적은 정보로 글을 만들어 주는 데까지만 합니다. 센터로 보낸 줄 잘못 알지 않게 버튼과 안내 글이 다릅니다
     ""     숨김 (config.js 의 APPLY.ON 이 false)
     주소로 바꿔 보기(받는 곳이 비어 있을 때만, 그 창에서만): ?apply=preview 받는 곳을 넣은 뒤의 모습 · ?apply=off 숨긴 모습 · ?apply=on 되돌리기 */
  C.applyReady = !!(C.applyTo.sms || C.applyTo.kakao || C.applyTo.instagram);
  C.local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var applyView = (function () {
    var v = q("apply"), known = v === "preview" || v === "off";
    try {
      if (known) sessionStorage.setItem("applyPreview", v); else if (v === "on") sessionStorage.removeItem("applyPreview");
      return sessionStorage.getItem("applyPreview") || "";
    } catch (e) { return known ? v : ""; }
  })();
  C.applyPreview = !C.applyReady && applyView === "preview";
  C.applyMode = AP.ON === false ? "" : C.applyReady || C.applyPreview ? "send" : applyView === "off" ? "" : "draft";
  C.applyOn = !!C.applyMode;
  /* 지금 상태에 맞는 글: BUTTON · SHORT · NOTE · NOTE_URGENT */
  var DRAFT = AP.DRAFT || { BUTTON: "상담 신청 문자 만들기", SHORT: "문자 만들기" };
  C.applyText = function (k) { return (C.applyMode === "draft" ? DRAFT : AP)[k] || ""; };
  /* now: 위급 신호가 나온 화면에서 갈 때 true. 신청 화면 맨 위에 전화 안내가 먼저 나옵니다.
     # 뒤의 글자는 서버나 통계로 전송되지 않아, 어떤 결과였는지 밖으로 나가지 않습니다. */
  C.applyHref = function (from, now) { return (C.page === "home" ? "" : "../") + "apply/?from=" + from + (C.applyPreview ? "&apply=preview" : "") + (now ? "#now" : ""); };

  /* ---- 압축을 푼 폴더에서 더블클릭으로 연 시안 ----
     인터넷에서는 apply/ 로 끝나는 주소에 서버가 index.html 을 보여 주지만, 내 컴퓨터의 파일 주소(file:)에서는 파일 목록이 나옵니다.
     그래서 파일 주소일 때만, 누르는 순간 링크 끝에 index.html 을 붙입니다. 실제 사이트의 주소는 그대로입니다. */
  if (location.protocol === "file:") ["click", "auxclick"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (a && a.protocol === "file:" && /\/$/.test(a.pathname)) a.pathname += "index.html";
    }, true);
  });

  /* ---- 통계: 방문 수와 버튼 횟수만. 답변이나 개인 정보는 보내지 않습니다. ---- */
  C.statsOn = !!CFG.GC_CODE;
  var waiting = [];
  function send(path, title) {
    try { window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) {}
  }
  if (C.statsOn) {
    /* 화면 방문은 주소(/maeum/) 대신 한글 화면 이름(/구름마음)으로 셉니다. */
    window.goatcounter = window.goatcounter || {};
    window.goatcounter.path = function (p) { return PAGES[C.page] ? "/" + PAGES[C.page] : p; };
    var s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", "https://" + CFG.GC_CODE + ".goatcounter.com/count");
    /* 통계 스크립트가 늦게 오면, 그 전에 생긴 집계는 기다렸다가 함께 보냅니다. */
    s.onload = function () { var w = waiting; waiting = []; w.forEach(function (v) { send(v[0], v[1]); }); };
    document.head.appendChild(s);
  }
  C.track = function (path, title) {
    if (!C.statsOn) return;
    if (window.goatcounter && window.goatcounter.count) send(path, title);
    else waiting.push([path, title]);
  };
  var memo = {};
  C.once = function (key) {
    try { if (sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, "1"); return true; }
    catch (e) { if (memo[key]) return false; memo[key] = 1; return true; }
  };
  C.trackOnce = function (key, title) { if (C.once(key)) C.track(key, title); };

  /* ---- 작은 그림 글자(전화·문자) ---- */
  var ICONS = {
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
    msg: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 3.5V6a2 2 0 0 1 2-2zm3 6.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/></svg>'
  };
  C.icon = function (k) { return ICONS[k] || ""; };

  /* ---- 글자 크기: 보통 · 크게 · 아주 크게 (모든 화면이 같은 설정을 씁니다) ---- */
  var FS_NAMES = ["보통", "크게", "아주 크게"];
  function getFs() { try { return Math.min(2, Math.max(0, Number(localStorage.getItem("fs")) || 0)); } catch (e) { return 0; } }
  function setFs(v) {
    var r = document.documentElement;
    if (v === 0) r.removeAttribute("data-fs"); else r.setAttribute("data-fs", String(v));
    document.querySelectorAll(".fsmenu button[data-fs]").forEach(function (b) { b.setAttribute("aria-pressed", String(Number(b.dataset.fs) === v)); });
    document.querySelectorAll(".fsb").forEach(function (b) { b.setAttribute("aria-label", "글자 크기: 지금 " + FS_NAMES[v]); });
  }
  C.initFs = function () { setFs(getFs()); };
  setFs(getFs()); /* 화면이 그려지기 전에 저장된 크기를 먼저 적용 */

  /* ---- 연락처 상자: 119 한 줄 → 109(전화·문자, 마들랜) → 1577-0199 → 센터 ----
     opt.order  ["suicide-109", "center", ...] 처럼 보여 줄 순서 (없으면 config 순서). "apply"를 적으면, 센터로 문자를 보낼 수 있을 때만 그 자리에 센터가 옵니다
     opt.title  상자 제목 (없으면 기본 문구, false면 제목 없음)
     opt.lead   제목 아래 한 줄
     opt.notes  { "center": "센터 아래에 붙일 한 줄" } 처럼 번호마다 덧붙일 안내
     opt.e119   false 면 119 줄을 빼고 번호만 (생활 문제 안내처럼 위급과 관계없는 자리)
     opt.fold   true 면 '상담 연락처 명단' 한 줄만 보이고, 누르면 119를 포함한 모든 번호가 그 아래에 한꺼번에 나옵니다(첫 화면들, 구름이).
                검진 결과, 안전 확인 뒤, '도움받기' 창은 접지 않습니다
     opt.open   접은 명단을 처음부터 펼쳐 둘지 (구름이 '더 무거워졌어요')
     opt.say    접은 명단을 펼쳤을 때 맨 위에 나오는 한 줄 (구름이의 '첫마디' 안내)
     opt.text   true 면 문자 버튼을 전화 버튼보다 먼저 (통화가 부담스럽다고 답한 사람)
     opt.apply  센터의 문자 신청(또는 문자 만들기) 버튼. false 면 넣지 않음, { from: "출발 화면 이름", now: 위급이면 true } 로 바꿀 수 있음 */
  var ALL = CFG.CONTACTS.concat(CFG.MORE_CONTACTS || []);
  C.helpHtml = function (opt) {
    opt = opt || {};
    var list = CFG.CONTACTS, fold = !!opt.fold;
    var ap = opt.apply === false || !C.applyOn || C.page === "apply" ? null : (opt.apply || {});
    if (opt.order) list = opt.order.map(function (k) { return k === "apply" && ap && C.applyMode === "send" ? "center" : k; })
      .filter(function (k, i, all) { return all.indexOf(k) === i; })
      .map(function (k) { return ALL.filter(function (c) { return c.key === k; })[0]; }).filter(Boolean);
    var askNote = ap ? C.applyText(ap.now ? "NOTE_URGENT" : "NOTE") : "";
    var E = CFG.EMERGENCY, M = CFG.MADLAN;
    var title = opt.title === false ? "" : '<h2 class="htitle">' + C.esc(opt.title || "지금 많이 힘들다면 혼자 견디지 않아도 돼요") + "</h2>";
    if (fold) return '<div class="hcard' + (opt.compact ? " compact" : "") + '">' + title + (opt.lead ? '<p class="hlead">' + C.esc(opt.lead) + "</p>" : "") + foldedList(list, opt, ap, askNote) + "</div>";
    var rows = list.map(function (c) {
      var textFirst = opt.text && c.sms;
      var callB = '<a class="call' + (textFirst ? " sub" : "") + '" href="tel:' + c.num.replace(/\D/g, "") + '">' + ICONS.phone + "<span>" + C.esc(c.call || c.num + " 전화하기") + "</span></a>";
      var smsB = c.sms ? '<a class="call' + (textFirst ? "" : " sub") + '" href="sms:' + c.sms + '" aria-label="' + c.sms + '로 문자 보내기">' + ICONS.msg + "<span>" + (textFirst ? c.sms + "로 " : "") + "문자 보내기</span></a>" : "";
      var btns = textFirst ? smsB + callB : callB + smsB;
      var apply = ap && c.key === "center";
      if (apply) btns += C.applyBtn(ap.from, ap.now);
      var more = c.sms && M ? '<p class="hmore">' + C.esc(M.text) + (M.url ? ' <a class="madlan" href="' + M.url + '" target="_blank" rel="noopener">' + C.esc(M.link) + "</a>" : "") + "</p>" : "";
      if (apply && askNote) more += '<p class="hmore happly">' + C.esc(askNote) + "</p>";
      if (opt.notes && opt.notes[c.key]) more += '<p class="hmore">' + C.esc(opt.notes[c.key]) + "</p>";
      var badge = c.note === "주간" ? "주간 운영" : c.note, when = '<p class="hwhen">' + C.esc(c.when) + "</p>";
      btns = '<div class="hbtns">' + btns + "</div>";
      return '<li class="hitem" data-key="' + c.key + '"><p class="hname"><span>' + C.esc(c.label) + ' <span class="hnum">' + c.num + "</span></span>" +
        (badge ? '<span class="hbadge">' + C.esc(badge) + "</span>" : "") + "</p>" + when + btns + more + "</li>";
    }).join("");
    return '<div class="hcard' + (opt.compact ? " compact" : "") + '">' + title + (opt.lead ? '<p class="hlead">' + C.esc(opt.lead) + "</p>" : "") +
      (opt.e119 === false ? "" : '<p class="h119"><span>' + C.esc(E.short || "생명이 위급하면") + "</span>" +
      '<a class="call" href="tel:119">' + ICONS.phone + "<span>119</span></a></p>") +
      '<ul class="hlist">' + rows + "</ul></div>";
  };
  /* 접은 명단: 펼치기 전에는 제목 한 줄, 펼치면 119부터 모든 번호가 전화 버튼과 함께 나옵니다 */
  function foldedList(list, opt, ap, askNote) {
    var E = CFG.EMERGENCY, M = CFG.MADLAN;
    function btn(cls, href, icon, text, label) { return '<a class="call' + cls + '" href="' + href + '" aria-label="' + C.esc(label) + '">' + ICONS[icon] + "<span>" + text + "</span></a>"; }
    function row(key, name, sub, btns, more) { return '<li class="hrow" data-key="' + key + '"><div class="hinfo"><p class="hname">' + C.esc(name) + '</p><p class="hsub">' + sub + '</p></div><div class="hrb">' + btns + "</div>" + (more || "") + "</li>"; }
    var html = opt.e119 === false ? "" : row("emergency-119", E.short || "생명이 위급하면", '<span class="hnum">119</span>', btn("", "tel:119", "phone", "전화", "119에 전화하기"));
    html += list.map(function (c) {
      var ask = ap && c.key === "center", d = c.num.replace(/\D/g, ""), first = opt.text && (c.sms || ask), badge = c.note === "주간" ? "주간 운영" : c.note;
      var call = btn(first ? " sub" : "", "tel:" + d, "phone", "전화", c.label + " " + c.num + "에 전화하기"), sms = c.sms ? btn(first ? "" : " sub", "sms:" + c.sms, "msg", "문자", c.sms + "로 문자 보내기") : ask ? C.applyBtn(ap.from, ap.now, !first, C.applyText("SHORT"), c.label) : "";
      var more = '<p class="hmore">' + C.esc(c.when) + "</p>";
      if (c.sms && M) more += '<p class="hmore">' + C.esc(M.text) + (M.url ? ' <a class="madlan" href="' + M.url + '" target="_blank" rel="noopener">' + C.esc(M.link) + "</a>" : "") + "</p>";
      if (ask && askNote) more += '<p class="hmore happly">' + C.esc(askNote) + "</p>";
      if (opt.notes && opt.notes[c.key]) more += '<p class="hmore">' + C.esc(opt.notes[c.key]) + "</p>";
      return row(c.key, c.label, '<span class="hnum">' + c.num + "</span>" + (badge ? " · " + C.esc(badge) : ""), first ? sms + call : call + sms, more);
    }).join("");
    return '<details class="hfold"' + (opt.open ? " open" : "") + "><summary>" + foldLine("상담 연락처 명단", "전화나 문자로 이야기할 곳") + '</summary><div class="hbody">' +
      (opt.say ? '<p class="hsay">' + C.esc(opt.say) + "</p>" : "") + '<ul class="hrows">' + html + "</ul></div></details>";
  }
  /* 누르는 한 줄: 이름 / 설명 / 오른쪽에 '보기' */
  function foldLine(name, sub) { return '<span class="hsum"><span class="hname">' + C.esc(name) + '</span><span class="hsub">' + C.esc(sub) + '</span><span class="hact" aria-hidden="true"></span></span>'; }
  C.crisisHtml = function () { return C.helpHtml(); };
  /* 작은 연락처 줄: 제목 + 센터 · 109 · 문자 신청(또는 문자 만들기). 구름이 끝인사처럼 가볍게 알려 줄 때 씁니다 */
  C.miniHelpHtml = function (title) {
    function one(key, text) { var c = CFG.CONTACTS.filter(function (x) { return x.key === key; })[0]; return c ? '<a class="call sub" href="tel:' + c.num.replace(/\D/g, "") + '" aria-label="' + C.esc(c.label + " " + c.num) + ' 전화하기">' + ICONS.phone + "<span>" + C.esc(text) + "</span></a>" : ""; }
    return '<p class="mtitle">' + C.esc(title) + '</p><div class="mbtns">' + one("suicide-109", "109 · 24시간") + one("center", "센터 · 주간") + (C.applyOn && C.page !== "apply" ? C.applyBtn() : "") + "</div>";
  };
  /* 신청 화면으로 가는 버튼. from: 출발 화면 이름(없으면 지금 화면의 연락처 상자), sub: false 면 채운 버튼, text: 버튼 글자(없으면 BUTTON), who: 화면을 읽어 주는 기기에 함께 들려줄 기관 이름 */
  C.applyBtn = function (from, now, sub, text, who) {
    from = from || "box-" + (C.page || "home"); text = text || C.applyText("BUTTON");
    return '<a class="call' + (sub === false ? "" : " sub") + '" data-go="apply" data-from="' + from + '" href="' + C.esc(C.applyHref(from, now)) + '"' + (who ? ' aria-label="' + C.esc(text + " · " + who) + '"' : "") + ">" + ICONS.msg + "<span>" + C.esc(text) + "</span></a>";
  };

  var nameByDigits = {};
  ALL.concat([CFG.EMERGENCY]).forEach(function (c) { nameByDigits[c.num.replace(/\D/g, "")] = c; });
  /* 글 속의 <span class="num">번호</span> 를 누르면 전화가 걸리는 링크로 바꿉니다 */
  C.linkNums = function (root) {
    (root || document).querySelectorAll("span.num").forEach(function (el) {
      var a = document.createElement("a");
      a.className = "num"; a.href = "tel:" + el.textContent.replace(/\D/g, ""); a.textContent = el.textContent;
      el.replaceWith(a);
    });
  };

  /* ---- 머리글: 글자 크기 메뉴, 도움받기 창, 스크롤하면 아래 선 ----
     opt.onHelpOpen / onHelpClose : 열고 닫을 때 부를 함수(구름이 연습 멈춤 등)
     opt.sheet : 이미 화면에 있는 도움받기 창(없으면 새로 만듦) */
  C.mountTop = function (opt) {
    opt = opt || {};
    var top = document.querySelector("header.top");
    var fsb = document.querySelector(".fsb"), menu = document.getElementById("fsMenu");
    if (fsb && !menu) {
      menu = document.createElement("div");
      menu.className = "fsmenu"; menu.id = "fsMenu"; menu.hidden = true; menu.setAttribute("role", "group"); menu.setAttribute("aria-label", "글자 크기");
      menu.innerHTML = "<p>글자 크기를 고르세요</p>" + FS_NAMES.map(function (n, i) { return '<button type="button" class="f' + i + '" data-fs="' + i + '">' + n + "</button>"; }).join("");
      fsb.parentNode.appendChild(menu);
      fsb.setAttribute("aria-controls", "fsMenu"); fsb.setAttribute("aria-expanded", "false");
      setFs(getFs());
      var openFs = function (on) { menu.hidden = !on; fsb.setAttribute("aria-expanded", String(on)); };
      fsb.addEventListener("click", function (e) { e.stopPropagation(); openFs(menu.hidden); if (!menu.hidden) { var cur = menu.querySelector('[aria-pressed="true"]'); if (cur) cur.focus(); } });
      menu.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-fs]"); if (!b) return;
        var n = Number(b.dataset.fs); setFs(n); try { localStorage.setItem("fs", String(n)); } catch (x) {}
        C.trackOnce("글자 크기 · " + FS_NAMES[n], "글자 크기를 바꾼 방문 수");
        openFs(false); fsb.focus();
      });
      document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) openFs(false); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { openFs(false); fsb.focus(); } });
    }

    var hb = document.querySelector(".helpb"), sheet = opt.sheet;
    if (hb) {
      if (!sheet) {
        sheet = document.createElement("div");
        sheet.className = "sheet"; sheet.id = "helpSheet"; sheet.hidden = true;
        sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-labelledby", "helpSheetT");
        sheet.innerHTML = '<div class="sheet-in"><div class="sheet-head"><h2 id="helpSheetT">도움받을 곳</h2><button type="button" class="sheet-x" aria-label="닫기">✕</button></div>' +
          C.helpHtml({ title: false, lead: "번호를 누르면 바로 전화나 문자로 이어져요. 어느 화면에서든 위쪽 '도움받기'로 다시 볼 수 있어요." }) +
          '<button type="button" class="btn wide sheet-close">닫고 돌아가기</button></div>';
        document.body.appendChild(sheet);
      }
      /* 창도 기록에 한 칸 쌓습니다: 휴대폰의 뒤로가기를 누르면 보던 화면은 그대로 두고 창만 닫힙니다 */
      var lastFocus = null;
      SHEET.show = function () {
        if (SHEET.open) return;
        SHEET.open = true; lastFocus = document.activeElement;
        sheet.hidden = false; document.body.classList.add("sheet-open");
        var inr = sheet.querySelector(".sheet-in"); if (inr) inr.scrollTop = 0;
        var x = sheet.querySelector(".sheet-x") || sheet.querySelector("button");
        try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); }
        if (opt.onHelpOpen) opt.onHelpOpen();
      };
      SHEET.hide = function () {
        if (!SHEET.open) return;
        SHEET.open = false; sheet.hidden = true; document.body.classList.remove("sheet-open");
        if (opt.onHelpClose) opt.onHelpClose();
        try { (lastFocus || hb).focus({ preventScroll: true }); } catch (e) {}
      };
      var openSheet = function () {
        if (SHEET.open) return;
        C.trackOnce("도움받기 버튼 · " + C.pageName(C.page), "위쪽 '도움받기'를 누른 방문 수");
        var o = cell(cur, 0); o.sheet = 1; SHEET.under = cur.k; N.push(o); SHEET.show();
      };
      var closeSheet = function () {
        if (!SHEET.open) return;
        if (cur.sheet) run(-1, function () { SHEET.hide(); var o = cell(cur, 0); delete o.sheet; N.set(o); }); else SHEET.hide();
      };
      hb.addEventListener("click", openSheet);
      sheet.addEventListener("click", function (e) { if (e.target === sheet || (e.target.closest && e.target.closest(".sheet-x, .sheet-close"))) closeSheet(); });
      document.addEventListener("keydown", function (e) {
        if (!SHEET.open) return;
        if (e.key === "Escape") closeSheet();
        if (e.key === "Tab") { /* 창 안에서만 이동 */
          var f = sheet.querySelectorAll("a[href], button"); if (!f.length) return;
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
      C.openHelp = openSheet; C.closeHelp = closeSheet;
      if (cur.sheet) SHEET.show(); /* 창에서 다른 화면에 다녀왔는데 브라우저가 화면을 새로 연 경우 */
    }

    if (top) {
      var onScroll = function () { top.classList.toggle("stuck", window.scrollY > 4); };
      window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    }
  };

  /* 접은 명단을 펼친 횟수: 접어 둔 뒤에도 사람들이 번호를 찾아 보는지 견주어 보려고 셉니다. 같은 방문에서 화면마다 한 번만 셉니다. */
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest(".hfold > summary"); if (!s || s.parentNode.open) return;
    C.trackOnce("연락처 펼침 · " + C.pageName(C.page), "접어 둔 연락처 명단을 눌러 펼친 방문 수");
  });

  /* 전화·문자 버튼: 누름, 전화 앱 열림(휴대폰만) 집계. 같은 방문에서 번호마다 한 번만 셉니다. */
  var coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches), pending = null;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="sms:"], a.madlan'); if (!a) return;
    if (a.classList.contains("madlan")) { C.trackOnce("마들랜 안내 열기", "마들랜 안내를 누른 방문 수"); return; }
    var href = a.getAttribute("href") || "", isSms = href.indexOf("sms:") === 0;
    var d = href.split(/[?&;]/)[0].replace(/\D/g, ""), c = nameByDigits[d]; if (!c) return; /* 상담 번호만 셉니다. 문자에 담긴 내용(? 뒤)은 읽지 않습니다 */
    C.trackOnce((isSms ? "문자 버튼 · " : "전화 버튼 · ") + c.label + (coarse ? " · 휴대폰" : " · 컴퓨터"), isSms ? "문자 보내기를 누른 방문 수" : "번호를 누른 방문 수");
    if (coarse) pending = { c: c, t: Date.now(), sms: isSms };
  });
  function opened() {
    var p = pending; pending = null;
    if (p && Date.now() - p.t <= 3000) C.trackOnce((p.sms ? "문자 앱 열림 · " : "전화 앱 열림 · ") + p.c.label, p.sms ? "문자 보내기를 누른 뒤 문자 앱이 열린 방문 수(휴대폰)" : "번호를 누른 뒤 전화 앱이 열린 방문 수(휴대폰)");
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") opened(); });
  window.addEventListener("pagehide", opened);

  /* 홍보물·QR 코드처럼 ?ref=이름 이 붙은 주소로 들어온 방문을 한 번 집계 → "유입 · 컵홀더 → 숨쉼" */
  if (C.ref) C.trackOnce("유입 · " + (REFS[C.ref] || REFS[C.ref.toLowerCase()] || C.ref) + " → " + C.pageName(C.page), "?ref= 주소(홍보물·QR 코드 등)로 들어온 방문 수");

  /* 사이트 안 이동 링크: <a data-go="shim" data-from="home"> → "이동 · 처음 화면 → 숨쉼" */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-go]"); if (!a) return;
    C.trackOnce("이동 · " + C.fromName(a.getAttribute("data-from")) + " → " + C.pageName(a.getAttribute("data-go")), "이 링크를 누른 방문 수");
  });
})();

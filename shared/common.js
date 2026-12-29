(function () {
  var CFG = window.SITE_CONFIG;
  var C = window.Common = {};
  var NAMES = CFG.STAT_NAMES || {}, PAGES = NAMES.PAGES || {}, FROM = NAMES.FROM || {}, REFS = NAMES.REF || {};
  C.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  C.page = (function () {
    var p = location.pathname, m = p.match(/\/(maeum|shim|chat|apply)\/(?:index\.html)?$/);
    return m ? m[1] : (/\/(?:index\.html)?$/.test(p) ? "home" : "");
  })();
  C.pageName = function (k) { return PAGES[k] || k || location.pathname; };
  var qs = null; try { qs = new URLSearchParams(location.search); } catch (e) {}
  function q(k) { return (qs && qs.get(k)) || ""; }
  C.from = q("from").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30);
  C.ref = q("ref").replace(/[^0-9A-Za-z가-힣ㄱ-ㅣ ._()-]/g, "").trim().slice(0, 30);
  if (!C.from && FROM[C.ref.toLowerCase()]) { C.from = C.ref.toLowerCase(); C.ref = ""; }
  C.fromName = function (k) { return FROM[k] || k || "알 수 없음"; };
  var H = window.history, N = C.nav = { on: null, y: 0 }, ys = {}, seq = 0, moving = 0, since = 0, goal = "";
  var SHEET = { open: false, under: "", show: null, hide: null };
  function cell(o, d) { var s = {}, k; for (k in o) s[k] = o[k]; s.d = d; s.k = Date.now().toString(36) + (++seq); return s; }
  function write(s, how) { try { H[how](s, ""); } catch (e) {} }
  var cur = H.state && H.state.k ? H.state : null;
  if (!cur) { cur = cell({}, 0); write(cur, "replaceState"); }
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
    if (!s || !s.k) { ys[cur.k] = window.scrollY; s = cell({}, cur.d + 1); write(s, "replaceState"); }
    if (s.k === cur.k) return;
    arrive(); cur = s;
    if (goal) { var g = goal; goal = ""; instead(g); return; }
    if (SHEET.open && !s.sheet) { SHEET.hide(); if (s.k === SHEET.under) return; }
    if (s.sheet && SHEET.show) { SHEET.show(); return; }
    var back = s.d < was.d; N.y = back ? ys[s.k] || 0 : 0;
    if (N.on) N.on(s, back ? "back" : "next");
  }
  window.addEventListener("popstate", moved); window.addEventListener("hashchange", moved);
  C.backHtml = function (up, name) { return '<a class="back" data-up="1" href="' + C.esc(up || C.up) + '"><span aria-hidden="true">←</span> ' + C.esc(C.canBack() ? "이전 화면" : name || up0[1]) + "</a>"; };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-up]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); C.back(a.getAttribute("href"));
  });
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
  var DRAFT = AP.DRAFT || { BUTTON: "상담 신청 문자 만들기", SHORT: "문자 만들기" };
  C.applyText = function (k) { return (C.applyMode === "draft" ? DRAFT : AP)[k] || ""; };
  C.applyHref = function (from, now) { return (C.page === "home" ? "" : "../") + "apply/?from=" + from + (C.applyPreview ? "&apply=preview" : "") + (now ? "#now" : ""); };
  if (location.protocol === "file:") ["click", "auxclick"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (a && a.protocol === "file:" && /\/$/.test(a.pathname)) a.pathname += "index.html";
    }, true);
  });
  C.statsOn = !!CFG.GC_CODE;
  var waiting = [];
  function send(path, title) {
    try { window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) {}
  }
  if (C.statsOn) {
    window.goatcounter = window.goatcounter || {};
    window.goatcounter.path = function (p) { return PAGES[C.page] ? "/" + PAGES[C.page] : p; };
    var s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", "https://" + CFG.GC_CODE + ".goatcounter.com/count");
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
  var ICONS = {
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
    msg: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 3.5V6a2 2 0 0 1 2-2zm3 6.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/></svg>'
  };
  C.icon = function (k) { return ICONS[k] || ""; };
  var FS_NAMES = ["보통", "크게", "아주 크게"];
  function getFs() { try { return Math.min(2, Math.max(0, Number(localStorage.getItem("fs")) || 0)); } catch (e) { return 0; } }
  function setFs(v) {
    var r = document.documentElement;
    if (v === 0) r.removeAttribute("data-fs"); else r.setAttribute("data-fs", String(v));
    document.querySelectorAll(".fsmenu button[data-fs]").forEach(function (b) { b.setAttribute("aria-pressed", String(Number(b.dataset.fs) === v)); });
    document.querySelectorAll(".fsb").forEach(function (b) { b.setAttribute("aria-label", "글자 크기: 지금 " + FS_NAMES[v]); });
  }
  C.initFs = function () { setFs(getFs()); };
  setFs(getFs());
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
      var badge = c.note, when = '<p class="hwhen">' + C.esc(c.when) + "</p>";
      btns = '<div class="hbtns">' + btns + "</div>";
      return '<li class="hitem" data-key="' + c.key + '"><p class="hname"><span>' + C.esc(c.label) + ' <span class="hnum">' + c.num + "</span></span>" +
        (badge ? '<span class="hbadge">' + C.esc(badge) + "</span>" : "") + "</p>" + when + btns + more + "</li>";
    }).join("");
    return '<div class="hcard' + (opt.compact ? " compact" : "") + '">' + title + (opt.lead ? '<p class="hlead">' + C.esc(opt.lead) + "</p>" : "") +
      (opt.e119 === false ? "" : '<p class="h119"><span>' + C.esc(E.short || "생명이 위급하면") + "</span>" +
      '<a class="call" href="tel:119">' + ICONS.phone + "<span>119</span></a></p>") +
      '<ul class="hlist">' + rows + "</ul></div>";
  };
  function foldedList(list, opt, ap, askNote) {
    var E = CFG.EMERGENCY, M = CFG.MADLAN;
    function btn(cls, href, icon, text, label) { return '<a class="call' + cls + '" href="' + href + '" aria-label="' + C.esc(label) + '">' + ICONS[icon] + "<span>" + text + "</span></a>"; }
    function row(key, name, sub, btns, more) { return '<li class="hrow" data-key="' + key + '"><div class="hinfo"><p class="hname">' + C.esc(name) + '</p><p class="hsub">' + sub + '</p></div><div class="hrb">' + btns + "</div>" + (more || "") + "</li>"; }
    var html = opt.e119 === false ? "" : row("emergency-119", E.short || "생명이 위급하면", '<span class="hnum">119</span>', btn("", "tel:119", "phone", "전화", "119에 전화하기"));
    html += list.map(function (c) {
      var ask = ap && c.key === "center", d = c.num.replace(/\D/g, ""), first = opt.text && (c.sms || ask), badge = c.note;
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
  function foldLine(name, sub) { return '<span class="hsum"><span class="hname">' + C.esc(name) + '</span><span class="hsub">' + C.esc(sub) + '</span><span class="hact" aria-hidden="true"></span></span>'; }
  C.crisisHtml = function () { return C.helpHtml(); };
  C.miniHelpHtml = function (title) {
    function one(key, text) { var c = CFG.CONTACTS.filter(function (x) { return x.key === key; })[0]; return c ? '<a class="call sub" href="tel:' + c.num.replace(/\D/g, "") + '" aria-label="' + C.esc(c.label + " " + c.num + (c.short ? " " + c.note : "")) + ' 전화하기">' + ICONS.phone + "<span>" + C.esc(text || c.short || c.label) + "</span></a>" : ""; }
    return '<p class="mtitle">' + C.esc(title) + '</p><div class="mbtns">' + one("suicide-109", "109 · 24시간") + one("center") + (C.applyOn && C.page !== "apply" ? C.applyBtn() : "") + "</div>";
  };
  C.applyBtn = function (from, now, sub, text, who) {
    from = from || "box-" + (C.page || "home"); text = text || C.applyText("BUTTON");
    return '<a class="call' + (sub === false ? "" : " sub") + '" data-go="apply" data-from="' + from + '" href="' + C.esc(C.applyHref(from, now)) + '"' + (who ? ' aria-label="' + C.esc(text + " · " + who) + '"' : "") + ">" + ICONS.msg + "<span>" + C.esc(text) + "</span></a>";
  };
  var nameByDigits = {};
  ALL.concat([CFG.EMERGENCY]).forEach(function (c) { nameByDigits[c.num.replace(/\D/g, "")] = c; });
  C.linkNums = function (root) {
    (root || document).querySelectorAll("span.num").forEach(function (el) {
      var a = document.createElement("a");
      a.className = "num"; a.href = "tel:" + el.textContent.replace(/\D/g, ""); a.textContent = el.textContent;
      el.replaceWith(a);
    });
  };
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
        if (e.key === "Tab") {
          var f = sheet.querySelectorAll("a[href], button"); if (!f.length) return;
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
      C.openHelp = openSheet; C.closeHelp = closeSheet;
      if (cur.sheet) SHEET.show();
    }
    if (top) {
      var onScroll = function () { top.classList.toggle("stuck", window.scrollY > 4); };
      window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    }
  };
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest(".hfold > summary"); if (!s || s.parentNode.open) return;
    C.trackOnce("연락처 펼침 · " + C.pageName(C.page), "접어 둔 연락처 명단을 눌러 펼친 방문 수");
  });
  var coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches), pending = null;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="sms:"], a.madlan'); if (!a) return;
    if (a.classList.contains("madlan")) { C.trackOnce("마들랜 안내 열기", "마들랜 안내를 누른 방문 수"); return; }
    var href = a.getAttribute("href") || "", isSms = href.indexOf("sms:") === 0;
    var d = href.split(/[?&;]/)[0].replace(/\D/g, ""), c = nameByDigits[d]; if (!c) return;
    C.trackOnce((isSms ? "문자 버튼 · " : "전화 버튼 · ") + c.label + (coarse ? " · 휴대폰" : " · 컴퓨터"), isSms ? "문자 보내기를 누른 방문 수" : "번호를 누른 방문 수");
    if (coarse) pending = { c: c, t: Date.now(), sms: isSms };
  });
  function opened() {
    var p = pending; pending = null;
    if (p && Date.now() - p.t <= 3000) C.trackOnce((p.sms ? "문자 앱 열림 · " : "전화 앱 열림 · ") + p.c.label, p.sms ? "문자 보내기를 누른 뒤 문자 앱이 열린 방문 수(휴대폰)" : "번호를 누른 뒤 전화 앱이 열린 방문 수(휴대폰)");
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") opened(); });
  window.addEventListener("pagehide", opened);
  if (C.ref) C.trackOnce("유입 · " + (REFS[C.ref] || REFS[C.ref.toLowerCase()] || C.ref) + " → " + C.pageName(C.page), "?ref= 주소(홍보물·QR 코드 등)로 들어온 방문 수");
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-go]"); if (!a) return;
    C.trackOnce("이동 · " + C.fromName(a.getAttribute("data-from")) + " → " + C.pageName(a.getAttribute("data-go")), "이 링크를 누른 방문 수");
  });
})();

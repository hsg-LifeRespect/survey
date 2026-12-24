/* 구름이와 이야기하기: 화면 동작
   대사는 script.js, 연락처는 shared/config.js, 소리는 shared/sound.js 에 있습니다. 이 파일은 고치지 않아도 됩니다.
   고른 답은 어디에도 저장하지 않습니다. 통계는 시작, 쉼 시작·완료, 소리 켬, 사람과 이야기하기·끝인사까지 온 횟수, 도움받기 버튼만 셉니다. */
(function () {
  var C = window.Common, CFG = window.SITE_CONFIG, D = window.CHAT, S = C.sound;
  var BUILD = "20261224e"; /* 화면 버전: 이용자 화면에는 보이지 않고, 문서의 data-build 로만 남깁니다 */
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var stage = document.getElementById("stage"), bar = document.getElementById("bar"), backB = document.getElementById("back");
  var hist = [], tok = 0, timers = [], raf = 0, practice = null;

  C.initFs();
  document.documentElement.setAttribute("data-build", BUILD);
  C.trackOnce("구름이 · 대화 시작", "대화 첫 장면을 연 방문 수");

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function stopAll(keepSound) {
    timers.forEach(clearTimeout); timers = [];
    if (raf) cancelAnimationFrame(raf); raf = 0; practice = null;
    if (!keepSound) S.stop(true); /* 장면이 바뀌면 소리도 천천히 잦아듭니다 */
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* 구름이 그림 */
  function mascot(cls) {
    var w = el("div", "gu " + (cls || "")); w.setAttribute("aria-hidden", "true");
    w.innerHTML = '<svg viewBox="0 0 120 84"><g class="gu-b"><ellipse cx="60" cy="56" rx="50" ry="22"/><circle cx="40" cy="42" r="22"/><circle cx="70" cy="34" r="27"/><circle cx="92" cy="48" r="16"/></g>' +
      '<g class="gu-e"><ellipse cx="50" cy="52" rx="3.4" ry="4"/><ellipse cx="72" cy="52" rx="3.4" ry="4"/></g>' +
      '<path class="gu-m" d="M56 60 Q61 64.5 66 60"/><circle class="gu-c" cx="41" cy="60" r="5"/><circle class="gu-c" cx="81" cy="60" r="5"/></svg>';
    return w;
  }

  /* 연락처 (애니메이션 없이 바로): 모든 화면과 같은 공통 연락처 상자.
     node.fold 면 명단 한 줄로 접어 두고, 앞에서 고른 답에 맞는 곳(cur.first)이 있으면 펼쳤을 때 그곳이 먼저 나옵니다 */
  function contacts(node, cur) {
    node = node || {};
    var first = cur && cur.first;
    var box = el("div", "hbox"), order = node.order ? node.order.filter(function (k) { return k !== "emergency-119"; }) : null;
    if (first && order) order = first.concat(order.filter(function (k) { return first.indexOf(k) < 0; }));
    box.innerHTML = C.helpHtml({ title: false, order: order, e119: node.e119 !== false, fold: node.fold, open: node.open, text: !!(cur && cur.text), say: node.say, apply: node.apply });
    return box;
  }

  /* ---------- 장면 이동 ----------
     hist 한 칸: { id 장면, pre 이어 주는 말, offer 이때부터 권할 쉼, ret 쉼이 끝나면 돌아갈 장면, first 명단에서 먼저 나올 연락처, text 문자 버튼을 먼저, ready 쉼을 시작했는지 } */
  function go(id, pre, c) {
    if (!D.nodes[id]) id = D.start;
    if (id === D.start) hist = []; /* 처음부터 다시: 지나온 장면을 비우고 새로 시작합니다 */
    c = c || {};
    hist.push({ id: id, pre: pre || [], offer: c.offer, ret: c.ret, first: c.first, text: c.text, ready: !!c.now });
    render(false);
  }
  /* 앞에서 고른 마음에 맞춰 권할 쉼(가장 최근 것) */
  function offered() {
    for (var i = hist.length - 1; i >= 0; i--) if (hist[i].offer) return hist[i].offer;
    return D.offer || [];
  }
  function back() {
    if (hist.length < 2) return;
    hist.pop(); render(true);
  }
  backB.onclick = back;

  function render(instant, keepSound) {
    stopAll(keepSound);
    var my = ++tok, cur = hist[hist.length - 1], node = D.nodes[cur.id];
    document.body.setAttribute("data-bg", node.bg || "home");
    bar.style.width = Math.round(((node.step || 0) / (D.steps || 9)) * 100) + "%";
    backB.disabled = hist.length < 2;
    if (node.track) C.trackOnce("구름이 · " + node.track, "이 장면까지 온 방문 수");
    var old = stage.firstElementChild;
    function put() {
      if (my !== tok) return;
      stage.innerHTML = "";
      var scene = node.type !== "practice" ? buildTalk(node, cur.pre, instant, my, cur) : cur.ready ? buildPractice(node, my, cur) : buildTalk(introOf(node, cur), cur.pre, instant, my);
      stage.appendChild(scene);
      window.scrollTo(0, 0);
    }
    if (old && !reduce && !instant) { old.classList.add("out"); later(put, 220); } else put();
  }

  /* 쉼을 시작하기 전: 무엇을 하는지 말하고, 소리를 함께 들을지 고르게 합니다 */
  function introOf(node, cur) {
    function begin(snd) { return function () { if (S.ok) S.choose(snd); cur.ready = true; if (snd) C.trackOnce("구름이 · 소리와 함께", "소리를 켜고 쉼을 시작한 방문 수"); }; }
    var list = S.ok ? [{ t: "소리와 함께 할게요", act: begin(true) }, { t: "소리 없이 할게요", act: begin(false) }] : [{ t: "시작할게요", act: begin(false) }];
    return { bg: node.bg, step: node.step, lines: node.intro || [], choices: list.concat(cur.ret ? [{ t: "연락처 다시 볼게요", go: cur.ret }] : [{ t: "다른 걸 볼래요", go: "want" }]),
      note: S.ok ? "잔잔한 물결 소리예요. 안 들리면 휴대폰 음량이나 무음 모드를 확인해 주세요." : "" };
  }

  /* ---------- 대화 장면 ---------- */
  function buildTalk(node, pre, instant, my, cur) {
    var isHelp = node.type === "help";
    var lines = (pre || []).concat(node.lines || []);
    var scene = el("section", "scene talk" + (isHelp ? " is-help" : ""));
    var gu = mascot(); scene.appendChild(gu);
    var text = el("div", "text"); text.setAttribute("aria-live", "polite"); scene.appendChild(text);
    var helpBox = null;
    if (isHelp) { helpBox = contacts(node, cur); scene.appendChild(helpBox); }
    var mini = null;
    if (node.mini) { mini = el("div", "minibox"); mini.innerHTML = C.miniHelpHtml(node.mini); scene.appendChild(mini); }
    var chs = el("div", "choices"); scene.appendChild(chs);
    if (node.note) scene.appendChild(el("p", "note", node.note));

    var i = 0, done = false;
    function addLine(t, anim) {
      var p = el("p", "line" + (anim ? " rise" : ""), t);
      text.appendChild(p);
    }
    function finish() {
      if (done) return; done = true;
      while (i < lines.length) addLine(lines[i++], false);
      text.classList.remove("going"); gu.classList.remove("talking");
      text.querySelectorAll(".line").forEach(function (x) { x.classList.remove("dim"); });
      if (instant || reduce || isHelp) showChoices(); else later(showChoices, 320);
    }
    function next() {
      if (my !== tok || done) return;
      if (i >= lines.length) { finish(); return; }
      text.querySelectorAll(".line").forEach(function (x) { x.classList.add("dim"); });
      var t = lines[i++]; addLine(t, true);
      var d = Math.min(2400, Math.max(900, 650 + t.length * 45));
      if (node.fast) d = Math.round(d * 0.6);
      later(next, i < lines.length ? d : 500);
    }
    function showChoices() {
      if (my !== tok) return;
      /* ifSeen / unlessSeen: 이 대화에서 지나온 장면에 따라 보이는 답 */
      var seen = {}; hist.forEach(function (h) { seen[h.id] = 1; });
      var any = function (ids) { return (ids || []).some(function (x) { return seen[x]; }); };
      /* 권할 쉼은 적어 둔 차례대로, 이 대화에서 아직 하지 않은 것 두 가지만 */
      var of = offered().filter(function (x) { return !seen[x]; }).slice(0, 2);
      var list = (node.choices || []).filter(function (c) { return (!c.ifSeen || any(c.ifSeen)) && (!c.unlessSeen || !any(c.unlessSeen)) && (!c.pick || of.indexOf(c.go) >= 0); });
      if (mini) mini.classList.add("on");
      if (list.length > 5) chs.classList.add("grid");
      if (node.pair && list.length > 1) chs.classList.add("pair");
      list.forEach(function (c, k) {
        var b;
        if (c.href) {
          b = el("a", "ch", c.t); b.href = c.href;
          var m = /\.\.\/(\w+)\//.exec(c.href);
          if (m) { b.setAttribute("data-go", m[1]); b.setAttribute("data-from", "chat-" + hist[hist.length - 1].id); }
        } else {
          b = el("button", "ch", c.t); b.type = "button";
          b.onclick = function () { pick(b, c); };
        }
        b.style.setProperty("--i", k);
        chs.appendChild(b);
      });
    }
    function pick(b, c) {
      if (chs.classList.contains("lock")) return;
      chs.classList.add("lock"); b.classList.add("picked");
      chs.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
      if (c.act) c.act(); /* 소리는 누른 바로 이 순간에 켜야 브라우저가 허락합니다 */
      later(function () { if (c.act) render(false, true); else go(c.go, (c.pre || []).concat((C.applyMode === "send" && c.preApply) || (C.applyMode === "draft" && c.preDraft) || []), c); }, reduce ? 0 : 260);
    }

    if (instant || reduce || isHelp) { finish(); }
    else {
      text.classList.add("going"); gu.classList.add("talking");
      /* 글을 누르면 남은 문장을 한 번에 보여 줍니다 */
      scene.addEventListener("click", function (e) {
        if (done || (e.target.closest && e.target.closest("a, button"))) return;
        timers.forEach(clearTimeout); timers = []; finish();
      });
      later(next, 250);
    }
    return scene;
  }

  /* ---------- 쉼 장면 ----------
     보통    문장이 하나씩 나오고, 읽을 시간이 지나면 원이 w초 동안 차오릅니다(물결 한 번). 다음 문장으로 넘어갈 때 작은 종소리.
     quiet   아무것도 시키지 않습니다. 남은 초를 보여 주지 않고 원만 천천히 차오릅니다(10초마다 물결 한 번).
     breath  가운데 동그라미가 커졌다 작아지는 대로 숨을 쉽니다(들숨에 물결이 밀려오고 날숨에 물러남). */
  function buildPractice(node, my, cur) {
    var quiet = node.kind === "quiet", breath = node.kind === "breath";
    var scene = el("section", "scene practice" + (node.kind ? " k-" + node.kind : ""));
    scene.appendChild(mascot("calm"));
    var count = el("div", "pcount"); scene.appendChild(count);
    var text = el("div", "ptext"); text.setAttribute("role", "status"); text.setAttribute("aria-live", "polite"); scene.appendChild(text);
    var R = 52, CIRC = 2 * Math.PI * R;
    var ring = el("div", "ring"); ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = '<svg viewBox="0 0 120 120">' + (breath ? '<circle class="rd" cx="60" cy="60" r="40"/>' : "") + '<circle class="rb" cx="60" cy="60" r="' + R + '"/><circle class="rf" cx="60" cy="60" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + CIRC.toFixed(1) + '" transform="rotate(-90 60 60)"/></svg><span class="rl">천천히</span>';
    scene.appendChild(ring);
    var snd = el("div", "psnd"); snd.innerHTML = S.button(); scene.appendChild(snd);
    var acts = el("div", "pact");
    var pauseB = el("button", "btn", "잠시 멈춤"); pauseB.type = "button";
    var quitB = el("button", "btn", "그만할게요"); quitB.type = "button";
    acts.appendChild(pauseB); acts.appendChild(quitB); scene.appendChild(acts);
    var rf = ring.querySelector(".rf"), rl = ring.querySelector(".rl"), rd = ring.querySelector(".rd");

    var steps = node.steps || [], i = -1, elapsed = 0, readMs = 0, waitMs = 0, last = 0, paused = false;
    var spent = 0, nextWave = 0, waved = false, ph = "";
    var inMs = (node.inS || 3) * 1000, outMs = (node.outS || 3) * 1000, rounds = Math.max(1, Math.round((node.sec || 60) * 1000 / (inMs + outMs)));
    function readTime(t) { return Math.min(4200, Math.max(1600, 900 + t.length * 40)); }
    var totalMs = breath ? rounds * (inMs + outMs) : steps.reduce(function (a, s) { return a + readTime(s.t) + (s.w || 5) * 1000; }, 0);
    C.trackOnce("구름이 · 연습 시작 · " + (node.name || node.id), "쉼을 시작한 방문 수");

    function setText(t) {
      text.classList.add("fade");
      later(function () {
        text.innerHTML = "";
        t.split("\n").forEach(function (s) { text.appendChild(el("span", "pl", s)); });
        text.classList.remove("fade");
      }, reduce ? 0 : 280);
    }
    function fill(p) { rf.setAttribute("stroke-dashoffset", (CIRC * (1 - Math.min(1, p))).toFixed(1)); }
    function done() {
      C.trackOnce("구름이 · 연습 완료 · " + (node.name || node.id), "쉼을 끝까지 한 방문 수");
      S.finish(); cur.ready = false; go(cur.ret || node.next);
    }
    function nextStep() {
      i++;
      if (i >= steps.length) { done(); return; }
      var s = steps[i];
      if (i && !quiet) S.step();
      count.textContent = quiet ? "" : (i + 1) + " / " + steps.length;
      readMs = readTime(s.t); waitMs = (s.w || 5) * 1000; elapsed = 0; waved = false;
      if (!quiet) { fill(0); rl.textContent = "천천히"; } else rl.textContent = "쉬는 중";
      setText(s.t);
    }
    function tickSteps(dt) {
      elapsed += dt;
      if (quiet) {
        fill(spent / totalMs);
        if (spent >= nextWave) { S.wave(10); nextWave = spent + 10000; }
      } else if (elapsed > readMs) {
        var rest = waitMs - (elapsed - readMs);
        if (!waved) { waved = true; S.wave(Math.max(1, rest / 1000)); }
        fill(1 - rest / waitMs);
        rl.textContent = Math.max(1, Math.ceil(rest / 1000)) + "초";
      }
      if (elapsed >= readMs + waitMs) nextStep();
    }
    function tickBreath() {
      if (spent >= totalMs) { done(); return; }
      var c = spent % (inMs + outMs), now = c < inMs ? "in" : "out", rem = now === "in" ? inMs - c : inMs + outMs - c;
      if (now !== ph) {
        ph = now;
        text.innerHTML = ""; text.appendChild(el("span", "pl", ph === "in" ? "코로 들이쉬어요" : "천천히 내쉬어요"));
        rd.style.transitionDuration = (rem / 1000) + "s"; rd.classList.toggle("big", ph === "in");
        S.phase(ph, rem / 1000);
        count.textContent = (Math.floor(spent / (inMs + outMs)) + 1) + " / " + rounds;
      }
      fill(spent / totalMs); rl.textContent = Math.max(1, Math.ceil(rem / 1000));
    }
    function tick(now) {
      if (my !== tok) return;
      var dt = Math.min(200, now - last); last = now;
      if (!paused) { spent += dt; if (breath) tickBreath(); else tickSteps(dt); if (my !== tok) return; }
      raf = requestAnimationFrame(tick);
    }
    function pause(on) {
      paused = on; pauseB.textContent = on ? "이어서 할게요" : "잠시 멈춤";
      scene.classList.toggle("paused", on); S.hold(on);
      if (!on) { ph = ""; }
    }
    pauseB.onclick = function () { pause(!paused); };
    quitB.onclick = function () { cur.ready = false; go(cur.ret || node.quit || "rest"); };
    /* 도중에 소리를 켜면 지금 숨·지금 문장부터 바로 맞춰 울립니다 */
    S.bind(snd.querySelector(".sndb"), function (on) {
      if (on) { C.trackOnce("구름이 · 소리와 함께", "소리를 켜고 쉼을 시작한 방문 수"); ph = ""; waved = false; nextWave = 0; if (paused) S.hold(true); }
    });

    practice = { pause: pause, isPaused: function () { return paused; } };
    later(function () { if (!breath) nextStep(); last = performance.now(); raf = requestAnimationFrame(tick); }, 200);
    return scene;
  }

  /* ---------- 도움받기 (어느 화면에서나, 바로) ---------- */
  var sheet = document.getElementById("sheet"), wasPaused = false;
  document.getElementById("sheet-list").appendChild(contacts());
  C.mountTop({
    sheet: sheet,
    onHelpOpen: function () { if (practice) { wasPaused = practice.isPaused(); practice.pause(true); } },
    onHelpClose: function () { if (practice && !wasPaused) practice.pause(false); }
  });

  /* 다른 앱이나 창으로 가면 소리를 멈추고, 돌아오면 이어서 냅니다 */
  document.addEventListener("visibilitychange", function () {
    if (!practice || practice.isPaused()) return;
    S.hold(document.visibilityState === "hidden");
  });

  /* 검토용: 주소 끝에 #장면이름 을 붙이면 그 장면부터 시작합니다 (예: chat/#want) */
  var jump = decodeURIComponent(location.hash.replace("#", ""));
  /* 구름마음 검진 결과에서 온 사람(주소의 from=maeum-result…)은 검진 이야기로 인사를 시작합니다 */
  var first = D.nodes[jump] ? jump : (/^maeum-result/.test(C.from || "") && D.nodes.from_maeum ? "from_maeum" : D.start);
  try { go(first); }
  catch (e) {
    if (window.console) console.error(e);
    stage.innerHTML = '<section class="scene"><p class="text">화면을 불러오지 못했어요. 새로고침(Ctrl+F5)을 해 주세요.</p></section>';
  }
})();

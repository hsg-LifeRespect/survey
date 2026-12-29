(function () {
  var C = window.Common, CFG = window.SITE_CONFIG, D = window.CHAT, S = C.sound;
  var BUILD = "20261229b";
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var stage = document.getElementById("stage"), bar = document.getElementById("bar"), backB = document.getElementById("back");
  var tok = 0, timers = [], raf = 0, practice = null;
  var N = C.nav, recs = [], at = 0;
  C.initFs();
  document.documentElement.setAttribute("data-build", BUILD);
  C.trackOnce("구름이 · 대화 시작", "대화 첫 장면을 연 방문 수");
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function stopAll(keepSound) {
    timers.forEach(clearTimeout); timers = [];
    if (raf) cancelAnimationFrame(raf); raf = 0; practice = null;
    if (!keepSound) S.stop(true);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function mascot(cls) {
    var w = el("div", "gu " + (cls || "")); w.setAttribute("aria-hidden", "true");
    w.innerHTML = '<svg viewBox="0 0 120 84"><g class="gu-b"><ellipse cx="60" cy="56" rx="50" ry="22"/><circle cx="40" cy="42" r="22"/><circle cx="70" cy="34" r="27"/><circle cx="92" cy="48" r="16"/></g>' +
      '<g class="gu-e"><ellipse cx="50" cy="52" rx="3.4" ry="4"/><ellipse cx="72" cy="52" rx="3.4" ry="4"/></g>' +
      '<path class="gu-m" d="M56 60 Q61 64.5 66 60"/><circle class="gu-c" cx="41" cy="60" r="5"/><circle class="gu-c" cx="81" cy="60" r="5"/></svg>';
    return w;
  }
  function contacts(node, cur) {
    node = node || {};
    var first = cur && cur.first;
    var box = el("div", "hbox"), order = node.order ? node.order.filter(function (k) { return k !== "emergency-119"; }) : null;
    if (first && order) order = first.concat(order.filter(function (k) { return first.indexOf(k) < 0; }));
    box.innerHTML = C.helpHtml({ title: false, order: order, e119: node.e119 !== false, fold: node.fold, open: node.open, text: !!(cur && cur.text), say: node.say, apply: node.apply });
    return box;
  }
  function go(id, pre, c, swap) {
    if (!D.nodes[id]) id = D.start;
    c = c || {};
    var rec = { id: id, pre: pre || [], offer: c.offer, ret: c.ret, first: c.first, text: c.text, ready: !!c.now };
    if (!recs.length || swap) recs[at] = rec;
    else { recs = recs.slice(0, ++at); recs.push(rec); N.push({}); }
    render(false, c.sound);
  }
  N.on = function (s) {
    if (s.d === at) return;
    if (recs[s.d]) { at = s.d; render(true); } else N.to(s.d - at);
  };
  function trail() { var i = at; while (i > 0 && recs[i].id !== D.start) i--; return recs.slice(i, at + 1); }
  function offered() {
    var t = trail(); for (var i = t.length - 1; i >= 0; i--) if (t[i].offer) return t[i].offer;
    return D.offer || [];
  }
  function endPractice(id) { if (at > 0 && recs[at - 1].id === id) C.back(); else go(id, null, null, true); }
  function leave() { C.trackOnce("구름이 · 대화 나감", "✕ 나 '대화 마치기'로 나간 방문 수"); C.leave(); }
  backB.onclick = function () { C.back(); };
  document.getElementById("close").onclick = leave;
  function render(instant, keepSound) {
    stopAll(keepSound);
    var my = ++tok, cur = recs[at], node = D.nodes[cur.id];
    document.body.setAttribute("data-bg", node.bg || "home");
    bar.style.width = Math.round(((node.step || 0) / (D.steps || 9)) * 100) + "%";
    if (node.track) C.trackOnce("구름이 · " + node.track, "이 장면까지 온 방문 수");
    var old = stage.firstElementChild;
    function put() {
      if (my !== tok) return;
      stage.innerHTML = "";
      var scene = node.type !== "practice" ? buildTalk(node, cur.pre, instant, my, cur) : cur.ready ? buildPractice(node, my, cur) : buildTalk(introOf(node, cur), cur.pre, instant, my, cur);
      stage.appendChild(scene);
      window.scrollTo(0, 0);
    }
    if (old && !reduce && !instant) { old.classList.add("out"); later(put, 220); } else put();
  }
  function introOf(node, cur) {
    function begin(t, snd) { return { t: t, go: cur.id, now: true, sound: snd, act: function () { if (S.ok) S.choose(snd); if (snd) C.trackOnce("구름이 · 소리와 함께", "소리를 켜고 쉼을 시작한 방문 수"); } }; }
    var list = S.ok ? [begin("소리와 함께 할게요", true), begin("소리 없이 할게요", false)] : [begin("시작할게요", false)];
    return { bg: node.bg, step: node.step, lines: node.intro || [], choices: list.concat([{ t: "다른 걸 볼래요", go: "want" }]),
      note: S.ok ? "잔잔한 물결 소리예요. 안 들리면 휴대폰 음량이나 무음 모드를 확인해 주세요." : "" };
  }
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
      var seen = {}; trail().forEach(function (h) { seen[h.id] = 1; });
      var any = function (ids) { return (ids || []).some(function (x) { return seen[x]; }); };
      var of = offered().filter(function (x) { return !seen[x]; }).slice(0, 2);
      var list = (node.choices || []).filter(function (c) { return (!c.ifSeen || any(c.ifSeen)) && (!c.unlessSeen || !any(c.unlessSeen)) && (!c.pick || of.indexOf(c.go) >= 0); });
      if (mini) mini.classList.add("on");
      if (list.length > 5) chs.classList.add("grid");
      if (node.pair && list.length > 1) chs.classList.add("pair");
      list.forEach(function (c, k) {
        var b;
        b = el("button", "ch", c.t); b.type = "button";
        b.onclick = function () { pick(b, c); };
        b.style.setProperty("--i", k);
        chs.appendChild(b);
      });
    }
    function pick(b, c) {
      if (chs.classList.contains("lock")) return;
      if (c.leave) { leave(); return; }
      chs.classList.add("lock"); b.classList.add("picked");
      chs.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
      if (c.act) c.act();
      later(function () { go(c.go, (c.pre || []).concat((C.applyMode === "send" && c.preApply) || (C.applyMode === "draft" && c.preDraft) || []), c); }, reduce ? 0 : 260);
    }
    if (instant || reduce || isHelp) { finish(); }
    else {
      text.classList.add("going"); gu.classList.add("talking");
      scene.addEventListener("click", function (e) {
        if (done || (e.target.closest && e.target.closest("a, button"))) return;
        timers.forEach(clearTimeout); timers = []; finish();
      });
      later(next, 250);
    }
    return scene;
  }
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
      S.finish(); endPractice(cur.ret || node.next);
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
    quitB.onclick = function () { endPractice(cur.ret || node.quit || "rest"); };
    S.bind(snd.querySelector(".sndb"), function (on) {
      if (on) { C.trackOnce("구름이 · 소리와 함께", "소리를 켜고 쉼을 시작한 방문 수"); ph = ""; waved = false; nextWave = 0; if (paused) S.hold(true); }
    });
    practice = { pause: pause, isPaused: function () { return paused; } };
    later(function () { if (!breath) nextStep(); last = performance.now(); raf = requestAnimationFrame(tick); }, 200);
    return scene;
  }
  var sheet = document.getElementById("sheet"), wasPaused = false;
  document.getElementById("sheet-list").appendChild(contacts());
  C.mountTop({
    sheet: sheet,
    onHelpOpen: function () { if (practice) { wasPaused = practice.isPaused(); practice.pause(true); } },
    onHelpClose: function () { if (practice && !wasPaused) practice.pause(false); }
  });
  document.addEventListener("visibilitychange", function () {
    if (!practice || practice.isPaused()) return;
    S.hold(document.visibilityState === "hidden");
  });
  var jump = decodeURIComponent(location.hash.replace("#", ""));
  var first = D.nodes[jump] ? jump : (/^maeum-result/.test(C.from || "") && D.nodes.from_maeum ? "from_maeum" : D.start);
  try { go(first); if (N.state().d) N.to(N.state().d);  }
  catch (e) {
    if (window.console) console.error(e);
    stage.innerHTML = '<section class="scene"><p class="text">화면을 불러오지 못했어요. 새로고침(Ctrl+F5)을 해 주세요.</p></section>';
  }
})();

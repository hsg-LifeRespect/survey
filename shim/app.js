(function () {
  var C = window.Common, S = window.SHIM, I = window.Illus, SND = C.sound;
  var BUILD = "20261224e"; /* 화면 버전: 이용자 화면에는 보이지 않고, 문서의 data-build 로만 남깁니다 */
  S.CARDS = S.CARDS || []; S.CARD_CATS = S.CARD_CATS || { all: "전체" }; S.MYTHS = S.MYTHS || [];
  S.MESSAGES = S.MESSAGES && S.MESSAGES.length ? S.MESSAGES : [{ t: "잠깐 쉬어 가요", em: "쉬어" }];
  var app = document.getElementById("app"), esc = C.esc;
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* 머리말·꼬리말 */
  document.documentElement.setAttribute("data-build", BUILD);
  C.mountTop();
  document.getElementById("help").innerHTML = C.helpHtml({ fold: true });
  document.getElementById("foot").innerHTML = "<p>" + esc(S.FOOT) + "</p>" +
    (C.statsOn ? "<p>이용 통계만 수집됩니다. 이름, 연락처, 답변은 수집하지 않습니다.</p>" : "") +
    '<p><a class="textlink" data-go="home" data-from="shim-home" href="../?from=shim-home">횡성 마음 쉼터 처음 화면으로</a></p>';

  var timer = null, wake = null, msgTimer = null, cardTimer = null, navTok = 0, quickSound = false;
  function view(v) { document.body.setAttribute("data-view", v); }
  function cleanup(keepSound) {
    if (!keepSound) SND.stop(true);
    document.onkeydown = null;
    clearInterval(timer); timer = null; clearInterval(msgTimer); msgTimer = null; clearTimeout(cardTimer); cardTimer = null;
    document.body.classList.remove("session-mode");
    try { if (wake) wake.release(); } catch (e) {} wake = null;
  }

  /* 부드러운 화면 전환: 기존 화면이 사라진 뒤 새 화면이 들어옵니다 */
  function show(html, bind, dir) {
    var tok = ++navTok, old = app.firstElementChild, cls = dir === "next" ? "next" : "up";
    function put() {
      if (tok !== navTok) return;
      app.innerHTML = html; C.linkNums(app);
      var p = app.firstElementChild; if (p) p.classList.add("in-" + cls);
      window.scrollTo(0, 0);
      if (bind) bind();
    }
    if (old && !reduce) { old.classList.add("out-" + cls); setTimeout(put, 200); } else put();
  }
  function backLink() { return '<a class="back" href="#">← 처음으로</a>'; }
  function maeumBtn(from, text) { return '<a class="btn" data-go="maeum" data-from="' + from + '" href="../maeum/?from=' + from + '">' + text + "</a>"; }

  /* ---------- 처음 화면 ---------- */
  function pick(href, pic, name, desc, meta, extra) {
    return '<a class="pick" href="' + href + '"' + (extra || "") + '><span class="pic">' + pic + '</span><span class="ptx"><span class="pname">' + name + '</span><span class="pdesc">' + desc + '</span>' +
      (meta ? '<span class="pmeta">' + meta + "</span>" : "") + '</span><span class="chev" aria-hidden="true"></span></a>';
  }
  function home() {
    view("home");
    show(
      '<div class="in"><section class="hero"><div class="hero-t"><h1>오늘도 고생 많으셨어요,<br><span class="hl">잠깐 쉬어 가요</span></h1>' +
      '<p class="lead">바쁜 하루 속에서 잠깐 마음을 쉬게 하는 곳이에요. 원하는 만큼만 머물다 가세요.</p>' +
      '<a class="btn act quick" href="#quick">' + I.icon("bloom") + '<span>1분 숨 고르기 바로 시작</span></a>' +
      '<p class="quick-note">3초 들이쉬고 3초 내쉬어요. 어지럽거나 숨이 가쁘면 바로 멈추고 평소처럼 숨 쉬세요.</p>' +
      '<div class="bubble" id="msg" aria-live="off"></div></div><div class="hero-art">' + I.hero() + "</div></section>" +
      '<nav class="choices-list" aria-label="쉬어 가는 방법">' +
      pick("../chat/?from=shim-home", I.gu(), "구름이와 이야기하기", "요즘 모습을 고르면, 1분 쉬어 갈 방법이나 이야기할 사람을 함께 찾아 드려요.", "3분 안팎", ' data-go="chat" data-from="shim-home"').replace('class="pic"', 'class="pic p-gu"') +
      pick("#breath", I.icon("bloom"), "호흡 가이드", "꽃이 활짝 폈다 오므라드는 걸 따라 천천히 숨을 쉬어요." + (SND.ok ? " 잔잔한 물결 소리와 함께할 수도 있어요." : ""), "1분부터") +
      (S.CARDS.length ? pick("#cards", I.icon("heart"), "마음 카드", "공감이 되는 말, 도움이 되는 말이 카드로 계속 나와요. 마음에 드는 건 저장해 두세요.", "넘길 때마다 새로운 한마디") : "") +
      pick("#myth", I.icon("talk"), "마음 건강, 맞을까요?", "흔히 오해하는 마음 건강 이야기를 가볍게 확인해 보세요.", "OX 퀴즈 · " + roundSize() + "문항 · 할 때마다 달라져요") +
      (walkOn() ? pick("#walk", I.icon("walk"), esc(S.WALK_TITLE), esc(S.WALK_DESC), esc(S.WALK_TAG)) : "") +
      "</nav>" +
      '<div class="sisterbox"><div><b>내 마음 상태가 궁금하다면</b><span>우울·불안·스트레스를 살펴보는 익명 자가검진이에요.</span></div>' +
      maeumBtn("shim-home", "구름마음 검진") + "</div>" +
      '<div class="garden">' + I.garden() + "</div></div>",
      function () {
        var el = document.getElementById("msg"), i = 0;
        function set() {
          var m = S.MESSAGES[i % S.MESSAGES.length], t = esc(m.t), e = esc(m.em);
          el.innerHTML = "<span>" + t.replace(e, '<span class="hl">' + e + "</span>") + "</span>";
        }
        set();
        if (!reduce) msgTimer = setInterval(function () {
          el.classList.add("fade");
          setTimeout(function () { i++; set(); el.classList.remove("fade"); }, 500);
        }, 5500);
      });
  }

  /* ---------- 호흡 가이드 ---------- */
  var sel = { id: (S.PRESETS[0] || { id: "rest" }).id, min: (S.PRESETS[0] || { min: 1 }).min };
  function preset(id) { return S.PRESETS.filter(function (x) { return x.id === id; })[0]; }
  function breathSetup(dir) {
    view("breath"); var p = preset(sel.id);
    show('<section class="panel">' + backLink() + "<h2>호흡 가이드</h2>" +
      (S.BREATH_INTRO ? '<p class="lead">' + esc(S.BREATH_INTRO) + "</p>" : "") + '<p class="lead">지금 상황에 맞는 걸 골라 보세요.</p>' +
      '<div class="opts">' + S.PRESETS.map(function (x) {
        return '<button type="button" class="opt" data-p="' + x.id + '" aria-pressed="' + (x.id === sel.id) + '"><b>' + esc(x.name) + "</b> · " + esc(x.desc) + "<small>" + esc(x.pattern) + "</small></button>";
      }).join("") + "</div>" +
      '<div class="label">시간</div><div class="chips">' + [1, 3, 5].map(function (m) {
        return '<button type="button" class="chip" data-m="' + m + '" aria-pressed="' + (m === sel.min) + '">' + m + "분</button>";
      }).join("") + "</div>" +
      '<ul class="ready">' + S.BREATH_READY.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      '<p class="safe">' + esc((S.BREATH_AIM ? S.BREATH_AIM + " " : "") + S.BREATH_SAFE) + "</p>" +
      (SND.ok
        ? '<div class="actions start2"><button type="button" class="btn' + (SND.last() === "0" ? "" : " primary") + '" data-snd="1">소리 켜고 시작</button><button type="button" class="btn' + (SND.last() === "0" ? " primary" : "") + '" data-snd="0">소리 없이 시작</button></div>' +
          '<p class="sndnote">잔잔한 물결 소리가 들숨에 밀려오고 날숨에 물러나요. 안 들리면 휴대폰 음량이나 무음 모드를 확인해 주세요.</p>'
        : '<div class="actions"><button type="button" class="btn primary" data-snd="0">시작하기</button></div>') + "</section>",
      function () {
        app.querySelectorAll(".opt").forEach(function (b) {
          b.onclick = function () {
            sel.id = b.dataset.p; sel.min = preset(sel.id).min;
            app.querySelectorAll(".opt").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
            app.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(Number(x.dataset.m) === sel.min)); });
          };
        });
        app.querySelectorAll(".chip").forEach(function (b) {
          b.onclick = function () {
            sel.min = Number(b.dataset.m);
            app.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          };
        });
        app.querySelectorAll("[data-snd]").forEach(function (b) {
          b.onclick = function () { if (SND.ok) SND.choose(b.dataset.snd === "1"); session(preset(sel.id), sel.min * 60); };
        });
      }, dir);
  }

  function session(p, totalSec) {
    var cycle = p.inS + p.holdS + p.outS, total = Math.max(1, Math.round(totalSec / cycle)) * cycle;
    C.trackOnce("숨쉼 · 호흡 시작 · " + p.name, "호흡 가이드를 시작한 방문 수");
    function sndStat() { C.trackOnce("숨쉼 · 소리와 함께", "소리를 켜고 호흡 가이드를 한 방문 수"); }
    if (SND.on) sndStat();
    view("session");
    var petals = ""; for (var k = 0; k < 7; k++) petals += '<span class="pf" style="left:' + (8 + k * 13) + '%;animation-delay:-' + (k * 1.7).toFixed(1) + 's;animation-duration:' + (10 + (k % 3) * 2) + 's"></span>';
    show('<section class="panel stage">' + petals + '<div class="orbwrap"><div class="orb" id="orb">' + I.orb() + "</div></div>" +
      '<div class="phase" id="phase" role="status">곧 시작해요</div><div class="count" id="cnt" aria-hidden="true"></div>' +
      '<div class="bar" aria-hidden="true"><i id="bar"></i></div><div class="left" id="left"></div>' +
      '<div class="psnd">' + SND.button() + "</div>" +
      '<div class="actions"><button type="button" class="btn" id="pause">잠깐 멈춤</button><button type="button" class="btn" id="quit">그만하기</button></div></section>',
      function () {
        document.body.classList.add("session-mode");
        try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { wake = w; }, function () {}); } catch (e) {}
        var orb = document.getElementById("orb"), phaseEl = document.getElementById("phase"), cnt = document.getElementById("cnt"),
            bar = document.getElementById("bar"), left = document.getElementById("left"), pauseB = document.getElementById("pause");
        var elapsed = 0, last = performance.now(), paused = false, cur = "";
        function pause(on) { paused = on; last = performance.now(); pauseB.textContent = on ? "이어서 하기" : "잠깐 멈춤"; SND.hold(on); if (on) phaseEl.textContent = "멈춘 상태예요"; else cur = ""; }
        pauseB.onclick = function () { pause(!paused); };
        /* 도중에 소리를 켜면 지금 숨부터 바로 맞춰 울립니다 */
        SND.bind(app.querySelector(".sndb"), function (on) { if (!on) return; sndStat(); if (paused) SND.hold(true); else cur = ""; });
        document.getElementById("quit").onclick = function () { cleanup(); breathSetup(); };
        document.addEventListener("visibilitychange", function h() {
          if (!timer) { document.removeEventListener("visibilitychange", h); return; }
          if (document.visibilityState === "hidden" && !paused) pause(true);
        });
        function tick() {
          var now = performance.now(); if (paused) return;
          elapsed += Math.min(now - last, 500); last = now;
          var t = elapsed / 1000;
          if (t >= total) { finish(p); return; }
          var c = t % cycle, ph, rem;
          if (c < p.inS) { ph = "in"; rem = p.inS - c; }
          else if (c < p.inS + p.holdS) { ph = "hold"; rem = p.inS + p.holdS - c; }
          else { ph = "out"; rem = cycle - c; }
          if (ph !== cur) {
            cur = ph;
            phaseEl.textContent = (S.BREATH_PHASE || { "in": "들이쉬어요", hold: "잠시 멈춰요", out: "내쉬어요" })[ph];
            orb.style.setProperty("--d", (ph === "in" ? p.inS : p.outS) + "s");
            orb.className = "orb " + ph;
            SND.phase(ph, rem);
          }
          cnt.textContent = Math.ceil(rem);
          bar.style.width = (t / total * 100) + "%";
          var r = Math.ceil(total - t); left.textContent = "남은 시간 " + Math.floor(r / 60) + ":" + ("0" + (r % 60)).slice(-2);
        }
        timer = setInterval(tick, 100);
      });
  }

  function finish(p) {
    SND.finish(); cleanup(); view("breath");
    C.trackOnce("숨쉼 · 호흡 완료 · " + p.name, "호흡 가이드를 끝까지 한 방문 수");
    show('<section class="panel done">' + I.sprout("B") + "<h2>수고하셨어요</h2><p class=\"lead\">" + esc(S.BREATH_DONE) + "</p>" +
      (S.BREATH_CHECK ? '<p class="lead">' + esc(S.BREATH_CHECK) + "</p>" : "") + (S.BREATH_DONE_MORE ? '<p class="lead">' + esc(S.BREATH_DONE_MORE) + "</p>" : "") +
      '<div class="actions"><button type="button" class="btn primary" id="again">한 번 더</button><a class="btn" href="#myth">OX 퀴즈 해 보기</a>' +
      maeumBtn("shim-breath-done", "내 마음 검진해 보기") + "</div></section>",
      function () { document.getElementById("again").onclick = function () { breathSetup(); }; });
  }

  /* ---------- 마음 건강, 맞을까요? ---------- */
  var mq = { i: 0, right: 0 }, quiz = [];
  function roundSize() { return Math.min(S.MYTH_PER_ROUND || 12, S.MYTHS.length); }
  function pickRound() {
    var n = roundSize(), yes = shuffle(S.MYTHS.filter(function (q) { return q.ok; })), no = shuffle(S.MYTHS.filter(function (q) { return !q.ok; }));
    var wy = Math.min(yes.length, Math.round(n * 0.4)), wn = Math.min(no.length, n - wy); wy = Math.min(yes.length, n - wn);
    return shuffle(yes.slice(0, wy).concat(no.slice(0, wn)));
  }
  function mythStart() { mq = { i: 0, right: 0 }; quiz = pickRound(); C.trackOnce("숨쉼 · OX 퀴즈 시작", "퀴즈를 시작한 방문 수"); mythQ("up"); }
  function mythQ(dir) {
    view("myth");
    if (!quiz.length) quiz = pickRound();
    var q = quiz[mq.i], n = quiz.length, fl = "";
    for (var k = 0; k < n; k++) fl += I.flowerDot(k < mq.i ? (k === mq.i - 1 && dir === "next" ? "done fresh" : "done") : (k === mq.i ? "now" : ""));
    show('<section class="panel">' + backLink() + '<div class="fl-row" aria-hidden="true">' + fl + "</div>" +
      '<div class="qno">' + (mq.i + 1) + " / " + n + (q.adv ? ' <span class="adv">잘 모르는 이야기</span>' : "") + "</div>" +
      '<p class="qtext">' + esc(q.q) + "</p>" +
      '<div class="ox"><button type="button" data-v="1" aria-label="맞는 말이에요"><b>O</b>맞는 말</button><button type="button" data-v="0" aria-label="틀린 말이에요"><b>X</b>틀린 말</button></div>' +
      '<div id="rv"></div></section>',
      function () {
        var btns = app.querySelectorAll(".ox button");
        btns.forEach(function (b) {
          b.onclick = function () {
            var said = b.dataset.v === "1";
            if (said === q.ok) mq.right++;
            btns.forEach(function (x) { x.disabled = true; });
            b.classList.add("pick");
            var last = mq.i === n - 1;
            document.getElementById("rv").innerHTML = '<div class="reveal"><h3 class="' + (q.ok ? "t-ok" : "t-no") + '">' + (q.ok ? "사실이에요" : "오해예요") + "</h3><p>" + esc(q.a) + "</p>" + (q.src ? '<p class="src">참고: ' + esc(q.src) + "</p>" : "") + "</div>" +
              '<div class="actions"><button type="button" class="btn primary" id="nx">' + (last ? "결과 보기" : "다음") + "</button></div>";
            C.linkNums(document.getElementById("rv"));
            var nx = document.getElementById("nx"); nx.focus();
            nx.onclick = function () { mq.i++; if (mq.i >= n) mythDone(); else mythQ("next"); };
          };
        });
      }, dir);
  }
  function mythDone() {
    C.trackOnce("숨쉼 · OX 퀴즈 완료", "퀴즈를 끝까지 푼 방문 수"); view("myth");
    show('<section class="panel done">' + I.sprout("M") + "<h2>잘하셨어요, 수고 많으셨어요</h2>" +
      '<p class="myth-score">' + quiz.length + "문제 중 " + mq.right + "개를 맞혔어요</p>" +
      '<p class="lead">' + esc(S.MYTH_DONE_NOTE) + "</p>" +
      '<div class="actions"><a class="btn primary" href="#breath">숨 고르러 가기</a><button type="button" class="btn" id="re">다시 해 보기</button>' +
      maeumBtn("shim-myth-done", "내 마음 검진해 보기") + "</div></section>",
      function () { document.getElementById("re").onclick = mythStart; }, "next");
  }

  /* ---------- 마음 카드 ---------- */
  /* 저장한 카드와 본 카드는 "문구"로 기억합니다. 카드를 지우거나 순서를 바꿔도 다른 카드에 하트가 옮겨 가지 않습니다.
     (문구를 고친 카드는 저장이 풀립니다.) */
  function toIdx(arr) { var out = []; (arr || []).forEach(function (t) { for (var k = 0; k < S.CARDS.length; k++) if (S.CARDS[k].t === t) { out.push(k); break; } }); return out; }
  function toTxt(a) { return a.map(function (k) { return S.CARDS[k] && S.CARDS[k].t; }).filter(Boolean); }
  var SAVED_KEY = "shimSavedT", memSaved = [];
  function getSaved() { try { var v = localStorage.getItem(SAVED_KEY); return v ? toIdx(JSON.parse(v)) : memSaved; } catch (e) { return memSaved; } }
  function setSaved(a) { memSaved = a; try { localStorage.setItem(SAVED_KEY, JSON.stringify(toTxt(a))); } catch (e) {} }
  var deck = { cat: "all", queue: [], cur: -1, shown: 0, auto: false };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pool() {
    var sv = getSaved(), out = [];
    S.CARDS.forEach(function (c, i) { if (deck.cat === "all" || (deck.cat === "saved" ? sv.indexOf(i) >= 0 : c.k === deck.cat)) out.push(i); });
    return out;
  }
  /* 무작위 출력: 매번 섞어서 보여 주고, 이 기기에서 아직 안 본 카드를 먼저 보여 줍니다. 다 보면 처음부터 다시 섞습니다. */
  var SEEN_KEY = "shimSeenT", memSeen = [];
  function getSeen() { try { var v = localStorage.getItem(SEEN_KEY); return v ? toIdx(JSON.parse(v)) : memSeen; } catch (e) { return memSeen; } }
  function setSeen(a) { memSeen = a; try { localStorage.setItem(SEEN_KEY, JSON.stringify(toTxt(a))); } catch (e) {} }
  function nextIdx() {
    if (!deck.queue.length) {
      var ids = pool(), seen = getSeen();
      var unseen = ids.filter(function (i) { return seen.indexOf(i) < 0; });
      if (!unseen.length) { setSeen(seen.filter(function (i) { return ids.indexOf(i) < 0; })); unseen = ids.slice(); }
      var rest = ids.filter(function (i) { return unseen.indexOf(i) < 0; });
      deck.queue = shuffle(rest).concat(shuffle(unseen)); /* 뒤에서부터 꺼내므로 안 본 카드가 먼저 나옵니다 */
      var L = deck.queue.length;
      if (L > 1 && deck.queue[L - 1] === deck.cur) { var x = deck.queue[L - 1]; deck.queue[L - 1] = deck.queue[0]; deck.queue[0] = x; }
    }
    var pick = deck.queue.pop();
    if (pick !== undefined) { var sn = getSeen(); if (sn.indexOf(pick) < 0) { sn.push(pick); setSeen(sn); } }
    return pick;
  }
  function cardHtml(i) {
    var c = S.CARDS[i], saved = getSaved().indexOf(i) >= 0;
    var help = c.help ? '<div class="chelp">' + window.SITE_CONFIG.CONTACTS.slice(0, 3).map(function (x) { return esc(x.label) + ' <span class="num">' + x.num + "</span>"; }).join(" · ") + "</div>" : "";
    return '<article class="ccard k-' + c.k + '" data-i="' + i + '"><span class="kind">' + esc(S.CARD_CATS[c.k]) + "</span>" +
      '<button type="button" class="save" aria-pressed="' + saved + '" aria-label="' + (saved ? "저장 취소" : "이 카드 저장") + '">' + (saved ? "♥" : "♡") + "</button>" +
      '<p class="ctext">' + esc(c.t) + "</p>" + help + I.motif(c.k) + "</article>";
  }
  function cardsView() {
    view("cards");
    C.trackOnce("숨쉼 · 마음 카드 시작", "마음 카드를 연 방문 수");
    deck.queue = []; deck.cur = -1; deck.shown = 0;
    var chips = ["all", "emp", "cmf", "rest", "with", "saved"].map(function (k) {
      return '<button type="button" class="chip" data-c="' + k + '" aria-pressed="' + (k === deck.cat) + '">' + (k === "saved" ? "♥ 저장" : esc(S.CARD_CATS[k])) + "</button>";
    }).join("");
    show('<section class="panel">' + backLink() + "<h2>마음 카드</h2>" +
      '<p class="lead">마음에 와닿는 말을 천천히 읽어 보세요. 끝없이 이어져요.</p>' +
      '<div class="catchips" role="group" aria-label="카드 종류">' + chips + "</div>" +
      '<div class="deck" id="deck"></div><div class="vh" id="clive" aria-live="polite"></div>' +
      '<div class="deckbar"><button type="button" class="btn primary" id="cnext">다음 카드 →</button><button type="button" class="btn" id="cauto" aria-pressed="false">자동으로 넘기기</button></div>' +
      '<p class="deckhint">옆으로 밀거나 키보드 ← → 로도 넘길 수 있어요. 저장한 카드는 이 기기에만 남아요.</p></section>',
      function () {
        var dk = document.getElementById("deck"), live = document.getElementById("clive"), autoB = document.getElementById("cauto");
        function schedule() {
          clearTimeout(cardTimer); if (!deck.auto) return;
          var len = (S.CARDS[deck.cur] ? S.CARDS[deck.cur].t.length : 20);
          cardTimer = setTimeout(function () { if (!document.hidden) go(false); schedule(); }, 5000 + len * 90);
        }
        function go(manual, dirR) {
          var i = nextIdx(); var prev = dk.querySelector(".ccard");
          if (i === undefined) {
            dk.innerHTML = '<div class="empty">' + (deck.cat === "saved" ? "하트를 눌러 저장하면 여기서 다시 볼 수 있어요." : "카드가 없어요.") + "</div>"; deck.cur = -1; return;
          }
          deck.cur = i; deck.shown++;
          if (deck.shown === 5) C.trackOnce("숨쉼 · 마음 카드 5장 넘김", "카드를 5장 이상 본 방문 수");
          var tmp = document.createElement("div"); tmp.innerHTML = cardHtml(i); var el = tmp.firstChild; C.linkNums(el);
          var emp = dk.querySelector(".empty"); if (emp) emp.remove();
          if (prev) { if (reduce) prev.remove(); else { prev.classList.add(dirR ? "leave-r" : "leave-l"); setTimeout(function () { prev.remove(); }, 360); } }
          el.classList.add("enter"); dk.appendChild(el);
          if (manual) { live.textContent = S.CARDS[i].t; schedule(); }
        }
        document.getElementById("cnext").onclick = function () { go(true); };
        autoB.onclick = function () {
          deck.auto = !deck.auto; autoB.setAttribute("aria-pressed", String(deck.auto)); autoB.textContent = deck.auto ? "자동 넘김 끄기" : "자동으로 넘기기"; autoB.classList.toggle("primary", deck.auto);
          if (deck.auto) C.trackOnce("숨쉼 · 마음 카드 자동 넘김", "자동 넘김을 켠 방문 수"); schedule();
        };
        app.querySelectorAll(".catchips .chip").forEach(function (b) {
          b.onclick = function () {
            deck.cat = b.dataset.c; deck.queue = [];
            app.querySelectorAll(".catchips .chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
            dk.innerHTML = ""; go(true);
          };
        });
        dk.addEventListener("click", function (e) {
          var sb = e.target.closest && e.target.closest(".save"); if (!sb) return;
          var i = Number(sb.closest(".ccard").dataset.i), a = getSaved(), at = a.indexOf(i);
          if (at >= 0) a.splice(at, 1); else { a.push(i); C.trackOnce("숨쉼 · 마음 카드 저장", "카드를 저장한 방문 수"); }
          setSaved(a); var on = a.indexOf(i) >= 0;
          sb.setAttribute("aria-pressed", String(on)); sb.textContent = on ? "♥" : "♡"; sb.setAttribute("aria-label", on ? "저장 취소" : "이 카드 저장");
        });
        var sx = null;
        dk.addEventListener("pointerdown", function (e) { sx = e.target.closest(".save, a") ? null : e.clientX; });
        dk.addEventListener("pointerup", function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(true, dx > 0); });
        document.onkeydown = function (e) { if (location.hash === "#cards" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); go(true, e.key === "ArrowLeft"); } };
        go(true);
      });
  }

  /* ---------- 오늘 기운만큼 걷기 (내용은 content.js의 WALK_LEVELS, 화면을 없애려면 WALK_ON: false) ---------- */
  function walkOn() { return S.WALK_ON !== false; }
  function walkView() {
    view("walk");
    C.trackOnce("숨쉼 · 걷기 열람", "'오늘 기운만큼 걷기'를 연 방문 수");
    var LV = S.WALK_LEVELS || [];
    function waysHtml(v) {
      return '<p class="label" id="wwask">' + esc(S.WALK_WAYS_ASK) + '</p><div class="wways" role="group" aria-labelledby="wwask">' + v.ways.map(function (w, k) {
        return '<button type="button" class="chip" data-way="' + k + '" aria-pressed="false">' + esc(w.t) + "</button>";
      }).join("") + '</div><p class="wwtx" id="wwtx">' + esc(S.WALK_WAYS_NONE) + "</p>";
    }
    function levelHtml(v) {
      return '<article class="wstep">' + (v.ways ? I.town() : "") + '<p class="wsmeta">' + v.meta.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</p><h3>" + esc(v.title) + "</h3>" +
        v.lines.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + (v.ways ? waysHtml(v) : "") + (v.note ? '<p class="wsnote">' + esc(v.note) + "</p>" : "") +
        (v.btn ? '<a class="btn act wide" href="' + esc(v.btn.href) + '">' + esc(v.btn.t) + "</a>" : "") + "</article>";
    }
    /* 걸으면서 해 볼 만한 것: 고르면 그림에서 그 자리를 짚어 주고, 같은 버튼을 다시 누르면 풀립니다 */
    function bindWays(v) {
      var bs = app.querySelectorAll("[data-way]"), tx = document.getElementById("wwtx"), art = app.querySelector(".wtown"), h = 0;
      /* 고를 때마다 아래 글이 밀리지 않게, 가장 긴 말에 맞춰 칸 높이를 미리 잡아 둡니다 */
      v.ways.forEach(function (w) { tx.textContent = w.d; h = Math.max(h, tx.offsetHeight); });
      tx.textContent = S.WALK_WAYS_NONE; tx.style.minHeight = h + "px";
      bs.forEach(function (b) {
        b.onclick = function () {
          var on = b.getAttribute("aria-pressed") !== "true", w = v.ways[Number(b.dataset.way)];
          bs.forEach(function (x) { x.setAttribute("aria-pressed", String(on && x === b)); });
          art.setAttribute("data-on", on ? w.art : "");
          tx.textContent = on ? w.d : S.WALK_WAYS_NONE;
          tx.classList.remove("swap"); void tx.offsetWidth; tx.classList.add("swap");
          if (on) C.trackOnce("숨쉼 · 걷는 방법 · " + w.t, "걸으면서 해 볼 만한 것을 고른 방문 수");
        };
      });
    }
    show('<section class="panel">' + backLink() + "<h2>" + esc(S.WALK_TITLE) + '</h2><p class="lead">' + esc(S.WALK_INTRO) + "</p>" +
      '<p class="label" id="wask">' + esc(S.WALK_ASK) + '</p><div class="wlv" role="group" aria-labelledby="wask">' + LV.map(function (v, k) {
        return '<button type="button" class="chip" data-lv="' + k + '" aria-pressed="' + (k === 0) + '">' + esc(v.t) + "</button>";
      }).join("") + '</div><div id="wbox" aria-live="polite">' + levelHtml(LV[0]) + "</div></section>",
      function () {
        app.querySelectorAll("[data-lv]").forEach(function (b) {
          b.onclick = function () {
            var v = LV[Number(b.dataset.lv)];
            app.querySelectorAll("[data-lv]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
            document.getElementById("wbox").innerHTML = levelHtml(v);
            if (v.ways) bindWays(v);
            C.trackOnce("숨쉼 · 걷기 고름 · " + v.title, "'오늘 기운'을 고른 방문 수");
          };
        });
        if (LV[0].ways) bindWays(LV[0]);
      });
  }

  /* '1분 숨 고르기 바로 시작': 지난번에 소리와 함께 했다면, 누른 순간에 소리를 켜 둡니다 */
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest('a[href="#quick"]') && SND.ok && SND.last() === "1") quickSound = SND.start();
  });

  function route() {
    var keep = quickSound && location.hash === "#quick"; quickSound = false;
    cleanup(keep);
    var h = location.hash.replace("#", "");
    try {
      if (h === "quick") { C.trackOnce("숨쉼 · 1분 숨 고르기 바로 시작", "처음 화면의 '1분 숨 고르기 바로 시작'을 누른 방문 수"); session(S.PRESETS[0], 60); }
      else if (h === "breath") breathSetup(); else if (h === "myth") mythStart(); else if (h === "cards") cardsView(); else if (h === "walk" && walkOn()) walkView(); else home();
    } catch (e) {
      if (window.console) console.error(e);
      app.innerHTML = '<section class="panel"><h2>화면을 불러오지 못했어요</h2><p class="lead">새로고침(Ctrl+F5)을 해 주세요. 계속 안 되면 관리자에게 알려 주세요.</p></section>';
    }
  }
  window.addEventListener("hashchange", route);
  route();
})();

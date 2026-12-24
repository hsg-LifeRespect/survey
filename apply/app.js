/* ===== 상담 신청 화면 (20261224d) =====
   흐름: ① 적기 → ② 신청 메시지 확인 · 보낼 방법 고르기 → ③ (카카오톡·인스타그램) 붙여넣기 안내 → ④ 보냈는지 확인 → ⑤ 끝
     문자       : 받는 번호와 내용이 채워진 문자 창이 열립니다. 이용자는 보내기만 누릅니다.
     카카오톡    : 대화방 입력칸을 미리 채우는 공식 기능이 없어서, 내용을 자동으로 복사한 뒤 센터 채널 대화방을 엽니다.
     인스타그램  : ig.me 링크도 입력칸을 미리 채우는 기능이 없어서, 카카오톡과 같은 방식입니다.
   개인정보: 적은 내용은 이 화면이 열려 있는 동안 메모리에만 있습니다.
             저장(localStorage · sessionStorage · 쿠키)하지 않고, 서버나 통계로 보내지 않습니다.
             통계에는 '어느 단계까지 몇 번 왔는지'만 쌓입니다(예: 상담 신청 · 보낼 방법 · 문자). */
(function () {
  "use strict";
  var C = window.Common, I = window.Illus, A = window.APPLY_CONFIG || {}, TO = window.SITE_CONFIG.APPLY || {};
  var app = document.getElementById("app");
  var esc = C.esc;

  /* ---------- 기기 ---------- */
  var UA = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(UA);
  var isPhone = isIOS || isAndroid || /Mobi/i.test(UA);
  var inApp = /KAKAOTALK/i.test(UA) ? "카카오톡" : /Instagram/i.test(UA) ? "인스타그램" : /NAVER\(inapp/i.test(UA) ? "네이버" :
    /FBAN|FBAV/i.test(UA) ? "페이스북" : /\bLine\//i.test(UA) ? "라인" : /BAND\//i.test(UA) ? "밴드" : "";

  /* ---------- 받는 곳: shared/config.js 의 APPLY 를 shared/common.js 가 읽어 둔 값 ---------- */
  var SMS_NUM = C.applyTo.sms, KAKAO_ID = C.applyTo.kakao, INSTA_ID = C.applyTo.instagram;
  var IOS_JOIN = ["&", "?", "?&", ";"].indexOf(A.SMS_IOS_JOIN) >= 0 ? A.SMS_IOS_JOIN : "&";
  var NOTE_MAX = Math.max(20, Number(A.NOTE_MAX) || 150);
  var CENTER_TEL = (function () {
    var c = (window.SITE_CONFIG.CONTACTS || []).filter(function (x) { return x.key === "center"; })[0];
    return c ? c.num : "";
  })();

  /* ---------- 그림 글자 ---------- */
  var SVG = {
    bubble: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 3.5C6.8 3.5 2.6 6.8 2.6 10.9c0 2.6 1.7 4.9 4.3 6.2l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.4 0 .9.1 1.3.1 5.2 0 9.4-3.3 9.4-7.5S17.2 3.5 12 3.5z"/></svg>',
    plane: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M21.6 2.6a.9.9 0 0 0-1-.2L2.9 9.6a.9.9 0 0 0 0 1.7l6.9 2.6 2.6 6.9a.9.9 0 0 0 1.7 0l7.2-17.2a.9.9 0 0 0-.2-1zM10.6 12.2 5.7 10.4l11.6-4.8-6.7 6.6zm1.2 1.2 6.7-6.6-4.8 11.5-1.9-4.9z"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9zm3 4a1.6 1.6 0 0 1 .8 3v1.6h-1.6V17a1.6 1.6 0 0 1 .8-3z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 17.3V21h3.7L17.8 9.9l-3.7-3.7L3 17.3zm17.7-10.2a1 1 0 0 0 0-1.4l-2.4-2.4a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7 1.9-1.7z"/></svg>'
  };

  /* ---------- 보낼 방법 ---------- */
  var M = {
    sms: {
      name: "휴대폰 문자", app: "문자 앱", tag: "문자", ro: "로", ready: !!SMS_NUM, icon: C.icon("msg"),
      desc: "번호와 내용이 채워진 문자 창이 열려요. <b>보내기</b>만 누르면 끝이에요.",
      test: "받는 번호 없음"
    },
    kakao: {
      name: "카카오톡", app: "카카오톡", tag: "카카오톡", ro: "으로", ready: !!KAKAO_ID, icon: SVG.bubble,
      url: KAKAO_ID ? "https://pf.kakao.com/" + encodeURIComponent(KAKAO_ID) + "/chat" : "",
      place: "카카오톡 채널 대화방", openLabel: "카카오톡 대화방 열기",
      desc: "센터 채널 대화방이 열려요. <b>붙여넣기</b> 한 번, 보내기 한 번이면 돼요.",
      test: "복사만 해요"
    },
    instagram: {
      name: "인스타그램 DM", app: "인스타그램", tag: "인스타그램", ro: "으로", ready: !!INSTA_ID, icon: SVG.plane,
      url: INSTA_ID ? "https://ig.me/m/" + encodeURIComponent(INSTA_ID) : "",
      place: "인스타그램 대화창", openLabel: "인스타그램 대화창 열기",
      desc: "센터 인스타그램 대화창이 열려요. <b>붙여넣기</b> 한 번, 보내기 한 번이면 돼요.",
      test: "복사만 해요"
    }
  };
  /* 받는 곳이 정해진 방법만 보여 줍니다. 하나도 없으면(미리 보기) 모두 시험 모드로 보여 줍니다. */
  var METHODS = (A.METHODS || ["sms", "kakao", "instagram"]).filter(function (k) { return M[k] && (M[k].ready || !C.applyReady); });
  var SHOW = { yes: "네, 괜찮아요", no: "센터 이름 없이 연락해 주세요" };
  var SHOW_MSG = { yes: "괜찮아요", no: "센터 이름 없이 연락 부탁드려요" };

  /* 어디서 왔는지: 검진 결과에서 왔으면 '점수는 함께 가지 않아요'를, 위급 신호 화면(#now)에서 왔으면 전화 안내를 먼저 보여 줍니다 */
  var FROM_TEST = C.from === "maeum-result-apply", URGENT = location.hash === "#now";

  /* ---------- 상태: 화면 메모리에만 ---------- */
  var F = { name: "", phone: "", age: "", times: [], show: "", note: "" };
  var cur = { view: "", method: "", copied: null, openedAt: 0, hiddenAt: 0, done: null };

  /* ---------- 통계: 몇 번 눌렸는지만 ---------- */
  function stat(name, desc) { C.trackOnce("상담 신청 · " + name, desc || "상담 신청 화면에서 이 단계까지 온 방문 수"); }

  /* ---------- 신청 메시지 ---------- */
  function phoneDigits(v) { return String(v || "").replace(/\D/g, ""); }
  function fmtPhone(v) {
    var d = phoneDigits(v).slice(0, 11);
    if (d.length < 4) return d;
    if (d.length < 8) return d.slice(0, 3) + "-" + d.slice(3);
    return d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(d.length - 4);
  }
  function phoneOk(v) { return /^01[016789]\d{7,8}$/.test(phoneDigits(v)); }

  function buildMessage() {
    var vals = {
      "꼬리표": A.TAG || "상담 신청",
      "이름": F.name.trim(),
      "연락처": F.phone ? fmtPhone(F.phone) : (A.NO_PHONE_TEXT || "이 메시지를 보낸 곳으로 연락 부탁드려요"),
      "나이대": F.age,
      "시간": F.times.join(", "),
      "센터이름표시": SHOW_MSG[F.show] || "",
      "하고싶은말": F.note.trim().replace(/\s*\n\s*/g, "\n")
    };
    var out = [];
    (A.TEMPLATE || []).forEach(function (line) {
      var blank = false;
      var s = String(line).replace(/\{([^}]+)\}/g, function (all, k) {
        if (!(k in vals)) return all;
        if (!vals[k]) blank = true;
        return vals[k];
      });
      if (!blank) out.push(s);
    });
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function smsHref() {
    var body = encodeURIComponent(buildMessage());
    return "sms:" + SMS_NUM + (isIOS ? IOS_JOIN : "?") + "body=" + body;
  }

  /* ---------- 복사 ---------- */
  function legacyCopy(text) {
    var ta = document.createElement("textarea"), ok = false;
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.setAttribute("aria-hidden", "true");
    ta.style.cssText = "position:fixed;top:0;left:-9999px;width:1px;height:1px;opacity:0;font-size:16px;";
    document.body.appendChild(ta);
    try {
      if (isIOS) {
        ta.contentEditable = "true"; ta.readOnly = false;
        var r = document.createRange(); r.selectNodeContents(ta);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        ta.setSelectionRange(0, text.length);
      } else {
        ta.select();
      }
      ok = document.execCommand("copy");
    } catch (e) { ok = false; }
    if (ta.parentNode) ta.parentNode.removeChild(ta);
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    return !!ok;
  }
  /* 누른 순간(사용자 동작 안)에 불러야 합니다. 결과는 true/false 로 돌려줍니다. */
  function copyText(text) {
    var api = navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext;
    if (!api) return Promise.resolve(legacyCopy(text));
    var p;
    try { p = navigator.clipboard.writeText(text); } catch (e) { return Promise.resolve(legacyCopy(text)); }
    return Promise.resolve(p).then(function () { return true; }, function () { return legacyCopy(text); });
  }
  function copyNow(k) {
    cur.copied = "wait";
    var mine = cur.copyRun = (cur.copyRun || 0) + 1;
    return copyText(buildMessage()).then(function (ok) {
      if (mine !== cur.copyRun) return ok;
      cur.copied = ok;
      if (!ok) stat("자동 복사 안 됨 · " + M[k].tag, "자동 복사가 되지 않은 방문 수(앱 안 브라우저 등)");
      paintCopy();
      return ok;
    });
  }

  /* ---------- 화면 조각 ---------- */
  function steps(n) {
    var names = ["적기", "확인", "보내기"];
    return '<ol class="steps" aria-label="신청 단계">' + names.map(function (t, i) {
      var k = i + 1, cls = k < n ? "done" : k === n ? "on" : "";
      return '<li class="' + cls + '"' + (k === n ? ' aria-current="step"' : "") + '><span class="sn" aria-hidden="true">' + (k < n ? "✓" : k) + "</span>" +
        t + (k < n ? '<span class="vh"> (끝남)</span>' : "") + "</li>";
    }).join("") + "</ol>";
  }
  function urgent() {
    return '<div class="urgent"><p><b>지금 많이 위험하다면</b> 신청을 기다리지 말고 바로 전화해 주세요.</p><div class="ubtns">' +
      '<a class="call" href="tel:109">' + C.icon("phone") + "<span>109 전화하기</span></a>" +
      '<a class="call sub" href="tel:119" aria-label="119 전화하기">' + C.icon("phone") + "<span>119</span></a></div></div>";
  }
  function err(k) { return '<p class="ferr" id="e-' + k + '" hidden></p>'; }
  function chip(g, v, label, on, one) {
    var m = String(label).match(/^(.+?)\s*\((.+)\)$/);
    var text = m ? '<span class="cm">' + esc(m[1]) + '</span><span class="cs">' + esc(m[2]) + "</span>" : esc(label);
    return '<button type="button" class="chip' + (one ? " one" : "") + '" data-g="' + g + '" data-v="' + esc(v) + '" aria-pressed="' + (on ? "true" : "false") + '">' + text + "</button>";
  }
  function group(k, title, must, help, chipsHtml, cls) {
    return '<fieldset class="fld" id="fld-' + k + '"' + (help ? ' aria-describedby="h-' + k + '"' : "") + '>' +
      '<legend class="flab">' + esc(title) + ' <span class="tag' + (must ? " must" : "") + '">' + (must ? "꼭" : "선택") + "</span></legend>" +
      (help ? '<p class="fhelp" id="h-' + k + '">' + esc(help) + "</p>" : "") +
      '<div class="chips ' + (cls || "") + '">' + chipsHtml + "</div>" + err(k) + "</fieldset>";
  }

  /* 시안을 여는 담당자에게만 보이는 안내(실제 사이트의 이용자에게는 보이지 않습니다)
       받는 곳이 비어 있을 때 : 시험 모드라는 것과, 어디를 채우면 작동하는지
       받는 곳을 적었을 때   : 내 컴퓨터에서 열면 '받는 곳'이 적은 대로 보여, 올리기 전에 눈으로 확인할 수 있습니다 */
  function testNote() {
    if (C.applyReady && !C.local) return "";
    var bad = C.applyBad.map(function (b) { return "<li>" + esc(b.name) + " ‘" + esc(b.value) + "’을(를) 알아볼 수 없어요. " + esc(b.tip) + "</li>"; }).join("");
    if (!C.applyReady) return '<div class="testnote"><p><b>시험 모드</b> · ' + (bad ? "받는 곳을 다시 확인해 주세요." : "받는 곳이 비어 있어, 보내도 센터로 가지 않아요.") + "</p>" + (bad ? "<ul>" + bad + "</ul>" : "") +
      "<p>shared/config.js 맨 위 <b>APPLY</b>에 센터 번호를 적으면 바로 작동해요.</p></div>";
    var to = [SMS_NUM && "문자 " + TO.SMS_NUMBER, KAKAO_ID && "카카오톡 " + KAKAO_ID, INSTA_ID && "인스타그램 " + INSTA_ID].filter(Boolean);
    return '<div class="testnote ok"><p><b>받는 곳</b> · ' + esc(to.join(", ")) + "</p>" + (bad ? "<ul>" + bad + "</ul>" : "") +
      "<p>이 안내는 내 컴퓨터에서 열었을 때만 보여요.</p></div>";
  }

  /* ---------- ① 적기 ---------- */
  function viewWrite() {
    var f = "";
    f += '<div class="fld" id="fld-name"><label class="flab" for="in-name">이름 <span class="tag must">꼭</span></label>' +
      '<p class="fhelp" id="h-name">실명이 부담되면 성이나 불러 드릴 이름만 적어도 돼요.</p>' +
      '<input class="inp" id="in-name" type="text" maxlength="20" autocomplete="name" enterkeyhint="next" value="' + esc(F.name) + '" aria-describedby="h-name e-name" aria-required="true">' + err("name") + "</div>";
    if (A.ASK_PHONE !== false) f += '<div class="fld" id="fld-phone"><label class="flab" for="in-phone">연락받을 휴대폰 번호 <span class="tag">선택</span></label>' +
      '<p class="fhelp" id="h-phone">비워 두면 메시지를 보낸 곳(문자 번호, 카카오톡, 인스타그램)으로 연락드려요.</p>' +
      '<input class="inp" id="in-phone" type="tel" inputmode="tel" maxlength="13" autocomplete="tel" placeholder="010-0000-0000" enterkeyhint="next" value="' + esc(F.phone) + '" aria-describedby="h-phone e-phone">' + err("phone") + "</div>";
    if (A.ASK_AGE !== false) f += group("age", "나이대", false, "", (A.AGES || []).map(function (v) { return chip("age", v, v, F.age === v, true); }).join(""), "");
    f += group("times", "연락받기 편한 시간 (평일)", true, "여러 개 골라도 돼요.", (A.TIMES || []).map(function (v) { return chip("times", v, v, F.times.indexOf(v) >= 0); }).join(""), "");
    f += group("show", "연락드릴 때 센터 이름이 보여도 괜찮을까요?", true, "가족과 휴대폰을 같이 쓴다면 ‘센터 이름 없이’를 골라 주세요.",
      chip("show", "yes", SHOW.yes, F.show === "yes", true) + chip("show", "no", SHOW.no, F.show === "no", true), "c1");
    if (A.ASK_NOTE !== false) f += '<div class="fld" id="fld-note"><label class="flab" for="in-note">센터에 미리 전하고 싶은 말 <span class="tag">선택</span></label>' +
      '<p class="fhelp" id="h-note">적지 않아도 괜찮아요. 자세한 이야기는 상담 때 나눠요.</p>' +
      '<textarea class="inp" id="in-note" rows="3" maxlength="' + NOTE_MAX + '" autocomplete="off" aria-describedby="h-note c-note">' + esc(F.note) + "</textarea>" +
      '<p class="fcount" id="c-note">' + F.note.length + " / " + NOTE_MAX + "자</p></div>";
    f += '<p class="privacy">' + SVG.lock + "<span>적은 내용은 저장되지 않고, 어디로도 보내지 않아요. 마지막에 직접 <b>보내기</b>를 눌러야 센터에 전달돼요." + (FROM_TEST ? " 검진 점수와 결과는 함께 가지 않아요." : "") + "</span></p>" +
      '<p class="vh" id="formAlert" role="alert"></p>' +
      '<button type="submit" class="btn act wide big">신청 메시지 만들기</button>';

    return testNote() + steps(1) +
      (URGENT ? '<section class="r-help crisis">' + C.helpHtml({
        title: "지금 많이 힘들다면 신청보다 전화가 먼저예요",
        lead: "신청은 센터가 근무 시간에 확인해요. 지금 바로 이야기가 필요하면 아래 번호로 연락해 주세요.",
        order: ["suicide-109", "crisis-1577", "center"]
      }) + "</section>" : "") +
      '<section class="panel"><h1 class="ptitle" tabindex="-1">상담 신청하기</h1>' +
      '<p class="plead">' + esc(A.CENTER || "센터") + " 상담 선생님이 먼저 연락드려요. 몇 칸만 적으면 신청 메시지가 만들어지고, 보내기만 누르면 신청이 끝나요.</p>" +
      (URGENT ? "" : urgent()) +
      '<form id="f" class="form" novalidate>' + f + "</form></section>";
  }

  /* ---------- ② 확인 · 보낼 방법 ---------- */
  function methodCard(k) {
    var m = M[k];
    var inner = '<span class="mic mic-' + k + '" aria-hidden="true">' + m.icon + "</span>" +
      '<span class="mtx"><span class="mname">' + m.name + "</span>" + '<span class="mdesc">' + m.desc + "</span>" +
      (m.ready ? (k === "sms" ? '<span class="mtag">가장 간단해요</span>' : "") : '<span class="mtag test">시험 모드 · ' + esc(m.test) + "</span>") +
      '</span><span class="chev" aria-hidden="true"></span>';
    if (k === "sms") return '<a class="mcard" data-m="sms" href="' + esc(smsHref()) + '">' + inner + "</a>";
    return '<button type="button" class="mcard" data-m="' + k + '">' + inner + "</button>";
  }
  function viewCheck() {
    return testNote() + steps(2) +
      '<section class="panel"><h2 class="ptitle" tabindex="-1">이렇게 보낼게요</h2>' +
      '<p class="plead">적어 주신 내용으로 신청 메시지를 만들었어요.</p>' +
      '<div class="msgbox" id="msg">' + esc(buildMessage()) + "</div>" +
      '<button type="button" class="btn wide" id="edit">' + SVG.pen + "내용 고치기</button></section>" +
      '<section class="panel"><h2 class="ptitle2">어떻게 보낼까요?</h2>' +
      '<p class="plead">고른 앱이 열리면, 마지막에 <b>보내기</b>를 꼭 눌러 주세요.</p>' +
      (isPhone ? "" : '<p class="warnbox">컴퓨터에서는 문자 앱이나 인스타그램이 열리지 않을 수 있어요. <b>휴대폰으로 이 화면을 열면</b> 가장 편해요.</p>') +
      '<div class="mlist">' + METHODS.map(methodCard).join("") + "</div></section>";
  }

  /* ---------- ③ 카카오톡 · 인스타그램 붙여넣기 안내 ---------- */
  function copyBox() {
    if (cur.copied === true) return '<div class="copystat ok" id="copystat"><span class="ck" aria-hidden="true">✓</span><span>신청 내용을 복사해 두었어요.</span></div>';
    if (cur.copied === false) return '<div class="copystat no" id="copystat"><span>자동 복사가 되지 않았어요. 아래 버튼을 다시 눌러 보세요.</span>' +
      '<button type="button" class="btn wide" data-act="recopy">신청 내용 복사하기</button>' +
      '<span class="tnote">그래도 안 되면 아래 글을 길게 눌러 ‘전체 선택’ 뒤 ‘복사’를 눌러 주세요.</span>' +
      '<div class="msgbox small">' + esc(buildMessage()) + "</div></div>";
    return '<div class="copystat wait" id="copystat"><span>신청 내용을 복사하고 있어요…</span></div>';
  }
  function paintCopy() {
    var el = document.getElementById("copystat");
    if (el) el.outerHTML = copyBox();
  }
  function openBtn(k, label, cls) {
    var m = M[k];
    if (k === "sms") return '<a class="btn ' + (cls || "help") + ' wide big" data-open="sms" href="' + esc(smsHref()) + '">' + C.icon("msg") + "<span>" + esc(label || "문자 앱 열기") + "</span></a>";
    if (!m.ready) return '<button type="button" class="btn wide big" data-act="recopy"><span>신청 내용 다시 복사하기</span></button>';
    return '<a class="btn ' + (cls || "help") + ' wide big" data-open="' + k + '" href="' + esc(m.url) + '">' + m.icon + "<span>" + esc(label || m.openLabel) + "</span></a>";
  }
  function pasteMock(k) {
    return '<div class="mock mock-' + k + '" aria-hidden="true"><div class="mk-bar"><span class="mk-in"><span class="mk-bubble">붙여넣기</span></span>' +
      '<span class="mk-send">' + SVG.send + "</span></div></div>";
  }
  function troubleHtml(k) {
    var m = M[k], items = [];
    if (k === "sms") {
      if (!isPhone) items.push("컴퓨터에서는 문자 앱이 열리지 않아요. 휴대폰으로 이 화면을 열어 주세요.");
      items.push("문자 앱이 열렸는데 내용이 비어 있다면, 아래 ‘신청 내용 복사하기’를 누른 뒤 문자 입력칸에 붙여넣어 주세요.");
      if (m.ready) items.push("받는 사람: <span class=\"to\">" + esc(String(TO.SMS_NUMBER)) + "</span>");
    } else {
      if (k === "kakao") items.push(m.ready ? "카카오톡에서 ‘" + esc(TO.KAKAO_NAME || A.CENTER) + "’ 채널을 검색해 대화방에 붙여넣어도 돼요." : "센터 채널이 정해지면 이 버튼이 센터 대화방을 바로 열어요.");
      if (k === "instagram") {
        items.push("인스타그램 앱이 설치되어 있고 로그인되어 있어야 해요. 컴퓨터의 인스타그램 웹에서는 이 링크가 열리지 않아요.");
        if (m.ready) items.push("인스타그램에서 <span class=\"to\">@" + esc(INSTA_ID) + "</span> 계정을 검색해 ‘메시지 보내기’를 눌러도 돼요.");
      }
      items.push("붙여넣기가 안 되면 아래 ‘신청 내용 복사하기’를 한 번 더 누른 뒤, 입력칸을 길게 눌러 보세요.");
    }
    if (inApp) items.push("지금 " + inApp + " 안의 화면이에요. 화면 위나 아래의 메뉴(⋮ 또는 …)에서 <b>‘다른 브라우저로 열기’</b>를 누른 뒤 다시 해 보세요.");
    return '<div class="tin"><ul>' + items.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
      '<button type="button" class="btn wide" data-act="recopy">신청 내용 복사하기</button>' +
      '<p class="tnote" id="recopyNote" aria-live="polite"></p>' +
      (CENTER_TEL ? '<p class="tnote">그래도 어렵다면 센터에 전화로 신청해 주세요.</p><a class="call" href="tel:' + CENTER_TEL.replace(/\D/g, "") + '">' + C.icon("phone") + "<span>센터에 전화하기 " + esc(CENTER_TEL) + "</span></a>" : "") +
      "</div>";
  }
  function viewHow() {
    var k = cur.method, m = M[k];
    return steps(3) + '<section class="panel"><h2 class="ptitle" tabindex="-1">' + m.name + m.ro + " 보내기</h2>" + copyBox() +
      '<ol class="how">' +
      "<li><span class=\"hn\">1</span><div>" + (m.ready ? "아래 <b>분홍 버튼</b>을 누르면 센터 " + m.place + "이 열려요." : "센터 " + m.place + "이 아직 정해지지 않아, 지금은 복사만 해 두었어요.") + "</div></li>" +
      "<li><span class=\"hn\">2</span><div>아래쪽 <b>입력칸을 길게 누르고</b> ‘붙여넣기’를 눌러요." + pasteMock(k) + "</div></li>" +
      "<li class=\"key\"><span class=\"hn\">3</span><div><b>보내기</b> 버튼<span class=\"sendmark\">" + SVG.send + "</span>을 누르면 신청 끝이에요.</div></li>" +
      "</ol>" +
      (m.ready ? "" : '<p class="warnbox"><b>시험 모드</b> · 복사된 내용을 ' + (k === "kakao" ? "카카오톡 ‘나와의 채팅’" : "인스타그램의 아무 대화창") + "에 붙여넣어 시험해 보세요. 센터 " + (k === "kakao" ? "채널 ID를" : "계정 이름을") + " shared/config.js 의 APPLY 에 넣으면 이 자리에 ‘" + m.openLabel + "’ 버튼이 생겨요.</p>") +
      openBtn(k) +
      '<details class="trouble" id="trouble"><summary>열리지 않거나 붙여넣기가 안 되나요?</summary>' + troubleHtml(k) + "</details>" +
      '<div class="cbtns"><button type="button" class="btn wide ghost" data-act="other">다른 방법 고르기</button></div></section>';
  }

  /* ---------- ④ 보냈는지 확인 ---------- */
  function viewConfirm() {
    var k = cur.method, m = M[k];
    var again = k === "sms" ? openBtn("sms", "아직이에요 · 문자 앱 다시 열기", "helpline")
      : '<button type="button" class="btn helpline wide big" data-act="how">아직이에요 · 다시 해 볼게요</button>';
    return steps(3) + '<section class="panel"><h2 class="ptitle" tabindex="-1">센터로 보내셨나요?</h2>' +
      '<p class="plead">' + m.app + "에서 <b>보내기</b>를 눌렀다면 신청이 끝났어요.</p>" +
      '<div class="cbtns"><button type="button" class="btn act wide big" data-act="sent">네, 보냈어요</button>' + again +
      '<button type="button" class="btn wide ghost" data-act="other">다른 방법으로 보내기</button></div>' +
      '<details class="trouble" id="trouble"><summary>' + m.app + "이 열리지 않았나요?</summary>" + troubleHtml(k) + "</details></section>";
  }

  /* ---------- ⑤ 끝 ---------- */
  function viewDone() {
    var d = cur.done || {};
    var reach = d.phone ? "적어 주신 휴대폰 번호로" : "메시지를 보낸 곳으로";
    return '<section class="panel done">' + (I && I.gu ? I.gu() : "") +
      '<h2 class="ptitle" tabindex="-1">신청 메시지를 보냈어요</h2>' +
      '<p class="plead">도움을 청한 것은 나를 돌보는 중요한 한 걸음이에요.</p>' +
      '<ul class="after">' +
      "<li>" + esc(A.AFTER_SEND || "센터에서 신청을 확인하고 연락드려요.") + "</li>" +
      "<li>연락은 " + reach + " 드려요." + (d.show === "no" ? " 센터 이름은 보이지 않게 연락드려요." : "") + "</li>" +
      "<li>보낸 메시지는 지워도 신청은 그대로 접수돼요. 가족과 휴대폰을 같이 쓴다면 지워 두셔도 돼요.<span id=\"clipNote\">" + (d.clipCleared ? " 복사해 둔 신청 내용은 지웠어요." : "") + "</span></li>" +
      "</ul></section>" +
      '<section class="r-help">' + C.helpHtml({ title: "기다리는 동안 많이 힘들다면", lead: "신청과 상관없이, 지금 바로 이야기할 수 있어요.", order: ["suicide-109", "crisis-1577"] }) + "</section>" +
      '<nav class="nextnav" aria-label="다음에 할 일">' +
      '<a class="btn act wide" href="../shim/?from=apply-done" data-go="shim" data-from="apply-done">잠깐 쉬어 가기</a>' +
      '<a class="btn wide" href="../?from=apply-done" data-go="home" data-from="apply-done">처음 화면으로</a></nav>';
  }

  /* ---------- 내용이 없을 때 (새로 열었거나 보낸 뒤) ---------- */
  function viewLost() {
    return '<section class="panel"><h2 class="ptitle" tabindex="-1">적은 내용이 비어 있어요</h2>' +
      '<p class="plead">이 화면은 적은 내용을 저장하지 않아서, 화면을 새로 열면 내용이 지워져요.</p>' +
      '<p class="plead">이미 메시지를 보내셨다면 신청은 끝났어요. 아직이라면 다시 적어 주세요.</p>' +
      '<div class="cbtns"><button type="button" class="btn act wide big" data-act="restart">다시 적기</button></div></section>';
  }

  /* ---------- 받는 곳이 아직 없을 때 ---------- */
  function viewSoon() {
    return '<section class="panel"><h1 class="ptitle" tabindex="-1">문자 신청은 준비하고 있어요</h1>' +
      '<p class="plead">지금은 전화로 상담을 받을 수 있어요. 편한 번호를 골라 주세요.</p></section>' +
      '<section class="r-help">' + C.helpHtml({ title: false, order: ["center", "crisis-1577", "suicide-109"] }) + "</section>" +
      '<div class="nextnav"><a class="btn wide" data-go="home" data-from="apply-header" href="../?from=apply-header">처음 화면으로</a></div>';
  }

  /* ---------- 그리기 · 이동 ---------- */
  var VIEWS = { write: viewWrite, check: viewCheck, how: viewHow, confirm: viewConfirm, done: viewDone, lost: viewLost, soon: viewSoon };
  function render(v) {
    cur.view = v;
    app.innerHTML = '<div class="view view-' + v + '">' + VIEWS[v]() + "</div>";
    window.scrollTo(0, 0);
    var t = app.querySelector(".ptitle");
    if (t && v !== "write") { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
  }
  function route() {
    var v = (location.hash || "").replace(/^#/, "") || "write";
    if (!C.applyOn) { render("soon"); return; }
    if (!VIEWS[v] || v === "lost" || v === "soon") v = "write";
    var has = !!F.name.trim();
    if (v === "done" && !cur.done) v = "lost";
    else if (v !== "write" && v !== "done" && !has) v = "lost";
    else if (v === "how" && cur.method !== "kakao" && cur.method !== "instagram") v = "check";
    else if (v === "confirm" && !cur.method) v = "check";
    render(v);
  }
  function go(v, replace) {
    if (location.hash === "#" + v) { route(); return; }
    if (replace) { history.replaceState(null, "", "#" + v); route(); }
    else location.hash = v;
  }
  window.addEventListener("hashchange", route);

  /* ---------- 확인 · 오류 ---------- */
  function setErr(k, msg) {
    var e = document.getElementById("e-" + k), box = document.getElementById("fld-" + k);
    if (!e || !box) return;
    e.textContent = msg || ""; e.hidden = !msg;
    box.classList.toggle("bad", !!msg);
    var inp = box.querySelector(".inp"); if (inp) inp.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function validate() {
    var bad = [];
    if (!F.name.trim()) { setErr("name", "이름을 적어 주세요. 불러 드릴 이름만 적어도 돼요."); bad.push("name"); } else setErr("name", "");
    if (A.ASK_PHONE !== false) {
      if (F.phone && !phoneOk(F.phone)) { setErr("phone", "휴대폰 번호를 다시 확인해 주세요. 예: 010-1234-5678 (비워 두어도 돼요)"); bad.push("phone"); } else setErr("phone", "");
    }
    if (!F.times.length) { setErr("times", "연락받기 편한 시간을 하나 이상 골라 주세요."); bad.push("times"); } else setErr("times", "");
    if (!F.show) { setErr("show", "센터 이름이 보여도 괜찮은지 골라 주세요."); bad.push("show"); } else setErr("show", "");
    return bad;
  }
  function onMake() {
    var bad = validate();
    if (bad.length) {
      var al = document.getElementById("formAlert"); if (al) al.textContent = "빠진 곳이 " + bad.length + "군데 있어요. 빨간 안내를 확인해 주세요.";
      var box = document.getElementById("fld-" + bad[0]);
      if (box) {
        box.scrollIntoView({ block: "center", behavior: "smooth" });
        var t = box.querySelector(".inp, .chip");
        if (t) { try { t.focus({ preventScroll: true }); } catch (e) {} }
      }
      return;
    }
    if (F.phone) F.phone = fmtPhone(F.phone);
    stat("메시지 만들기", "신청 메시지를 만든 방문 수");
    go("check");
  }

  /* ---------- 누름 ---------- */
  app.addEventListener("submit", function (e) { if (e.target.id === "f") { e.preventDefault(); onMake(); } });

  app.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("button, a") : null;
    if (!el || !app.contains(el)) return;

    /* 고르는 칸 */
    if (el.classList.contains("chip")) {
      var g = el.dataset.g, v = el.dataset.v, on = el.getAttribute("aria-pressed") !== "true";
      if (g === "times") {
        var any = /언제든/.test(v);
        if (on) F.times = any ? [v] : F.times.filter(function (x) { return !/언제든/.test(x); }).concat([v]);
        else F.times = F.times.filter(function (x) { return x !== v; });
        F.times = (A.TIMES || []).filter(function (x) { return F.times.indexOf(x) >= 0; });
        app.querySelectorAll('.chip[data-g="times"]').forEach(function (b) { b.setAttribute("aria-pressed", String(F.times.indexOf(b.dataset.v) >= 0)); });
        if (F.times.length) setErr("times", "");
      } else {
        F[g] = on ? v : "";
        app.querySelectorAll('.chip[data-g="' + g + '"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el && on)); });
        if (g === "show" && F.show) setErr("show", "");
      }
      return;
    }

    /* 보낼 방법 고르기 */
    if (el.classList.contains("mcard")) {
      var k = el.dataset.m;
      cur.method = k;
      stat("보낼 방법 · " + M[k].tag, "이 방법을 고른 방문 수");
      if (k === "sms") {
        /* 문자 앱은 링크가 바로 엽니다. 화면은 잠시 뒤 '보내셨나요?'로 바꿔 둡니다. */
        markOpened();
        setTimeout(function () { if (cur.view === "check") go("confirm"); }, 700);
        return;
      }
      copyNow(k);           /* 누른 순간에 복사해야 브라우저가 허락합니다 */
      go("how");
      return;
    }

    /* 앱 열기 링크 (문자 다시 열기 · 카카오톡 · 인스타그램) */
    if (el.dataset.open) {
      var ko = el.dataset.open;
      if (ko !== "sms") copyNow(ko);   /* 열기 직전에 한 번 더 복사해 둡니다 */
      stat("앱 열기 · " + M[ko].tag, "앱 열기 버튼을 누른 방문 수");
      markOpened();
      var stay = cur.openedAt;
      if (ko !== "sms") setTimeout(function () {
        /* 2.5초가 지나도 화면이 그대로라면 앱이 열리지 않은 것으로 보고 도움말을 펼칩니다 */
        if (cur.openedAt === stay && cur.hiddenAt < stay && document.visibilityState === "visible" && cur.view === "how") {
          var tr = document.getElementById("trouble"); if (tr) { tr.open = true; tr.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
        }
      }, 2500);
      return;
    }

    var act = el.dataset.act;
    if (el.id === "edit") { go("write"); return; }
    if (act === "other") { go("check"); return; }
    if (act === "how") { go("how"); return; }
    if (act === "restart") { go("write"); return; }
    if (act === "recopy") {
      var kk = cur.method || "sms";
      copyNow(kk).then(function (ok) {
        var n = document.getElementById("recopyNote");
        if (n) n.textContent = ok ? "복사했어요. 입력칸을 길게 눌러 ‘붙여넣기’를 눌러 주세요." : "복사가 되지 않았어요. 위 글을 길게 눌러 직접 복사해 주세요.";
      });
      return;
    }
    if (act === "sent") { onSent(); return; }
  });

  function markOpened() { cur.openedAt = Date.now(); }

  function onSent() {
    var k = cur.method;
    stat("보냈어요 · " + M[k].tag, "‘네, 보냈어요’를 누른 방문 수");
    var hadCopy = cur.copied === true;
    cur.done = { phone: !!F.phone, show: F.show, clipCleared: false };
    /* 휴대폰을 함께 쓰는 분을 위해, 이 화면이 복사해 둔 신청 내용은 지워 둡니다 */
    if (hadCopy && navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      try {
        navigator.clipboard.writeText(" ").then(function () {
          cur.done.clipCleared = true;
          var n = document.getElementById("clipNote"); if (n) n.textContent = " 복사해 둔 신청 내용은 지웠어요.";
        }, function () {});
      } catch (e) {}
    }
    /* 적은 내용은 여기서 지웁니다 */
    F = { name: "", phone: "", age: "", times: [], show: "", note: "" };
    cur.method = ""; cur.copied = null; cur.openedAt = 0;
    go("done", true);
  }

  /* 앱이 열렸다가 돌아오면 '보내셨나요?'로 */
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { if (cur.openedAt) cur.hiddenAt = Date.now(); return; }
    if (cur.openedAt && cur.hiddenAt >= cur.openedAt && (cur.view === "how" || cur.view === "check")) go("confirm");
  });
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && cur.openedAt && (cur.view === "how" || cur.view === "check")) go("confirm");
  });

  /* ---------- 입력 ---------- */
  app.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "in-name") { F.name = t.value; if (F.name.trim()) setErr("name", ""); }
    else if (t.id === "in-phone") {
      var cleaned = t.value.replace(/[^0-9-]/g, "");
      if (cleaned !== t.value) t.value = cleaned;
      F.phone = cleaned; if (!F.phone || phoneOk(F.phone)) setErr("phone", "");
    }
    else if (t.id === "in-note") {
      F.note = t.value.slice(0, NOTE_MAX);
      var c = document.getElementById("c-note"); if (c) c.textContent = F.note.length + " / " + NOTE_MAX + "자";
    }
  });
  app.addEventListener("focusout", function (e) {
    if (e.target.id === "in-phone" && F.phone) { F.phone = fmtPhone(F.phone); e.target.value = F.phone; }
  });
  /* 한 줄 칸에서 Enter(다음)를 누르면 보내지 않고 다음 칸으로 */
  app.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.isComposing) return;
    var t = e.target;
    if (t.id === "in-name" || t.id === "in-phone") {
      e.preventDefault();
      var nx = t.id === "in-name" ? (document.getElementById("in-phone") || app.querySelector(".chip")) : app.querySelector(".chip");
      if (nx) nx.focus();
    }
  });

  /* ---------- 시작 ---------- */
  C.mountTop();
  var foot = document.getElementById("foot");
  if (foot && C.statsOn) foot.insertAdjacentHTML("beforeend", "<p>이용 통계(몇 번 눌렸는지)만 수집되고, 적은 내용은 통계에 들어가지 않습니다.</p>");
  var bn = document.getElementById("bnameLink");
  if (bn) bn.addEventListener("click", function (e) { if (cur.view === "write") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } });
  /* 적은 내용은 저장하지 않으므로, 새로 열었을 때 뒤 단계 주소(#check 등)로 들어오면 '비어 있어요' 안내를 보여 줍니다. */
  var first = (location.hash || "").replace(/^#/, "");
  if (C.applyOn && first && first !== "write") {
    history.replaceState(null, "", location.pathname + location.search + "#write");
    render(["check", "how", "confirm", "done"].indexOf(first) >= 0 ? "lost" : "write");
  } else route();
})();

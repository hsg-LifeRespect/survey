/* 숨쉼 일러스트 (모두 직접 그린 SVG). 색은 style.css의 클래스와 색 변수가 정합니다. */
window.Illus = (function () {
  var HEART = "M0 38 C-62 -6 -38 -62 0 -26 C38 -62 62 -6 0 38Z";
  var LEAF = "M0 0 C8 -12 26 -14 34 -4 C26 6 8 8 0 0Z";

  function cloud(x, y, s, amp, dur, delay) {
    return '<g class="cdrift" style="--amp:' + amp + "px;--t:" + dur + "s;animation-delay:-" + delay + 's"><g transform="translate(' + x + " " + y + ") scale(" + s + ')" class="cloudf"><ellipse cx="30" cy="22" rx="30" ry="12"/><circle cx="22" cy="14" r="13"/><circle cx="42" cy="10" r="16"/></g></g>';
  }
  function plant(x, y, s, flip, d) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + (flip ? -s : s) + " " + s + ')"><g class="sway" style="--d:-' + d + 's">' +
      '<path class="stem" d="M0 0 C-4 -30 4 -60 0 -92"/>' +
      '<path class="leaf" transform="translate(-1 -30) rotate(-38)" d="' + LEAF + '"/>' +
      '<path class="leaf2" transform="translate(1 -48) rotate(-142) scale(.9)" d="' + LEAF + '"/>' +
      '<path class="leaf" transform="translate(1 -66) rotate(-40) scale(.8)" d="' + LEAF + '"/>' +
      '<path class="leaf2" transform="translate(0 -92) rotate(-90) scale(.8)" d="' + LEAF + '"/></g></g>';
  }
  function flower(x, y, h, r, cls, d) {
    var pet = "";
    for (var k = 0; k < 5; k++) {
      var a = k * 72 * Math.PI / 180;
      pet += '<circle cx="' + (Math.sin(a) * r * .62).toFixed(1) + '" cy="' + (-Math.cos(a) * r * .62).toFixed(1) + '" r="' + (r * .55).toFixed(1) + '" class="' + cls + '"/>';
    }
    return '<g transform="translate(' + x + " " + y + ')"><g class="sway" style="--d:-' + d + 's"><path class="stem" d="M0 0 C-3 ' + (-h * .4) + " 3 " + (-h * .7) + " 0 " + (-h) + '"/>' +
      '<g transform="translate(0 ' + (-h) + ')"><g class="pop" style="--d:' + (0.3 + d * 0.15).toFixed(2) + 's">' + pet + '<circle r="' + (r * .38).toFixed(1) + '" class="fcent"/></g></g></g></g>';
  }
  function defs(id) {
    return '<defs><linearGradient id="hg' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="hs1"/><stop offset="1" class="hs2"/></linearGradient></defs>';
  }
  function heartBody(id) {
    return '<path d="M0 -26 C0 -38 0 -46 0 -56" class="stem"/>' +
      '<path class="leaf" d="M0 -56 C-8 -70 -26 -70 -32 -62 C-24 -52 -8 -50 0 -56Z"/>' +
      '<path class="leaf2" d="M0 -56 C8 -72 26 -72 32 -64 C24 -54 8 -52 0 -56Z"/>' +
      '<path d="' + HEART + '" fill="url(#hg' + id + ')"/>' +
      '<ellipse cx="-24" cy="-14" rx="9" ry="5" transform="rotate(-35 -24 -14)" class="shine"/>';
  }
  function sparkles(x, y) {
    return '<g class="spk" transform="translate(' + x + " " + y + ')"><path class="tw" style="--d:0s" d="M0 0 L-10 -14"/><path class="tw" style="--d:.5s" d="M8 -4 L10 -20"/><path class="tw" style="--d:1s" d="M14 4 L28 -6"/></g>';
  }
  function miniHeart(x, y, s, d) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path class="fh" style="--d:' + d + 's" d="M0 38 C-62 -6 -38 -62 0 -26 C38 -62 62 -6 0 38Z"/></g>';
  }

  var hills = '<path class="h1" d="M0 250 C120 200 240 232 360 215 C500 196 620 236 760 204 L760 340 L0 340Z"/>' +
    '<path class="h2" d="M0 282 C140 240 262 276 400 256 C540 236 650 276 760 250 L760 340 L0 340Z"/>' +
    '<path class="h3" d="M0 314 C160 286 300 316 460 299 C600 285 700 311 760 297 L760 340 L0 340Z"/>';

  function hero() {
    return '<svg viewBox="0 0 760 340" role="img" aria-label="새싹이 돋은 하트와 꽃이 핀 언덕 그림">' + defs("H") +
      '<ellipse class="blob" cx="560" cy="150" rx="210" ry="128"/><ellipse class="blob" cx="170" cy="170" rx="140" ry="90" opacity=".4"/>' +
      '<circle class="halo" cx="640" cy="82" r="64"/><circle class="sunf" cx="640" cy="82" r="42"/>' +
      cloud(90, 60, 1.1, 22, 18, 3) + cloud(430, 38, .75, 18, 22, 9) + cloud(620, 150, .6, 14, 16, 6) +
      hills + plant(54, 322, 1.15, false, 1) + plant(112, 328, .8, true, 3) + plant(706, 324, 1.1, true, 2) + plant(650, 330, .75, false, 4) +
      flower(190, 322, 62, 12, "pet-a", 1) + flower(246, 328, 44, 9, "pet-b", 2) + flower(300, 326, 36, 8, "pet-c", 3) +
      flower(500, 324, 52, 10, "pet-b", 4) + flower(560, 318, 72, 13, "pet-a", 5) + flower(610, 328, 40, 9, "pet-c", 6) +
      '<ellipse class="gshadow" cx="380" cy="236" rx="52" ry="9"/>' +
      '<g transform="translate(380 150) scale(1.35)"><g class="bob">' + heartBody("H") + "</g></g>" + sparkles(446, 96) +
      miniHeart(300, 190, .16, 0) + miniHeart(470, 200, .12, 1.6) + miniHeart(520, 170, .1, 3.2) + "</svg>";
  }

  function sprout(id, extra) {
    return '<svg class="sproutheart ' + (extra || "") + '" viewBox="-70 -90 140 140" aria-hidden="true">' + defs(id) +
      '<ellipse class="gshadow" cx="0" cy="52" rx="34" ry="6"/><g class="bob">' + heartBody(id) + "</g>" +
      miniHeart(-52, 20, .1, 0) + miniHeart(54, 10, .09, 1.2) + miniHeart(40, 30, .07, 2.4) + "</svg>";
  }

  /* 호흡용 꽃 */
  function orb() {
    var pet = "", p2 = "", k;
    for (k = 0; k < 8; k++) pet += '<ellipse cx="0" cy="-50" rx="21" ry="40" transform="rotate(' + (k * 45) + ')" class="' + (k % 2 ? "op-b" : "op-a") + '"/>';
    for (k = 0; k < 8; k++) p2 += '<ellipse cx="0" cy="-34" rx="14" ry="26" transform="rotate(' + (k * 45 + 22.5) + ')" class="op-c"/>';
    return '<svg viewBox="-110 -110 220 220" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" class="hl1"/><stop offset="1" class="hl2"/></radialGradient></defs>' +
      '<circle r="104" fill="url(#halo)"/><g class="petals">' + pet + '</g><g class="petals2">' + p2 + '</g><circle r="20" class="oc"/></svg>';
  }

  /* 진행 표시용 작은 꽃 */
  function flowerDot(state) {
    var pet = "";
    for (var k = 0; k < 5; k++) { var a = k * 72 * Math.PI / 180; pet += '<circle cx="' + (Math.sin(a) * 6.5).toFixed(1) + '" cy="' + (-Math.cos(a) * 6.5).toFixed(1) + '" r="5" class="p"/>'; }
    return '<svg class="fl ' + state + '" viewBox="-14 -14 28 28" aria-hidden="true">' + pet + '<circle r="3.6" class="c"/></svg>';
  }

  function garden() {
    return '<svg viewBox="0 0 760 120" aria-hidden="true" preserveAspectRatio="xMidYMax slice"><path class="h2" d="M0 70 C140 40 262 72 400 56 C540 40 650 72 760 50 L760 120 L0 120Z"/><path class="h3" d="M0 100 C160 78 300 102 460 90 C600 80 700 100 760 88 L760 120 L0 120Z"/>' +
      flower(80, 112, 34, 9, "pet-a", 1) + flower(150, 116, 24, 7, "pet-b", 2) + flower(330, 112, 30, 8, "pet-c", 3) + flower(430, 114, 38, 9, "pet-b", 4) + flower(620, 112, 32, 8, "pet-a", 5) + flower(690, 116, 22, 7, "pet-c", 6) + "</svg>";
  }


  /* 마음 카드 모서리 그림 */
  function motif(kind) {
    var b = "";
    if (kind === "emp") b = '<path class="stem" d="M50 42 C50 34 50 30 50 24"/><path class="leaf" d="M50 24 C45 14 34 14 30 20 C36 27 45 28 50 24Z"/><path class="leaf2" d="M50 24 C55 12 66 12 70 19 C64 27 55 28 50 24Z"/><path class="hflat" transform="translate(50 62) scale(.9)" d="' + HEART + '"/>';
    else if (kind === "cmf") b = '<circle class="sunf" cx="62" cy="38" r="22"/><g class="cloudf" transform="translate(14 44) scale(1.1)"><ellipse cx="30" cy="22" rx="30" ry="12"/><circle cx="22" cy="14" r="13"/><circle cx="42" cy="10" r="16"/></g>';
    else if (kind === "rest") { b = '<path class="stem" d="M50 96 C46 80 54 66 50 50"/><path class="leaf" transform="translate(49 82) rotate(-30)" d="' + LEAF + '"/><path class="leaf2" transform="translate(51 70) rotate(-150) scale(.9)" d="' + LEAF + '"/><g transform="translate(50 40)">'; for (var k = 0; k < 5; k++) { var a = k * 72 * Math.PI / 180; b += '<circle cx="' + (Math.sin(a) * 13).toFixed(1) + '" cy="' + (-Math.cos(a) * 13).toFixed(1) + '" r="11" class="pet-a"/>'; } b += '<circle r="8" class="fcent"/></g>'; }
    else b = '<path class="hflat2" transform="translate(38 58) scale(.75)" d="' + HEART + '"/><path class="hflat" transform="translate(64 50) scale(.75)" d="' + HEART + '"/>';
    return '<svg class="motif" viewBox="0 0 100 100" aria-hidden="true">' + b + "</svg>";
  }

  function icon(kind) {
    if (kind === "bloom") {
      var s = "";
      for (var k = 0; k < 6; k++) s += '<ellipse cx="0" cy="-13" rx="7" ry="12" transform="rotate(' + (k * 60) + ')" class="' + (k % 2 ? "op-b" : "op-a") + '"/>';
      return '<svg class="ic" viewBox="-30 -30 60 60" aria-hidden="true">' + s + '<circle r="6" class="oc"/></svg>';
    }
    if (kind === "heart") return '<svg class="ic" viewBox="-36 -42 72 72" aria-hidden="true"><path class="ic-b" transform="scale(.8)" d="' + HEART + '"/><path class="stem" style="stroke-width:3" d="M0 -22 L0 -34"/><path class="leaf" transform="translate(0 -34) rotate(-30) scale(.6)" d="' + LEAF + '"/></svg>';
    if (kind === "walk") return '<svg class="ic" viewBox="0 0 60 60" aria-hidden="true"><path d="M6 54 C16 34 34 54 40 30 C44 16 52 14 54 8" fill="none" class="ic-path"/><circle cx="14" cy="22" r="9" class="ic-t1"/><circle cx="46" cy="44" r="7" class="ic-t2"/></svg>';
    return '<svg class="ic" viewBox="0 0 60 60" aria-hidden="true"><rect x="5" y="9" width="50" height="34" rx="14" class="ic-a"/><path d="M16 42 L13 54 L28 43Z" class="ic-a"/><path transform="translate(30 26) scale(.27)" d="' + HEART + '" class="ic-b"/></svg>';
  }

  /* 구름이 얼굴 (안내 캐릭터) */
  function gu(cls) {
    return '<svg class="gu-face ' + (cls || "") + '" viewBox="0 0 120 84" aria-hidden="true"><g class="gu-b"><ellipse cx="60" cy="56" rx="50" ry="22"/><circle cx="40" cy="42" r="22"/><circle cx="70" cy="34" r="27"/><circle cx="92" cy="48" r="16"/></g>' +
      '<ellipse class="gu-e" cx="50" cy="52" rx="3.4" ry="4"/><ellipse class="gu-e" cx="72" cy="52" rx="3.4" ry="4"/><path class="gu-m" d="M56 60 Q61 64.5 66 60"/><circle class="gu-c" cx="41" cy="60" r="5"/><circle class="gu-c" cx="81" cy="60" r="5"/></svg>';
  }

  /* ---- 오늘 기운만큼 걷기: 기운마다 그림 한 장. 노란 옷을 입은 같은 사람이 세 그림에 나옵니다 ---- */
  function walk(kind) { return kind === "seat" ? seat() : kind === "lane" ? lane() : kind === "town" ? town() : ""; }
  function tree(x, y, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path class="tw-trunk" d="M0 0 L0 -16"/><circle class="leaf2" cx="0" cy="-26" r="13"/><circle class="leaf" cx="-5" cy="-29" r="8"/></g>'; }
  function person(coat) { return '<path class="' + coat + '" d="M-10 -9 C-10 -21 -6 -26 0 -26 C6 -26 10 -21 10 -9 C5 -6.5 -5 -6.5 -10 -9Z"/><circle class="' + coat + '" cx="0" cy="-32" r="9"/>'; }

  /* 거의 없어요: 창가 의자에 앉아 1분 동안 밖을 바라보기 (나무, 지나가는 차) */
  function seat() {
    return '<svg class="wtown" viewBox="0 0 360 184" role="img" aria-label="창가 의자에 앉아 창밖의 나무와 지나가는 차를 바라보는 그림">' +
      '<defs><clipPath id="wwin"><rect x="150" y="20" width="184" height="98" rx="4"/></clipPath></defs>' +
      '<rect class="tw-room" width="360" height="184"/><path class="tw-floor" d="M0 154 H360 V184 H0Z"/><path class="tw-line" d="M0 154 H360"/>' +
      /* 창밖 */
      '<g clip-path="url(#wwin)"><rect class="tw-sky" x="150" y="20" width="184" height="98"/><circle class="halo" cx="306" cy="42" r="20"/><circle class="sunf" cx="306" cy="42" r="12"/>' + cloud(166, 26, .6, 8, 18, 3) +
      '<path class="h1" d="M150 84 C186 62 226 66 258 78 C290 90 312 70 334 74 V118 H150Z"/><path class="h2" d="M150 98 C200 86 280 90 334 94 V118 H150Z"/>' +
      '<rect class="tw-road" x="140" y="101" width="204" height="11"/><g transform="translate(223 105)"><g class="tw-pass"><path class="tw-car" d="M-15 2 V-4 C-15 -6 -13 -7 -11 -7 H-8 L-5 -13 H6 L10 -7 H12 C14 -7 15 -6 15 -4 V2Z"/><path class="tw-white" d="M-5 -7 L-3 -11.5 H0 V-7Z M2 -7 V-11.5 H5 L8 -7Z"/><circle class="tw-eye" cx="-8" cy="2.4" r="3"/><circle class="tw-eye" cx="8" cy="2.4" r="3"/></g></g>' +
      '<g transform="translate(200 122) scale(1.7)"><path class="tw-trunk" d="M0 0 L0 -18"/><g class="sway"><circle class="leaf2" cx="0" cy="-29" r="14"/><circle class="leaf" cx="-5" cy="-32" r="8.6"/></g></g></g>' +
      /* 창틀, 커튼, 창턱 위의 화분과 고양이 */
      '<path class="tw-frame" d="M242 20 V118"/><rect class="tw-frame" x="150" y="20" width="184" height="98" rx="4"/>' +
      '<path class="tw-curt" d="M138 12 H164 C162 44 158 72 142 92 C150 104 150 112 148 124 H132 C136 90 134 50 138 12Z M346 12 H322 C324 44 328 72 344 92 C336 104 336 112 338 124 H352 C348 90 350 50 346 12Z"/><path class="tw-tie" d="M133 90 H145 M339 90 H351"/><path class="tw-trunk" d="M128 12 H356"/>' +
      '<rect class="tw-brick" x="130" y="118" width="224" height="8" rx="3"/>' +
      '<g transform="translate(270 118)"><path class="tw-pot" d="M-9 -14 H9 L6.6 0 H-6.6Z"/><g transform="translate(0 -14)"><g class="sway"><path class="stem" style="stroke-width:2.2" d="M0 0 V-10"/><path class="leaf" transform="translate(0 -9) rotate(-24) scale(.42)" d="' + LEAF + '"/><path class="leaf2" transform="translate(0 -6) rotate(-158) scale(.38)" d="' + LEAF + '"/></g></g></g>' +
      '<g transform="translate(306 118)"><g transform="translate(7 -2)"><g class="sway"><path class="tw-tail" d="M0 0 C10 2 11 12 5 19"/></g></g><ellipse class="tw-cat" cx="0" cy="-10" rx="10" ry="11"/><circle class="tw-cat" cx="0" cy="-24" r="7.4"/><path class="tw-cat" d="M-6.8 -26 L-6.4 -35 L-.8 -30Z M6.8 -26 L6.4 -35 L.8 -30Z"/></g>' +
      /* 의자에 앉은 사람 */
      '<ellipse class="gshadow" cx="84" cy="173" rx="56" ry="6"/><path class="tw-trunk" d="M46 160 V171 M108 160 V171"/><path class="tw-seat" d="M30 96 C30 82 52 80 55 95 L62 138 H112 C120 138 120 163 112 163 H44 C36 163 33 156 32 146Z"/>' +
      '<g transform="translate(78 150) scale(1.75)">' + person("tw-coat1") + '<circle class="tw-face" cx="2.6" cy="-31.4" r="6.2"/><circle class="tw-eye" cx="3" cy="-32" r="1"/><circle class="tw-eye" cx="7" cy="-32" r="1"/></g>' +
      '<path class="tw-blk" d="M64 128 C78 120 104 121 116 127 C124 131 125 140 124 166 H104 C105 152 102 146 94 146 H64 C58 146 58 131 64 128Z"/><path class="tw-blk2" d="M70 137 H100 C110 137 114 143 114 158"/>' +
      '<rect class="tw-seat2" x="46" y="138" width="46" height="13" rx="6.5"/>' +
      /* 김이 나는 찻잔 */
      '<path class="tw-trunk" d="M164 148 V170"/><ellipse class="tw-pot" cx="164" cy="146" rx="19" ry="4.4"/><path class="tw-white" d="M157 132 H171 V140 C171 145 157 145 157 140Z"/><path class="tw-steam" style="stroke:#fff;animation:none" d="M171 134.5 C176 134.5 176 140 171 140"/><path class="tw-steam" d="M161 127 C158.5 123 163.5 121 161 117"/><path class="tw-steam" style="--d:-1.6s" d="M167 127 C164.5 123 169.5 121 167 117"/></svg>';
  }

  /* 조금 있어요: 현관에서 골목 끝이나 마을회관까지 갔다가 돌아오기. 걸어온 자리의 발자국은 '발이 땅에 닿는 느낌', 담장 위의 새는 '들리는 소리'입니다 */
  function lane() {
    var steps = ""; for (var i = 0; i < 5; i++) steps += '<g class="tw-step" transform="translate(' + (86 + i * 15) + " " + (162 + i * 1.6 + (i % 2 ? 6 : 0)) + ')"><ellipse cx="2.4" cy="0" rx="3.1" ry="2"/><circle cx="-2.6" cy="0" r="1.5"/></g>';
    return '<svg class="wtown" viewBox="0 0 360 184" role="img" aria-label="집 현관에서 나와 골목을 따라 마을회관까지 갔다가 그대로 돌아오는 그림">' +
      '<rect class="tw-sky" width="360" height="184"/><circle class="halo" cx="196" cy="30" r="24"/><circle class="sunf" cx="196" cy="30" r="14"/>' + cloud(122, 14, .56, 8, 18, 3) + cloud(226, 22, .42, 7, 22, 9) +
      '<path class="h1" d="M0 84 C60 60 120 64 180 78 C240 92 300 62 360 70 V184 H0Z"/><path class="h2" d="M0 104 C80 94 160 98 220 100 C280 102 320 96 360 98 V184 H0Z"/>' +
      tree(246, 122, 1.15) + tree(346, 122, 1) +
      /* 골목: 갔다가 돌아오는 길 */
      '<path class="tw-road" d="M-4 128 C80 122 280 120 364 128 V190 H-4Z"/><path class="tw-way" d="M196 171 C232 171 268 166 292 153"/><path class="tw-tip" d="M301 146.6 L296.8 157 L289.6 149.6Z"/><path class="tw-way" d="M286 140 C236 146 160 147 104 143"/><path class="tw-tip" d="M93 141.6 L104.4 138.2 L103.4 148.4Z"/>' +
      /* 집: 문이 열린 현관 */
      '<rect class="tw-wall" x="12" y="70" width="86" height="62" rx="3"/><path class="tw-roof" d="M2 74 L55 34 L108 74Z"/><rect class="sunf" x="22" y="86" width="18" height="16" rx="2.5"/><path class="tw-line" d="M31 86 V102 M22 94 H40"/><rect class="sunf" x="56" y="88" width="26" height="44" rx="2.5"/><path class="tw-door" d="M82 88 L95 94 V136 L82 132Z"/><circle class="fcent" cx="92" cy="114" r="1.6"/><path class="tw-brick" d="M50 132 H90 V137 H50Z"/>' +
      /* 담장 위의 새와 노랫소리 */
      '<rect class="tw-brick" x="116" y="106" width="92" height="20" rx="3"/><path class="tw-line" d="M116 116 H208 M134 106 V116 M156 106 V116 M178 106 V116 M145 116 V126 M167 116 V126 M189 116 V126"/>' +
      '<g transform="translate(160 106)"><path class="tw-bird" d="M-14 -11 L-6 -10 C-3 -16 3 -18 7 -15 C12 -12 11 -3 3 -2 C-4 -1 -7 -5 -8 -8Z"/><path class="tw-beak" d="M9.4 -12.6 L15 -11 L9.6 -8.6Z"/><circle class="tw-eye" cx="5.6" cy="-11.4" r="1.2"/><path class="tw-notel" style="stroke-width:1.2" d="M1 -2 V0 M4 -2 V0"/></g>' +
      '<g class="bob"><ellipse class="tw-note" cx="184" cy="88" rx="3.2" ry="2.4" transform="rotate(-18 184 88)"/><path class="tw-notel" d="M186.8 87 V76 C188 79 192 79 192 83"/><ellipse class="tw-note" cx="200" cy="76" rx="2.8" ry="2.1" transform="rotate(-18 200 76)"/><path class="tw-notel" d="M202.4 75 V65.6 C203.6 68 207 68 207 71.6"/></g>' +
      /* 마을회관 */
      '<rect class="tw-wall" x="262" y="78" width="74" height="54" rx="3"/><path class="tw-roof" d="M256 80 L264 64 H334 L342 80Z"/><rect class="tw-white" x="270" y="66" width="58" height="16" rx="3"/><path class="tw-line" d="M273 66 H325 A3 3 0 0 1 328 69 V79 A3 3 0 0 1 325 82 H273 A3 3 0 0 1 270 79 V69 A3 3 0 0 1 273 66Z"/><text class="tw-sign" x="299" y="78" text-anchor="middle">마을회관</text>' +
      '<rect class="tw-pane" x="268" y="92" width="16" height="14" rx="2"/><rect class="tw-pane" x="314" y="92" width="16" height="14" rx="2"/><rect class="tw-door" x="290" y="92" width="18" height="40" rx="2"/><path class="tw-line" d="M299 92 V132"/><path class="tw-brick" d="M284 132 H314 V136 H284Z"/>' +
      steps + '<g transform="translate(172 176) scale(1.15)"><path class="tw-leg" d="M-3 -10 L-6 -1 M3 -10 L6 -1"/>' + person("tw-coat1") + '<circle class="tw-face" cx="2.4" cy="-31.5" r="6.2"/><circle class="tw-eye" cx="2.4" cy="-32" r="1"/><circle class="tw-eye" cx="6.4" cy="-32" r="1"/></g></svg>';
  }

  /* 괜찮은 편이에요: 집에서 나와 동네를 한 바퀴 돌아오는 길. svg의 data-on 값에 따라 그 자리에 점선 동그라미가 생깁니다 */
  function walker(x, y, cls, coat) {
    return '<g class="' + cls + '"><g transform="translate(' + x + " " + y + ')"><path class="tw-leg" d="M-3 -10 L-5 -1 M3 -10 L6 -1"/>' + person(coat) + '<circle class="tw-face" cx="1.5" cy="-31.5" r="6.2"/><circle class="tw-eye" cx="0" cy="-32" r="1"/><circle class="tw-eye" cx="4.5" cy="-32" r="1"/></g></g>';
  }
  function town() {
    var bloom = function (x, y, cls) { var p = ""; for (var k = 0; k < 5; k++) { var a = k * 72 * Math.PI / 180; p += '<circle cx="' + (Math.sin(a) * 4.4).toFixed(1) + '" cy="' + (-Math.cos(a) * 4.4).toFixed(1) + '" r="3.6" class="' + cls + '"/>'; } return '<g transform="translate(' + x + " " + y + ')"><path class="stem" style="stroke-width:2.2" d="M0 13 L0 3"/>' + p + '<circle r="2.6" class="fcent"/></g>'; };
    var awn = ""; for (var i = 0; i < 6; i++) awn += '<path class="' + (i % 2 ? "tw-white" : "tw-red") + '" d="M' + (248 + i * 9) + " 62 h9 v9 a4.5 4.5 0 0 1 -9 0Z" + '"/>';
    return '<svg class="wtown" data-on="" viewBox="0 0 360 184" role="img" aria-label="집에서 나와 담장과 가게를 지나 다시 집으로 돌아오는 동네 길 그림">' +
      '<rect class="tw-sky" width="360" height="184"/><circle class="halo" cx="322" cy="30" r="25"/><circle class="sunf" cx="322" cy="30" r="15"/>' + cloud(30, 14, .62, 8, 18, 3) + cloud(200, 10, .44, 7, 22, 9) +
      '<path class="h1" d="M0 82 C50 56 96 60 140 74 C190 90 236 58 290 64 C320 68 342 74 360 70 L360 184 L0 184Z"/><path class="h2" d="M0 98 C60 82 120 88 180 90 C240 92 300 82 360 92 L360 184 L0 184Z"/>' +
      tree(24, 104, .9) + tree(140, 91, .8) + tree(232, 91, 1) + tree(342, 112, 1) +
      /* 집 */
      '<rect class="tw-wall" x="52" y="70" width="42" height="28" rx="2"/><path class="tw-roof" d="M46 72 L73 50 L100 72Z"/><rect class="tw-door" x="67" y="82" width="12" height="16" rx="2"/><rect class="sunf" x="56" y="78" width="8" height="8" rx="1.5"/><rect class="sunf" x="83" y="78" width="8" height="8" rx="1.5"/>' +
      /* 우체통 */
      '<path class="tw-trunk" d="M118 93 L118 86"/><rect class="tw-red" x="111" y="73" width="14" height="15" rx="4"/><rect class="tw-white" x="114" y="77" width="8" height="2.4" rx="1.2"/>' +
      /* 담장과 고양이 */
      '<rect class="tw-brick" x="156" y="77" width="54" height="14" rx="2.5"/><path class="tw-line" d="M156 84 H210 M168 77 V84 M184 77 V84 M200 77 V84 M176 84 V91 M192 84 V91"/>' +
      '<path class="tw-tail" d="M192 74 C200 74 201 67 197 64"/><ellipse class="tw-cat" cx="184" cy="72" rx="9" ry="5.5"/><circle class="tw-cat" cx="175" cy="67" r="5.4"/><path class="tw-cat" d="M170.5 64.5 L171 58.5 L175 62Z M175.5 62 L179.5 58.5 L179.8 64.5Z"/>' +
      /* 가게 */
      '<rect class="tw-wall" x="252" y="62" width="46" height="34" rx="2"/><rect class="tw-door" x="280" y="78" width="12" height="18" rx="2"/><rect class="tw-pane" x="257" y="78" width="18" height="11" rx="1.5"/>' + awn + '<circle class="pet-c" cx="259" cy="93" r="3"/><circle class="leaf2" cx="266" cy="93" r="3"/><circle class="pet-c" cx="273" cy="93" r="3"/>' +
      /* 한 바퀴 길 */
      '<ellipse class="tw-road" cx="180" cy="136" rx="160" ry="41"/><ellipse class="tw-lawn" cx="180" cy="132" rx="134" ry="25"/><ellipse class="tw-dash" cx="180" cy="134.5" rx="147" ry="33"/>' +
      tree(98, 142, .85) + bloom(121, 129, "pet-b") + bloom(138, 134, "pet-c") + bloom(240, 128, "tw-red") + bloom(266, 133, "pet-b") +
      walker(172, 171, "tw-me", "tw-coat1") + walker(200, 171, "tw-pal", "tw-coat2") + '<path class="tw-pal hflat" transform="translate(186 126) scale(.13)" d="' + HEART + '"/>' +
      '<circle class="tw-mark m-new" cx="183" cy="69" r="19"/><circle class="tw-mark m-color" cx="118" cy="81" r="14"/><ellipse class="tw-mark m-color" cx="275" cy="68" rx="35" ry="13"/><circle class="tw-mark m-color" cx="240" cy="131" r="13.5"/><rect class="tw-mark m-shop" x="240" y="53" width="70" height="50" rx="14"/></svg>';
  }

  return { walk: walk, motif: motif, hero: hero, sprout: sprout, orb: orb, flowerDot: flowerDot, garden: garden, icon: icon, gu: gu };
})();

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

  /* 동네 한 바퀴: 집에서 나와 한 바퀴 돌아오는 길. svg의 data-on 값에 따라 그 자리에 점선 동그라미가 생깁니다. */
  function walker(x, y, cls, coat) {
    return '<g class="' + cls + '"><g transform="translate(' + x + " " + y + ')"><path class="tw-leg" d="M-3 -10 L-5 -1 M3 -10 L6 -1"/><path class="' + coat + '" d="M-10 -9 C-10 -21 -6 -26 0 -26 C6 -26 10 -21 10 -9 C5 -6.5 -5 -6.5 -10 -9Z"/><circle class="' + coat + '" cx="0" cy="-32" r="9"/><circle class="tw-face" cx="1.5" cy="-31.5" r="6.2"/><circle class="tw-eye" cx="0" cy="-32" r="1"/><circle class="tw-eye" cx="4.5" cy="-32" r="1"/></g></g>';
  }
  function town() {
    var tree = function (x, y, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path class="tw-trunk" d="M0 0 L0 -16"/><circle class="leaf2" cx="0" cy="-26" r="13"/><circle class="leaf" cx="-5" cy="-29" r="8"/></g>'; };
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

  return { town: town, motif: motif, hero: hero, sprout: sprout, orb: orb, flowerDot: flowerDot, garden: garden, icon: icon, gu: gu };
})();

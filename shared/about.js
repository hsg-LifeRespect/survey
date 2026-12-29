(function () {
  var C = window.Common, CFG = window.SITE_CONFIG, box = document.getElementById("about");
  if (!box) return;
  var A = CFG.ABOUT || {}, center = CFG.CONTACTS.filter(function (c) { return c.key === "center"; })[0] || {};
  function tel(n) { return '<a href="tel:' + n.replace(/\D/g, "") + '">' + C.esc(n) + "</a>"; }
  function out(url, name) { return '<a href="' + url + '" target="_blank" rel="noopener">' + name + "</a>"; }
  function p() { return Array.prototype.map.call(arguments, function (t) { return "<p>" + t + "</p>"; }).join(""); }
  function ul() { return "<ul>" + Array.prototype.map.call(arguments, function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>"; }
  var CENTER = C.esc(center.label) + "(" + C.esc(center.note) + ")";
  var LIST = [
    ["마음 검진", [
      ["이 검진 결과가 의학적 진단인가요?", p("아닙니다. 지난 2주간의 마음 상태를 가늠해 보는 참고용 선별 도구입니다. 정확한 진단은 정신건강의학과 전문의의 면담으로 이루어집니다.")],
      ["점수가 높게 나오면 어떻게 해야 하나요?", p("결과 화면에 안내된 단계별 방법을 먼저 살펴보시고, 불편이 이어지면 " + CENTER + " 등 전문 기관에 상담해 보세요. 점수와 관계없이 힘들다면 언제든 상담할 수 있습니다.")],
      ["얼마나 자주 해 보면 좋을까요?", p("우울과 불안 검진은 지난 2주를 기준으로 하므로, 2주 이상 간격을 두고 다시 해 보시길 권합니다. 마음이 크게 힘들 때는 간격과 관계없이 상담을 먼저 받으세요.")],
      ["검진 문항은 어디에서 가져왔나요?", p("널리 쓰이는 검진 도구를 바탕으로 했습니다.") + ul(
        "<b>우울 · 불안</b> PHQ-9와 GAD-7. 누구나 무료로 쓸 수 있게 공개된 도구입니다(" + out("https://www.pfizer.com/news/press-release/press-release-detail/pfizer_to_offer_free_public_access_to_mental_health_assessment_tools_to_improve_diagnosis_and_patient_care", "화이자 안내, 2010") + ").",
        "<b>안녕감</b> World Health Organization. The World Health Organization-Five Well-Being Index (WHO-5). Geneva: World Health Organization; 2024. ",
        "<b>스트레스</b> 한국인 스트레스 척도(NSS). 국립정신건강센터, " + out("https://www.ncmh.go.kr/ncmh/board/commonView.do?no=4729&fno=84&bn=newsView&menu_cd=04_03_00_05&pageIndex=1", "「한국인 정신건강 척도 사용자 지침서」") + "(공공누리 제4유형).",
        "<b>마음 안전</b> 자살 행동 척도(SBQ-R) 4문항.")]
    ]],
    ["내 정보", [
      ["내가 한 답변이 저장되나요?", p("답변과 점수는 이 화면 안에서만 계산되고 저장하거나 전송하지 않습니다. 창을 닫으면 사라집니다.", "글자 크기, 소리 선택, 저장한 마음 카드는 다음에 다시 보실 수 있게 이 기기 안에만 기억해 둡니다.")]
    ].concat(C.statsOn ? [
      ["이용 통계로 무엇을 세나요?", p("사이트가 쓸모 있는지 알아보려고 횟수만 셉니다. 누가 이용했는지는 알 수 없습니다.") + ul(
        "<b>세는 것</b> 어느 화면을 열었는지, 어떤 버튼을 눌렀는지, 어떤 검진을 마쳤는지(마음 안전 점검 포함), 어디를 거쳐 들어왔는지. 브라우저 종류, 화면 크기, 언어, 접속 지역 같은 일반 정보",
        "<b>세지 않는 것</b> 답변, 점수, 이름, 전화번호, 상담 신청 글에 적은 내용")]
    ] : [])],
    ["이 사이트", [
      ["누가 만들고 운영하나요?", p(C.esc(A.DEPT || "횡성군") + "가 만들고 운영합니다. 시범 운영 중이라, 내용이나 주소가 바뀔 수 있습니다." + (A.TEL ? " 사이트에 대한 의견은 " + tel(A.TEL) + "로 알려 주세요." : ""))],
      ["정신건강복지센터는 언제 이용할 수 있나요?", p(C.esc(center.label) + "(" + tel(center.num || "") + ")는 " + C.esc(center.note) + "합니다. 그 밖의 시간에는 " + tel("109") + "(자살예방상담전화)와 " + tel("1577-0199") + "(정신건강위기상담전화)가 24시간 전화를 받습니다.")]
    ]]
  ];
  box.innerHTML = '<details class="abox"><summary>궁금해하실 만한 것</summary><div class="ain">' + LIST.map(function (g) {
    return "<h3>" + g[0] + "</h3>" + g[1].map(function (q) { return "<details><summary>" + q[0] + '</summary><div class="atx">' + q[1] + "</div></details>"; }).join("");
  }).join("") + "</div></details>";
})();

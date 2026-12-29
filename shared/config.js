window.SITE_CONFIG = {
  APPLY: {
    SMS_NUMBER: "033-345-9901",
    KAKAO_CHANNEL_ID: "",
    INSTAGRAM_ID: "hsgmh_",
    ON: true,
    KAKAO_NAME: "",
    BUTTON: "문자로 상담 신청하기",
    SHORT: "문자 신청",
    NOTE: "통화가 부담되면 문자로 남겨 주세요. 센터에서 먼저 연락드려요.",
    NOTE_URGENT: "문자 신청은 센터가 근무 시간(주중 9시부터 18시까지)에 확인해요. 지금 급하면 109로 연락해 주세요.",
    DRAFT: {
      BUTTON: "상담 신청 문자 만들기",
      SHORT: "문자 만들기",
      NOTE: "몇 칸만 적으면 신청 문자를 만들어 드려요. 센터에 전화해서 그대로 읽어도 돼요.",
      NOTE_URGENT: "지금 급하면 글을 만들기보다 109로 바로 연락해 주세요."
    }
  },
  GC_CODE: "hsg-liferespect",
  CONTACTS: [
    { key: "suicide-109", num: "109", label: "자살예방상담전화", note: "24시간", when: "자살 생각 때문에 힘들어서 상담을 받고 싶다면", call: "109 전화하기", sms: "109" },
    { key: "crisis-1577", num: "1577-0199", label: "정신건강위기상담전화", note: "24시간", when: "어느 지역이든, 마음 상담을 받고 싶다면", call: "1577-0199 전화하기" },
    { key: "center", num: "033-345-9901", label: "횡성군 정신건강복지센터", note: "주중 9시부터 18시까지 운영", short: "센터 · 주중 9시~18시", when: "횡성에 살고 있고, 빠르게 실제 도움을 받고 싶다면", call: "센터에 전화하기" }
  ],
  ABOUT: {
    DEPT: "횡성군 복지정책과 생명존중TF",
    TEL: "033-340-2507"
  },
  EMERGENCY: { key: "emergency-119", num: "119", label: "119", note: "", when: "생명이 위급한 상황이라면", short: "생명이 위급하면", call: "119" },
  MORE_CONTACTS: [
    { key: "welfare-129", num: "129", label: "보건복지상담센터", note: "", when: "생활비나 병원비가 급해 받을 수 있는 지원을 알아보고 싶다면(긴급복지지원 상담은 24시간)", call: "129 전화하기" }
  ],
  SOUND: { ON: true, WATER: 1, BELL: 1 },
  MADLAN: {
    text: "전화가 어렵다면 109로 문자를 보내거나, 카카오톡에서 '마들랜' 채널을 찾아 글로 상담할 수 있어요(24시간, 이름 없이).",
    link: "마들랜 안내 보기",
    url: "https://www.129.go.kr/etc/madlan"
  },
  STAT_NAMES: {
    PAGES: { home: "처음 화면", maeum: "구름마음", shim: "숨쉼", chat: "구름이와 이야기", apply: "상담 신청" },
    FROM: {
      "home": "처음 화면",
      "maeum-header": "구름마음 위쪽 메뉴",
      "maeum-result-high": "구름마음 결과(상당한 수준)",
      "maeum-result-apply": "구름마음 결과",
      "box-home": "처음 화면 연락처",
      "box-maeum": "구름마음 연락처",
      "box-shim": "숨쉼 연락처",
      "box-chat": "구름이 연락처",
      "apply-header": "상담 신청 위쪽 메뉴",
      "apply-done": "상담 신청을 마친 뒤",
      "apply-draft": "상담 신청 문자를 만든 뒤",
      "shim-header": "숨쉼 위쪽 메뉴",
      "maeum-home": "구름마음 첫 화면",
      "maeum-result": "구름마음 결과(가벼운 수준)",
      "shim-home": "숨쉼 첫 화면",
      "shim-breath-done": "숨쉼 호흡을 마친 뒤",
      "shim-myth-done": "숨쉼 퀴즈를 마친 뒤",
      "chat-close": "구름이 닫기(✕)",
      "chat-browse": "구름이 둘러보기",
      "chat-end": "구름이 끝인사"
    },
    REF: {
    }
  }
};
